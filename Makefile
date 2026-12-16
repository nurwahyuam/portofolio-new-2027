.DEFAULT_GOAL := help

BACKEND  := backend
FRONTEND := frontend
BIN      := bin/api$(shell go env GOEXE 2>/dev/null)
DEPS     := $(BACKEND)/.deps
NODE_MOD := $(FRONTEND)/node_modules

.PHONY: help setup env deps install run run-backend run-frontend \
        build build-backend build-frontend tidy fmt fmt-check vet test lint check clean

help: ## Tampilkan daftar perintah
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-16s %s\n", $$1, $$2}'

setup: env deps install ## Siapkan semuanya: backend/.env, dependensi backend dan frontend

env: ## Buat backend/.env dari contoh jika belum ada
	@test -f $(BACKEND)/.env || (cp $(BACKEND)/.env.example $(BACKEND)/.env && echo "backend/.env dibuat: isi ADMIN_PASSWORD dan JWT_SECRET")

deps: $(DEPS) ## Pasang dependensi backend (sekali jalan; paksa ulang: make -B deps)

$(DEPS): $(BACKEND)/go.mod $(wildcard $(BACKEND)/go.sum)
	cd $(BACKEND) && go mod tidy
	@touch $(DEPS)

install: $(NODE_MOD) ## npm install untuk frontend (sekali jalan; paksa ulang: make -B install)

$(NODE_MOD): $(FRONTEND)/package.json $(wildcard $(FRONTEND)/package-lock.json)
	cd $(FRONTEND) && npm install
	@touch $(NODE_MOD)

run: env deps install ## Jalankan backend (:8080) dan frontend (:5173) bersamaan, Ctrl+C untuk berhenti
	@$(MAKE) --no-print-directory -j2 run-backend run-frontend

run-backend: env deps ## Jalankan API saja
	cd $(BACKEND) && go run ./cmd/api

run-frontend: install ## Jalankan frontend saja
	cd $(FRONTEND) && npm run dev

build: build-backend build-frontend ## Build backend (backend/bin/) dan frontend (frontend/dist/)

build-backend: deps
	cd $(BACKEND) && go build -trimpath -o $(BIN) ./cmd/api

build-frontend: install
	cd $(FRONTEND) && npm run build

tidy: ## Rapikan dependensi Go (go mod tidy)
	cd $(BACKEND) && go mod tidy

fmt: ## Format kode Go
	cd $(BACKEND) && gofmt -w .

fmt-check: ## Cek format kode Go tanpa mengubah file
	@cd $(BACKEND) && unformatted="$$(gofmt -l .)"; \
	if [ -n "$$unformatted" ]; then echo "Perlu gofmt (jalankan: make fmt):"; echo "$$unformatted"; exit 1; fi

vet: deps ## Analisis statis Go
	cd $(BACKEND) && go vet ./...

test: deps ## Jalankan test backend
	cd $(BACKEND) && go test ./... -count=1

lint: install ## Type-check frontend
	cd $(FRONTEND) && npx tsc --noEmit

check: fmt-check vet test build ## Semua pemeriksaan seperti di CI

clean: ## Hapus hasil build
	rm -rf $(BACKEND)/bin $(FRONTEND)/dist
