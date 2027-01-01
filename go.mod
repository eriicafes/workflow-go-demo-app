module github.com/eriicafes/workflow-go-demo-app

go 1.26.0

require (
	github.com/eriicafes/go-dev v0.3.0
	github.com/eriicafes/go-workflow v0.15.1
)

require (
	github.com/cespare/xxhash/v2 v2.3.0 // indirect
	github.com/coder/websocket v1.8.14 // indirect
	github.com/eriicafes/workflow-sdk-native/go v0.5.1 // indirect
	github.com/fxamacker/cbor/v2 v2.10.0 // indirect
	github.com/go-logr/logr v1.4.4 // indirect
	github.com/go-logr/stdr v1.2.2 // indirect
	github.com/klauspost/compress v1.20.5 // indirect
	github.com/oklog/ulid/v2 v2.1.1 // indirect
	github.com/tetratelabs/wazero v1.12.0 // indirect
	github.com/x448/float16 v0.8.4 // indirect
	go.opentelemetry.io/auto/sdk v1.2.1 // indirect
	go.opentelemetry.io/otel v1.46.0 // indirect
	go.opentelemetry.io/otel/metric v1.46.0 // indirect
	go.opentelemetry.io/otel/trace v1.46.0 // indirect
	golang.org/x/mod v0.42.0 // indirect
	golang.org/x/sync v0.24.0 // indirect
	golang.org/x/sys v0.49.0 // indirect
	golang.org/x/tools v0.52.0 // indirect
)

tool (
	github.com/eriicafes/go-workflow/cmd/workflow
	github.com/eriicafes/go-workflow/cmd/workflowcheck
)

// The go command cannot read the folders of dynamic routes, such as [id].
ignore (
	./app
	./node_modules
)
