import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { beforeAll, afterEach, afterAll } from 'vitest';
import { server } from './test/server';

const unexpected = [];
beforeAll(() => server.listen({
    onUnhandledRequest(request) {
        const description = `${request.method} ${new URL(request.url).pathname}`;
        unexpected.push(description);
        throw new Error(`Unexpected request: ${description}`);
    },
}));
afterEach(() => {
    cleanup();
    sessionStorage.clear();
    server.resetHandlers();
    // The application may have caught the request failure.
    if (unexpected.length) throw new Error(`Unhandled HTTP requests: ${unexpected.splice(0).join(', ')}`);
});
afterAll(() => server.close());
