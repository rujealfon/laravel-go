package csrfcookie

import "go.laravel.com/web"

// Show answers with no body: the web group's CSRF middleware sets the
// XSRF-TOKEN cookie the SPA sends back on its first state-changing request.
func Show(*web.Request) *web.Response {
	return web.NoContent()
}
