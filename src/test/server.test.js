import { test } from 'vitest';

test.fails('an unexpected request fails the test even if the app handles the rejection', async () => {
    await fetch('http://localhost/api/v1/unexpected').catch(() => undefined);
});
