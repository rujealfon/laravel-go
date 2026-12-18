export type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
};

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
    constructor(
        readonly status: number,
        message: string,
        readonly errors: ValidationErrors = {},
    ) {
        super(message);
    }
}

// The XSRF-TOKEN cookie changes when the user logs in or out, so read it on
// every request instead of caching it.
function xsrfToken(): string | undefined {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : undefined;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const token = xsrfToken();
    if (token) {
        headers['X-XSRF-TOKEN'] = token;
    }

    const response = await fetch(`/api${path}`, {
        method,
        headers,
        credentials: 'same-origin',
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { message?: string; errors?: ValidationErrors };
        throw new ApiError(response.status, data.message ?? response.statusText, data.errors);
    }

    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const api = {
    csrfCookie: () => request<void>('GET', '/csrf-cookie'),
    login: (email: string, password: string, remember: boolean) =>
        request<void>('POST', '/login', { email, password, remember }),
    logout: () => request<void>('POST', '/logout'),
    user: () => request<User>('GET', '/user'),
};
