package world

import (
	"cmp"
	"context"
	"net/http"
	"os"
	"sync"

	"github.com/eriicafes/go-workflow"
	remoteworld "github.com/eriicafes/go-workflow/worlds/remote"
	"github.com/eriicafes/go-workflow/worlds/rpc"
	vercelworld "github.com/eriicafes/go-workflow/worlds/vercel"
)

// Context returns r's context with the app's World, for workflow.Start and
// the other calls of a route handler.
func Context(r *http.Request) (context.Context, error) {
	world, err := connect(r.Context())
	if err != nil {
		return nil, err
	}
	return workflow.NewRequestContext(r, world), nil
}

var (
	mu        sync.Mutex
	connected workflow.World
)

// connect returns the Vercel World in a deployment, and elsewhere the Local
// World that dev runs. It connects once, trying again after a failure.
func connect(ctx context.Context) (workflow.World, error) {
	mu.Lock()
	defer mu.Unlock()
	if connected != nil {
		return connected, nil
	}
	var world workflow.World
	var err error
	if os.Getenv("VERCEL_URL") != "" {
		world, err = vercelworld.New(vercelworld.Config{})
	} else {
		url := cmp.Or(os.Getenv("WORKFLOW_URL"), "http://localhost:9100/v1/workflow")
		world, err = remoteworld.Connect(ctx, rpc.NewClient(url), remoteworld.Config{})
	}
	if err != nil {
		return nil, err
	}
	connected = world
	return world, nil
}
