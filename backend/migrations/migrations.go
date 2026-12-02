package migrations

import "embed"

// FS holds the SQL files, applied in lexical order at startup (all idempotent).
//
//go:embed *.sql
var FS embed.FS
