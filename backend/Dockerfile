FROM golang:1.23-alpine AS build
WORKDIR /src
COPY . .
RUN go mod tidy && CGO_ENABLED=0 go build -o /api ./cmd/api
FROM gcr.io/distroless/static
COPY --from=build /api /api
USER nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]
