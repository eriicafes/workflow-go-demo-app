package route

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/eriicafes/go-workflow"
	"github.com/eriicafes/workflow-go-demo-app/internal/orders"
	"github.com/eriicafes/workflow-go-demo-app/internal/respond"
	"github.com/eriicafes/workflow-go-demo-app/internal/world"
)

// POST approves or declines an order that is waiting for approval.
func POST(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Approved *bool `json:"approved"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10)).Decode(&body); err != nil || body.Approved == nil {
		respond.Error(w, http.StatusBadRequest, "An approved value of true or false is required")
		return
	}
	approval := orders.Approval{Approved: *body.Approved}
	ctx, err := world.Context(r)
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	err = workflow.ResumeHook(ctx, orders.ApprovalToken(r.PathValue("id")), approval)
	if _, ok := errors.AsType[*workflow.HookNotFoundError](err); ok {
		respond.Error(w, http.StatusConflict, "This order is not waiting for approval")
		return
	}
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	respond.JSON(w, http.StatusOK, approval)
}
