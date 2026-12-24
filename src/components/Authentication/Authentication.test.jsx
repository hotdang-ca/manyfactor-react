import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import { test, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/server';
import login from '../../test/login.json';
import Authentication from './Authentication';

const { email, user } = login.signin.credential;

async function submitCode(type, valid) {
    const requests = [];
    const record = (path, response) => http.post('/api/v1/' + path, async ({ request }) => {
        requests.push(await request.json());
        return response();
    });
    server.use(
        record('auth/signin', () => HttpResponse.json({
            credential: { ...login.signin.credential, user: { ...user, preferredLoginMethod: type } },
        })),
        record('challenges/new', () => HttpResponse.json(login.created)),
        record('challenges/validate', () => valid
            ? HttpResponse.json({
                ...login.validated, principal: { email, sms: '2025550123', device: '92ec735a-450a-4f95-8a32-43f61bc13d19' }[type],
            }, { headers: { [login.tokenHeader]: 'test-session' } })
            : HttpResponse.json(login.failed, { status: 401 })),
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
    fireEvent.change(view.getByLabelText('Verification code'), { target: { value: code } });
    fireEvent.click(validate);
    await view.findByText(valid ? 'Go to Your Profile' : /Could not verify/);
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
