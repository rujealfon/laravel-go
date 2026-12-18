import { useState } from 'react';

import { api, ApiError, type User } from '@/lib/api';

export default function Home({ user, onLogout }: { user: User; onLogout: () => void }) {
    const [loggingOut, setLoggingOut] = useState(false);

    async function logout() {
        setLoggingOut(true);
        try {
            await api.logout();
            onLogout();
        } catch (error) {
            // A 401 means the session already ended (expired, or logged out elsewhere).
            if (error instanceof ApiError && error.status === 401) {
                onLogout();
            } else {
                console.error(error);
            }
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
            <div className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
                <h1 className="text-xl font-semibold">Welcome, {user.name}</h1>
                <p className="text-sm text-zinc-600">You're logged in as {user.email}.</p>
                <button
                    type="button"
                    onClick={logout}
                    disabled={loggingOut}
                    className="w-full rounded bg-zinc-900 px-3 py-2 font-medium text-white disabled:opacity-50"
                >
                    Log out
                </button>
            </div>
        </main>
    );
}
