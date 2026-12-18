package feature_test

import (
	"net/url"
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestGuestsCannotFetchTheCurrentUser(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/user").AssertUnauthorized()
}

func TestTheCSRFCookieEndpointSetsTheXSRFCookie(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/csrf-cookie").AssertNoContent().AssertCookiePresent("XSRF-TOKEN")
}

func TestUsersCanLogInAndFetchThemselves(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/api/login", map[string]any{"email": user.Email, "password": "password"}).
		AssertNoContent().
		AssertAuthenticatedAs(&user)

	client.GetJSON("/api/user").
		AssertOK().
		AssertJSON(map[string]any{"id": user.ID, "email": user.Email}).
		AssertJSONMissingPath("password").
		AssertJSONMissingPath("remember_token")
}

func TestLoginRejectsAWrongPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/api/login", map[string]any{"email": user.Email, "password": "wrong"}).
		AssertUnprocessable().
		AssertInvalid("email").
		AssertGuest()
}

func TestLoginIsThrottledAfterFiveAttempts(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	wrong := map[string]any{"email": user.Email, "password": "wrong"}

	for range 5 {
		client.PostJSON("/api/login", wrong).AssertUnprocessable()
	}

	client.PostJSON("/api/login", map[string]any{"email": user.Email, "password": "password"}).
		AssertUnprocessable().
		AssertGuest()
}

func TestCrossSiteLoginWithoutACSRFTokenIsRejected(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.WithHeader("Sec-Fetch-Site", "cross-site").
		PostJSON("/api/login", map[string]any{"email": user.Email, "password": "password"}).
		AssertForbidden().
		AssertGuest()
}

func TestUsersCanLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).PostJSON("/api/logout", nil).AssertNoContent().AssertGuest()
}

func TestGuestsCannotLogOut(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/api/logout", nil).AssertUnauthorized()
}

func TestAPIErrorsAreJSONEvenWithoutAnAcceptHeader(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/api/login", url.Values{"email": {user.Email}, "password": {"wrong"}}).
		AssertUnprocessable().
		AssertInvalid("email")
}

func TestTheAPIDoesNotGrantCrossOriginAccess(t *testing.T) {
	client := tests.New(t)

	client.WithHeader("Origin", "https://evil.example").GetJSON("/api/version").
		AssertOK().
		AssertHeaderMissing("Access-Control-Allow-Origin")
}
