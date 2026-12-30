package respond

import (
	"encoding/json"
	"log"
	"net/http"
)

// JSON responds with value as JSON.
func JSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

// Error responds with message as a JSON error.
func Error(w http.ResponseWriter, status int, message string) {
	JSON(w, status, map[string]string{"error": message})
}

// InternalError logs err and responds with a 500.
func InternalError(w http.ResponseWriter, err error) {
	log.Print(err)
	Error(w, http.StatusInternalServerError, "The workflow backend could not be reached or failed. See the server log.")
}
