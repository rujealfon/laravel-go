package routes

import (
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/csrfcookie"
	"app/handlers/sessions"
	"app/handlers/user"
)

// The SPA's endpoints live in the web group, not routes/api.go, so they get
// the session and CSRF protection that cookie authentication relies on.
func Web(route *routing.Router, cfg *config.Config) {
	route.Prefix("/api").JSON().Group(func(route *routing.Router) {
		route.Get("/version", version)
		route.Get("/csrf-cookie", csrfcookie.Show)
		route.Post("/login", sessions.Store)

		route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
			route.Get("/user", user.Show)
			route.Post("/logout", sessions.Destroy)
		})
	})
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
