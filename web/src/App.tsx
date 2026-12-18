import { useEffect, useState } from 'react';

import { api, ApiError, type User } from '@/lib/api';
import Home from '@/pages/Home';
import Login from '@/pages/Login';

export default function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.user()
            .then(setUser)
            .catch((error: unknown) => {
                if (!(error instanceof ApiError && error.status === 401)) {
                    console.error(error);
                }
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return null;
    }

    return user ? <Home user={user} onLogout={() => setUser(null)} /> : <Login onLogin={setUser} />;
}
