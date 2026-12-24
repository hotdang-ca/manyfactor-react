import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import 'whatwg-fetch';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import login from '../../test/login.json';
import Authentication from './Authentication';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
    sessionStorage.clear();
    server.resetHandlers();
});
afterAll(() => server.close());

const { email, user } = login.signin.credential;

async function submitCode(type, valid) {
    const requests = [];
    const record = (path, response) => rest.post('/api/' + path, (req, res, ctx) => {
        requests.push(req.body);
        return response(res, ctx);
    });
    server.use(
        record('auth/signin', (res, ctx) => res(ctx.json({
            credential: { ...login.signin.credential, user: { ...user, preferredLoginMethod: type } },
        }))),
        record('challenges/new', (res, ctx) => res(ctx.json(login.created))),
        record('challenges/validate', (res, ctx) => valid
            ? res(ctx.set(login.tokenHeader, 'test-session'), ctx.json({
                ...login.validated, principal: { email, sms: '2025550123', device: '92ec735a-450a-4f95-8a32-43f61bc13d19' }[type],
            }))
            : res(ctx.status(401), ctx.json(login.failed))),
    );
    const view = render(
        <MemoryRouter initialEntries={['/auth/login']}>
            <Route path="/auth/:action"><Authentication /></Route>
        </MemoryRouter>
    );
    fireEvent.change(view.getByPlaceholderText('your email address'), { target: { value: email } });
    fireEvent.click(view.getByText('Next'));
    const validate = await view.findByText('Validate');
    const channel = { email, sms: 'your phone by SMS', device: 'your enrolled device' }[type];
    expect(view.getByText('Enter the 6-digit code sent to ' + channel + '.')).toBeInTheDocument();
    const code = '123456';
    view.container.querySelectorAll('input').forEach((input, i) => {
        fireEvent.change(input, { target: { value: code[i] } });
    });
    fireEvent.click(validate);
    await view.findByText(valid ? 'Go to Your Profile' : /JWT was not issued/);
    expect(requests).toEqual([
        { email },
        { type, sub: user.id },
        { principal: email, sub: user.id, challengeResponse: code },
    ]);
}

test.each(['email', 'sms', 'device'])('%s login uses the email principal and saves the session header', async type => {
    await submitCode(type, true);
    expect(sessionStorage.getItem('io.manyfactor.TOKEN')).toBe('test-session');
});

test('a rejected Login Challenge leaves the User signed out', async () => {
    await submitCode('sms', false);
    expect(sessionStorage.length).toBe(0);
});
