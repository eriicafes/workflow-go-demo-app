package route

import (
	"net/http"

	"github.com/eriicafes/go-workflow"
	"github.com/eriicafes/workflow-go-demo-app/internal/orders"
	"github.com/eriicafes/workflow-go-demo-app/internal/respond"
	"github.com/eriicafes/workflow-go-demo-app/internal/world"
)

const MaxDuration = 300

// GET streams an order's progress lines, from the first, until the order
// finishes.
func GET(w http.ResponseWriter, r *http.Request) {
	ctx, err := world.Context(r)
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	run, err := workflow.GetRun[orders.Receipt](ctx, r.PathValue("id"))
	if err != nil {
		respond.InternalError(w, err)
		return
	}
	reader, err := run.Reader(ctx, workflow.ReaderOptions{Name: orders.ProgressStream})
	if err != nil {
		respond.InternalError(w, err)
		return
	}

	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	// no-transform keeps Next.js from compressing the stream, which would hold
	// lines back.
	w.Header().Set("Cache-Control", "no-store, no-transform")
	flusher, _ := w.(http.Flusher)
	for {
		chunk, err := reader.Next()
		if err != nil {
			return
		}
		if _, err := w.Write(chunk.Data); err != nil {
			return
		}
		if flusher != nil {
			flusher.Flush()
		}
	}
}
