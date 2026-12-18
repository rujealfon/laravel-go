import { useState, type FormEvent } from 'react';

import { api, ApiError, type User, type ValidationErrors } from '@/lib/api';

export default function Login({ onLogin }: { onLogin: (user: User) => void }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [submitting, setSubmitting] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});

        try {
            await api.csrfCookie();
            await api.login(email, password, remember);
        } catch (error) {
            if (error instanceof ApiError && error.status === 422) {
                setErrors(error.errors);
            } else {
                setErrors({ email: ['Something went wrong. Please try again.'] });
            }
            setSubmitting(false);
            return;
        }

        // Login succeeded; if loading the user fails, a reload finds the session.
        try {
            onLogin(await api.user());
        } catch {
            window.location.reload();
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
            <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
                <h1 className="text-xl font-semibold">Log in</h1>

                <label className="block space-y-1">
                    <span className="text-sm font-medium">Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                        className="w-full rounded border border-zinc-300 px-3 py-2"
                    />
                    {errors.email && <span className="text-sm text-red-600">{errors.email[0]}</span>}
                </label>

                <label className="block space-y-1">
                    <span className="text-sm font-medium">Password</span>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                        className="w-full rounded border border-zinc-300 px-3 py-2"
                    />
                    {errors.password && <span className="text-sm text-red-600">{errors.password[0]}</span>}
                </label>

                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                    Remember me
                </label>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded bg-zinc-900 px-3 py-2 font-medium text-white disabled:opacity-50"
                >
                    Log in
                </button>
            </form>
        </main>
    );
}
