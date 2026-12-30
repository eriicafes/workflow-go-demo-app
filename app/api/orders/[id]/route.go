package route

import (
	"errors"
	"net/http"
	"time"

	"github.com/eriicafes/go-workflow"
	"github.com/eriicafes/go-workflow/worlds"
	"github.com/eriicafes/workflow-go-demo-app/internal/orders"
	"github.com/eriicafes/workflow-go-demo-app/internal/respond"
	"github.com/eriicafes/workflow-go-demo-app/internal/world"
)

type response struct {
	ID        string          `json:"id"`
	Item      string          `json:"item"`
	Quantity  string          `json:"quantity"`
	Status    workflow.Status `json:"status"`
	CreatedAt time.Time       `json:"createdAt"`
	Receipt   *orders.Receipt `json:"receipt,omitempty"`
	Error     string          `json:"error,omitempty"`
}

// GET returns an order, with its receipt once it has finished.
func GET(w http.ResponseWriter, r *http.Request) {
	ctx, err := world.Context(r)
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	store, _ := worlds.FromContext(ctx)
	run, err := store.RunsGet(ctx, worlds.RunsGetInput{
		RunID:       worlds.RunID(r.PathValue("id")),
		ResolveData: worlds.ResolveDataNone,
	})
	if errors.Is(err, worlds.ErrRunNotFound) {
		respond.Error(w, http.StatusNotFound, "Order not found")
		return
	}
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	body := response{
		ID:        string(run.RunID),
		Item:      run.Attributes["item"],
		Quantity:  run.Attributes["quantity"],
		Status:    run.Status,
		CreatedAt: run.CreatedAt,
	}
	if run.Status.Terminal() {
		result, err := workflow.GetRun[orders.Receipt](ctx, body.ID)
		if err != nil {
			respond.InternalError(w, err)
			return
		}
		if receipt, err := result.Value(ctx); err != nil {
			body.Error = err.Error()
		} else {
			body.Receipt = &receipt
		}
	}
	respond.JSON(w, http.StatusOK, body)
}
