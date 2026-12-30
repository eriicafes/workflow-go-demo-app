package main

import (
	"fmt"

	"github.com/eriicafes/go-dev"
	"github.com/eriicafes/go-workflow/workflowdev"
)

func main() {
	session := dev.New()
	session.Catch(session.Run(workflowdev.Local(workflowdev.LocalConfig{
		Packages: dev.Values("./internal/orders"),
		Dir:      dev.Dir(".."),
		Prepare:  dev.Hooks(workflowdev.Check("./internal/...", "./dev")),
		Commands: dev.Commands(
			dev.Cmd{
				Run:   dev.Binary("pnpm"),
				Args:  dev.Values("dev"),
				Phase: dev.Before,
			},
		),
	})))

	fmt.Println("> app at http://localhost:3000")
	session.Catch(session.Wait())
}
