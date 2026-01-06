package main

import (
	"log"

	"github.com/cheezmil/cheezmil-log-api/config"
	"github.com/cheezmil/cheezmil-log-api/container"
	"github.com/cheezmil/cheezmil-log-api/serve"
)

// Dev entrypoint that does not embed cheezmil-log-web dist assets.
// It enables local verification of the /mcp endpoint without requiring dist/*.
func main() {
	c := container.Container()
	if err := c.Provide(func() *config.StaticConfig { return nil }); err != nil {
		log.Fatal(err)
	}
	serve.Run()
}
