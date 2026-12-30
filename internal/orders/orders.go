package orders

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/eriicafes/go-workflow"
)

// Order starts the FulfilOrder workflow.
type Order struct {
	workflow.Struct[Receipt]
	Item     string
	Quantity int
}

// Receipt is the result of an order.
type Receipt struct {
	Approved  bool   `json:"approved"`
	PaymentID string `json:"paymentId,omitempty"`
	Tracking  string `json:"tracking,omitempty"`
}

// Approval is the decision an order waits for.
type Approval struct {
	Approved bool `json:"approved"`
}

// ApprovalToken returns the hook token the order run runID waits on.
func ApprovalToken(runID string) string { return "approval:" + runID }

// approvalWindow is how long an order waits for its approval.
const approvalWindow = 10 * time.Minute

// ProgressStream names the stream an order writes its progress lines to.
const ProgressStream = "progress"

// FulfilOrder checks the order for fraud, reserves its stock, waits for an
// approval, then charges and ships the order. An order that is declined, not
// approved in time, or fails releases its stock, and one that fails after the
// charge is refunded.
//
//use:workflow
func FulfilOrder(ctx context.Context, order Order) (_ Receipt, err error) {
	// End the progress stream however the run ends, so readers stop waiting.
	defer func() {
		if err != nil {
			workflow.Step(ctx, report, "Order failed")
		}
		workflow.Step(ctx, endProgress, struct{}{})
	}()

	// Stand in for a fraud check with a durable timer.
	reported := workflow.Background(ctx, report, "Running a 3 second fraud check")
	fraudCheck := workflow.Timer(ctx, 3*time.Second)
	if err := workflow.JoinOk(ctx, reported, fraudCheck); err != nil {
		return Receipt{}, err
	}

	// Hold the stock while the order waits for approval.
	if _, err := workflow.Step(ctx, reserveStock, order); err != nil {
		return Receipt{}, err
	}
	defer func() {
		if err != nil {
			workflow.Step(ctx, releaseStock, order)
		}
	}()

	// Register the approval hook before asking for the approval.
	approvals := workflow.CreateHook[Approval](ctx, workflow.HookOptions{
		Token: ApprovalToken(workflow.GetWorkflowMetadata(ctx).RunID),
	})
	if owner, err := approvals.GetConflict(ctx); err != nil {
		return Receipt{}, err
	} else if owner != nil {
		return Receipt{}, workflow.FatalError(errors.New("another run waits on this approval"))
	}

	// Wait for the approval or the deadline, whichever comes first.
	if _, err := workflow.Step(ctx, report, "Waiting for approval"); err != nil {
		return Receipt{}, err
	}
	deadline := workflow.Timer(ctx, approvalWindow)
	winner, err := workflow.Select(ctx, approvals, deadline)
	if err != nil {
		return Receipt{}, err
	}
	var approval Approval
	if winner == deadline {
		if _, err := workflow.Step(ctx, report, "No approval in time"); err != nil {
			return Receipt{}, err
		}
	} else if approval, err = approvals.Next(ctx); err != nil {
		return Receipt{}, err
	}

	// Stop taking approvals once the order is decided.
	approvals.Dispose(ctx)

	// Give the stock back when the order is declined or timed out.
	if !approval.Approved {
		if _, err := workflow.Step(ctx, report, "Order declined"); err != nil {
			return Receipt{}, err
		}
		_, err := workflow.Step(ctx, releaseStock, order)
		return Receipt{}, err
	}

	// Charge the card, then ship.
	paymentID, err := workflow.Step(ctx, chargeCard, order)
	if err != nil {
		return Receipt{}, err
	}
	defer func() {
		if err != nil {
			workflow.Step(ctx, refundCard, paymentID)
		}
	}()
	tracking, err := workflow.Step(ctx, shipOrder, order)
	if err != nil {
		return Receipt{}, err
	}

	return Receipt{Approved: true, PaymentID: paymentID, Tracking: tracking}, nil
}

//use:step
func reserveStock(ctx context.Context, order Order) (struct{}, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return struct{}{}, err
	}
	defer writer.Close()
	time.Sleep(500 * time.Millisecond)
	_, err = fmt.Fprintf(writer, "Reserved %d %s\n", order.Quantity, order.Item)
	return struct{}{}, err
}

//use:step
func releaseStock(ctx context.Context, order Order) (struct{}, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return struct{}{}, err
	}
	defer writer.Close()
	_, err = fmt.Fprintf(writer, "Released %d %s\n", order.Quantity, order.Item)
	return struct{}{}, err
}

// chargeCard fails its first attempt, to show a step being retried.
//
//use:step maxRetries=5
func chargeCard(ctx context.Context, _ Order) (string, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return "", err
	}
	defer writer.Close()
	metadata := workflow.GetStepMetadata(ctx)
	if metadata.Attempt == 1 {
		if _, err := fmt.Fprintln(writer, "Card network timed out, retrying"); err != nil {
			return "", err
		}
		return "", errors.New("card network timed out")
	}
	// The step's ID is the same on every attempt, so a payment provider can
	// use it to charge once.
	paymentID := "pay_" + workflow.StepID(ctx)
	_, err = fmt.Fprintf(writer, "Charged on attempt %d\n", metadata.Attempt)
	return paymentID, err
}

//use:step
func refundCard(ctx context.Context, paymentID string) (struct{}, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return struct{}{}, err
	}
	defer writer.Close()
	_, err = fmt.Fprintf(writer, "Refunded %s\n", paymentID)
	return struct{}{}, err
}

//use:step
func shipOrder(ctx context.Context, _ Order) (string, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return "", err
	}
	defer writer.Close()
	time.Sleep(500 * time.Millisecond)
	tracking := "track_" + workflow.StepID(ctx)
	_, err = fmt.Fprintln(writer, "Shipped")
	return tracking, err
}

//use:step
func report(ctx context.Context, line string) (struct{}, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return struct{}{}, err
	}
	defer writer.Close()
	_, err = fmt.Fprintln(writer, line)
	return struct{}{}, err
}

//use:step
func endProgress(ctx context.Context, _ struct{}) (struct{}, error) {
	writer, err := workflow.Writer(ctx, workflow.WriterOptions{Name: ProgressStream})
	if err != nil {
		return struct{}{}, err
	}
	defer writer.Close()
	return struct{}{}, writer.CloseStream()
}
