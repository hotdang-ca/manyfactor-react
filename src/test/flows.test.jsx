import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import MainRouter from '../components/Router/MainRouter';
import { server } from './server';
import login from './login.json';

const { email, id, user } = login.signin.credential;
const token = 'header.' + btoa(JSON.stringify({ sub: user.id })) + '.signature';
const profile = {
    ...user, firstName: 'Ada', lastName: 'Lovelace', devices: [], phoneNumbers: [], redirects: [],
    credential: { email, id, hasFido: false, hasYubikey: false, sms: null, deviceId: null },
};

function open(path) {
    window.history.replaceState({}, '', path);
    render(<MainRouter />);
    return userEvent.setup();
}

function protectedResponse(request, data) {
    if (request.headers.get('x-access-token') !== token) return new HttpResponse(null, { status: 401 });
    return data ? HttpResponse.json(data) : new HttpResponse(null, { status: 204 });
}

function serveProfile(redirects = [], credential = profile.credential) {
    server.use(
        http.get('/api/v1/users/' + user.id, ({ request }) =>
            protectedResponse(request, { user: { ...profile, redirects, credential } })),
        http.get('/api/v1/providers', () => HttpResponse.json({ providers: [] })),
    );
}

test('a User signs up, verifies email, and opens their profile and Auth Factors', async () => {
    serveProfile();
    const submitted = [];
    server.use(
        http.post('/api/v1/auth/signup', async ({ request }) => {
            submitted.push(await request.json());
            return HttpResponse.json({ user: { ...user, credential: { email, id } } });
        }),
        http.post('/api/v1/challenges/new', async ({ request }) => {
            submitted.push(await request.json());
            return HttpResponse.json(login.created);
        }),
        http.post('/api/v1/challenges/validate', async ({ request }) => {
            submitted.push(await request.json());
            return HttpResponse.json(login.validated, { headers: { 'x-access-token': token } });
        }),
    );
    const ui = open('/auth/signup');
    await ui.click(screen.getByText(/I agree, let's Sign Up/));
    await ui.type(screen.getByPlaceholderText('your first name'), 'Ada');
    await ui.type(screen.getByPlaceholderText('your last name'), 'Lovelace');
    await ui.type(screen.getByPlaceholderText('your email address'), email);
    await ui.click(screen.getByText('Next'));
    await ui.type(await screen.findByLabelText('Verification code'), '012345');
    await ui.click(screen.getByText('Validate'));
    await ui.click(await screen.findByText('Go to Your Profile'));
    await screen.findByText('Ada Lovelace');
    expect(submitted).toEqual([
        { email, firstName: 'Ada', lastName: 'Lovelace' },
        { type: 'email', sub: user.id, destination: email },
        { challengeResponse: '012345', principal: email, sub: user.id },
    ]);
    await ui.click(screen.getAllByText('Login Security')[0]);
    expect(screen.getByText(email)).toBeVisible();
});

test('an existing User signs in by email and sees their enrolled Auth Factors', async () => {
    serveProfile([], { ...profile.credential, hasFido: true, hasYubikey: true });
    server.use(
        http.post('/api/v1/auth/signin', () => HttpResponse.json(login.signin)),
        http.post('/api/v1/challenges/new', () => HttpResponse.json(login.created)),
        http.post('/api/v1/challenges/validate', () =>
            HttpResponse.json(login.validated, { headers: { 'x-access-token': token } })),
        http.put('/api/v1/users/' + user.id, ({ request }) =>
            new HttpResponse(null, { status: request.headers.get('x-access-token') === token ? 403 : 401 })),
    );
    const ui = open('/auth/login');
    await ui.type(screen.getByPlaceholderText('your email address'), email);
    await ui.click(screen.getByText('Next'));
    await ui.type(await screen.findByLabelText('Verification code'), '012345');
    await ui.click(screen.getByText('Validate'));
    await ui.click(await screen.findByText('Go to Your Profile'));
    await screen.findByText('Ada Lovelace');
    await ui.click(screen.getAllByText('Login Security')[0]);
    expect(screen.getByText('fido')).toBeVisible();
    expect(screen.getByText('yubikey-otp')).toBeVisible();
    await ui.click(screen.getByText('fido'));
    expect(await screen.findByText(/do not have permission/)).toBeVisible();
});

function signedIn(path = '/me') {
    sessionStorage.setItem('io.manyfactor.TOKEN', token);
    return open(path);
}

test('a User creates, views and deletes an email Redirect', async () => {
    const redirects = [];
    const redirectId = 'd012ba03-ff2a-494d-8689-d3606335e300';
    const path = '/api/v1/users/' + user.id + '/redirects';
    serveProfile(redirects);
    server.use(
        http.post(path, async ({ request }) => {
            const body = await request.json();
            if (!body || typeof body !== 'object') return new HttpResponse(null, { status: 400 });
            const redirect = { ...body, id: redirectId };
            redirects.push(redirect);
            return protectedResponse(request, { redirect });
        }),
        http.delete(path + '/' + redirectId, ({ request }) => {
            const response = protectedResponse(request);
            if (response.ok) redirects.pop();
            return response;
        }),
    );
    const ui = signedIn();
    await screen.findByText('Ada Lovelace');
    await ui.click(screen.getAllByText('Redirects')[0]);
    await ui.click(screen.getByText('Add your first redirect'));
    await ui.selectOptions(screen.getByLabelText('Source'), 'email');
    await ui.selectOptions(screen.getByLabelText('Destination'), email);
    for (let step = 0; step < 3; step++) await ui.click(screen.getByText('Next'));
    await ui.click(screen.getByRole('button', { name: 'Save' }));
    await ui.click(await screen.findByText('Back to Profile'));
    expect(redirects[0]).toMatchObject({
        source: expect.stringMatching(/@manyfactor\.io$/), sourceType: 'email',
        destination: email, destinationType: 'email',
    });
    await ui.click(screen.getAllByText('Redirects')[0]);
    await screen.findByText(redirects[0].source);
    await ui.click(screen.getByText('Delete'));
    await ui.click(screen.getByText('Confirm deletion'));
    await screen.findByText('Add your first redirect');
    expect(redirects).toHaveLength(0);
});

test('an expired session offers a working sign-in link', async () => {
    server.use(http.get('/api/v1/users/' + user.id, () => new HttpResponse(null, { status: 401 })));
    const ui = signedIn();
    await ui.click(await screen.findByText('Sign In Again'));
    expect(await screen.findByPlaceholderText('your email address')).toBeVisible();
    expect(sessionStorage.getItem('io.manyfactor.TOKEN')).toBeNull();
});

test('a User can add their first device and sees a denied lookup without losing their session', async () => {
    serveProfile();
    const device = { id: '92ec735a-450a-4f95-8a32-43f61bc13d19', userId: user.id };
    server.use(
        http.post('/api/v1/devices', ({ request }) => protectedResponse(request, { device })),
        http.get('/api/v1/devices/' + device.id, ({ request }) =>
            new HttpResponse(null, { status: request.headers.get('x-access-token') === token ? 403 : 401 })),
    );
    const ui = signedIn('/me/enroll-device');
    await ui.click(await screen.findByRole('button', { name: 'Add' }));
    await ui.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByText(/do not have permission/)).toBeVisible();
    expect(sessionStorage.getItem('io.manyfactor.TOKEN')).toBe(token);
});

test('the inbox lists and clears 2FA Requests with the session token', async () => {
    const redirect = { id: 'd012ba03-ff2a-494d-8689-d3606335e300' };
    const message = { id: 'a08c7d06-23d2-4349-937d-5cb6d43073ff', from: 'Example Bank' };
    serveProfile([redirect]);
    server.use(
        http.get('/api/v1/webhooks', ({ request }) => protectedResponse(request, { [redirect.id]: [message] })),
        http.delete('/api/v1/webhooks/' + message.id, ({ request }) => protectedResponse(request)),
    );
    const ui = signedIn();
    await screen.findByText('Ada Lovelace');
    await ui.click(screen.getByText('2FA Inbox'));
    await screen.findByText(/Example Bank/);
    await ui.click(screen.getByText('Clear'));
    await screen.findByText(/Nothing here/);
    expect(screen.queryByText(/Example Bank/)).toBeNull();
});

test('denied FIDO enrollment shows the API error', async () => {
    serveProfile();
    server.use(http.get('/api/v1/challenges/fido2-options/' + user.id, ({ request }) =>
        new HttpResponse(null, { status: request.headers.get('x-access-token') === token ? 403 : 401 })));
    const ui = signedIn('/me/enroll-fido2');
    await ui.click(await screen.findByText('Get Started'));
    expect(await screen.findByText(/do not have permission/)).toBeVisible();
});

test('opening the inbox leaves bodies unread until the User chooses to view a Redirect', async () => {
    const redirect = { id: 'd012ba03-ff2a-494d-8689-d3606335e300' };
    const message = { id: 'a08c7d06-23d2-4349-937d-5cb6d43073ff', from: 'Example Bank' };
    let reads = 0;
    serveProfile([redirect]);
    server.use(
        http.get('/api/v1/webhooks', ({ request }) => protectedResponse(request, { [redirect.id]: [message] })),
        http.get('/api/v1/webhooks/' + redirect.id, ({ request }) => {
            reads++;
            return protectedResponse(request, [{ ...message, body: 'Example message' }]);
        }),
    );
    const ui = signedIn();
    await screen.findByText('Ada Lovelace');
    await ui.click(screen.getByText('2FA Inbox'));
    await screen.findByText('Example Bank');
    expect(reads).toBe(0);
    await ui.click(screen.getByText(/View all messages/));
    expect(await screen.findByText('Example message')).toBeVisible();
    expect(reads).toBe(1);
});

test.each(['yubikeyotp', 'sms', 'fido2', 'device'])('a denied profile blocks %s enrollment', async factor => {
    server.use(http.get('/api/v1/users/' + user.id, () => new HttpResponse(null, { status: 403 })));
    signedIn('/me/enroll-' + factor);
    await screen.findByText(/do not have permission/);
    expect(screen.queryByRole('button', { name: /^(Next|Get Started|Add)$/ })).toBeNull();
    expect(screen.queryByLabelText('Phone number')).toBeNull();
});

test('a denied Auth Factor update leaves the User on the enrollment form', async () => {
    serveProfile();
    server.use(http.put('/api/v1/auth/update/' + id, ({ request }) =>
        new HttpResponse(null, { status: request.headers.get('x-access-token') === token ? 403 : 401 })));
    const ui = signedIn('/me/enroll-yubikeyotp');
    await ui.click(await screen.findByRole('button', { name: 'Next' }));
    await ui.type(screen.getByPlaceholderText('Yubikey OTP'), 'c'.repeat(44));
    await ui.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(/do not have permission/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Save' })).toBeVisible();
});

test('retrying a denied SMS Redirect does not buy the number twice', async () => {
    serveProfile();
    const phoneNumber = '+12045550123';
    let purchases = 0;
    let attempts = 0;
    server.use(
        http.get('/api/v1/numbers/any', ({ request }) => protectedResponse(request, { phoneNumber })),
        http.post('/api/v1/numbers/purchase/:number', ({ request, params }) => {
            if (params.number !== phoneNumber) return new HttpResponse(null, { status: 400 });
            purchases++;
            return protectedResponse(request, phoneNumber);
        }),
        http.post('/api/v1/users/' + user.id + '/redirects', async ({ request }) => {
            attempts++;
            if (attempts === 1) return new HttpResponse(null, { status: 403 });
            return protectedResponse(request, { redirect: await request.json() });
        }),
    );
    const ui = signedIn();
    await screen.findByText('Ada Lovelace');
    await ui.click(screen.getAllByText('Redirects')[0]);
    await ui.click(screen.getByText('Add your first redirect'));
    await ui.selectOptions(screen.getByLabelText('Source'), 'sms');
    await ui.selectOptions(screen.getByLabelText('Destination'), email);
    await ui.click(screen.getByText('Next'));
    await ui.click(screen.getByText('Next'));
    await screen.findByText('Number request');
    await ui.click(screen.getByText('Next'));
    await ui.click(screen.getByText('Next'));
    await ui.click(screen.getByText('Save'));
    await screen.findByText(/do not have permission/);
    await ui.click(screen.getByText('Save'));
    await screen.findByText('Back to Profile');
    expect(purchases).toBe(1);
});
