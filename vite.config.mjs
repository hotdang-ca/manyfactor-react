import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: { '/api/v1': process.env.API_ORIGIN || 'http://127.0.0.1:3001' },
    },
    test: {
        environment: 'jsdom',
        // Let jsdom provide storage instead of Node's file-backed global.
        execArgv: ['--no-experimental-webstorage'],
        setupFiles: ['./src/setupTests.js'],
    },
});
