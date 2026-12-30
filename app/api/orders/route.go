package route

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/eriicafes/go-workflow"
	"github.com/eriicafes/go-workflow/worlds"
	"github.com/eriicafes/workflow-go-demo-app/internal/orders"
	"github.com/eriicafes/workflow-go-demo-app/internal/respond"
	"github.com/eriicafes/workflow-go-demo-app/internal/world"
)

type order struct {
	ID        string          `json:"id"`
	Item      string          `json:"item"`
	Quantity  string          `json:"quantity"`
	Status    workflow.Status `json:"status"`
	CreatedAt time.Time       `json:"createdAt"`
}

// GET lists the latest orders, newest first, in any of the status parameters.
func GET(w http.ResponseWriter, r *http.Request) {
	ctx, err := world.Context(r)
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	store, _ := worlds.FromContext(ctx)
	var statuses []workflow.Status
	for _, status := range r.URL.Query()["status"] {
		statuses = append(statuses, workflow.Status(status))
	}
	page, err := store.RunsList(ctx, worlds.RunsListInput{
		WorkflowName: worlds.WorkflowName[orders.Order](),
		Status:       statuses,
		Pagination:   worlds.PaginationOptions{Limit: 50},
		ResolveData:  worlds.ResolveDataNone,
	})
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	list := make([]order, len(page.Data))
	for i, run := range page.Data {
		list[i] = order{
			ID:        string(run.RunID),
			Item:      run.Attributes["item"],
			Quantity:  run.Attributes["quantity"],
			Status:    run.Status,
			CreatedAt: run.CreatedAt,
		}
	}
	respond.JSON(w, http.StatusOK, list)
}

// POST starts an order.
func POST(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Item     string `json:"item"`
		Quantity int    `json:"quantity"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10)).Decode(&body); err != nil {
		respond.Error(w, http.StatusBadRequest, "Invalid request body")
		return
	}
	body.Item = strings.TrimSpace(body.Item)
	if body.Item == "" || len(body.Item) > 100 || body.Quantity < 1 || body.Quantity > 100 {
		respond.Error(w, http.StatusBadRequest, "An item of up to 100 characters and a quantity from 1 to 100 are required")
		return
	}

	ctx, err := world.Context(r)
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	run, err := workflow.Start(ctx, orders.Order{Item: body.Item, Quantity: body.Quantity}, workflow.StartOptions{
		// Attributes are readable without the run's input, for lists of orders.
		Attributes: map[string]string{"item": body.Item, "quantity": strconv.Itoa(body.Quantity)},
	})
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	respond.JSON(w, http.StatusAccepted, map[string]string{"id": run.ID()})
}
