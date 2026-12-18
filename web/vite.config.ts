import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    lint: {
        ignorePatterns: ['dist/**'],
        options: { denyWarnings: true, typeAware: true, typeCheck: true },
    },
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        singleQuote: true,
        ignorePatterns: ['**/*.md'],
    },
    plugins: lazyPlugins(() => [react(), tailwindcss()]),
    resolve: {
        alias: { '@': new URL('./src', import.meta.url).pathname },
    },
    server: {
        host: 'localhost',
        port: 5173,
        // Proxying keeps the SPA and the Go API on one origin in development,
        // so the session cookie and CSRF checks work without CORS.
        proxy: {
            '/api': process.env.API_URL ?? 'http://localhost:8000',
        },
    },
});
