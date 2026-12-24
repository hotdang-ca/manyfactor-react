import { TokenController } from './cachedAssets';
import jwt_decode from 'jwt-decode';

export const ChallengeTypes = {
    SMS: 'sms',
    EMAIL: 'email',
    DEVICE: 'device',
    YUBIKEYOTP: 'yubikey-otp',
    FIDO: 'fido',
    KEEP: 'keep',
};

export const SourceTypes = {
    SMS: 'sms',
    SHARED_SMS: 'shared-sms',
    EMAIL: 'email',
}

async function request(path, method, body, token) {
    const headers = new Headers();
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    if (token) headers.set('x-access-token', token);
    const response = await fetch('/api/v1' + path, {
        method, headers, body: JSON.stringify(body),
    });
    if (!response.ok) {
        if (token && response.status === 401) {
            if (TokenController.fetchToken() === token) TokenController.removeToken();
            throw new Error('Session expired. Please sign in again.');
        }
        if (response.status === 403) throw new Error('You do not have permission for this action.');
        if (response.status === 401) throw new Error('Could not verify the Login Challenge.');
        throw new Error(`Request failed (${response.status}). Please try again.`);
    }
    return response;
}

async function authenticated(path, method = 'GET', body = undefined, token = TokenController.fetchToken()) {
    if (!token) throw new Error('Please sign in again.');
    const response = await request(path, method, body, token);
    if (response.status !== 204) return response.json();
}

async function post(path, body) {
    const response = await request(path, 'POST', body, undefined);
    return response.json();
}

async function startLoginChallenge(type, sub, destination = undefined) {
    const { status } = await post('/challenges/new', { type, sub, destination });
    if (status !== 'ok') throw new Error('Unable to start sign-in. Please try again.');
    return status;
}

async function verify(path, body) {
    const response = await request(path, 'POST', body, undefined);
    const token = response.headers.get('x-access-token');
    const { status } = await response.json();
    if (status !== 'success' || !token) throw new Error('Could not verify the Login Challenge.');
    return [status, token];
}

export const ChallengeController = {
    startLogin: startLoginChallenge,
    newEmail: (email, sub) => startLoginChallenge(ChallengeTypes.EMAIL, sub, email),
    newSms: (sms, sub) => startLoginChallenge(ChallengeTypes.SMS, sub, sms),
    newMobileChallenge: (deviceId, sub) => startLoginChallenge(ChallengeTypes.DEVICE, sub, deviceId),
    newYubikeyOtp: (email, sub) => startLoginChallenge(ChallengeTypes.YUBIKEYOTP, sub, email),
    validate: (challengeResponse, principal, sub) =>
        verify('/challenges/validate', { challengeResponse, principal, sub }),
    validateYubikeyOtp: (yubotp, principal, sub) =>
        verify('/challenges/validate', { challengeResponse: ChallengeTypes.YUBIKEYOTP, principal, sub, yubotp }),
    getFido2Options: userId => authenticated('/challenges/fido2-options/' + userId),
    getFido2ChallengeOptions: async id => {
        const response = await request('/challenges/fido2-challenge/' + id, 'GET', undefined, undefined);
        return response.json();
    },
    verifyFido2Challenge: (challengeResponse, principal, sub) =>
        verify('/challenges/fido2-challenge', { challengeResponse, principal, sub }),
};

export const AuthController = {
    signUp: (email, firstName, lastName) => post('/auth/signup', { email, firstName, lastName }),
    signIn: email => post('/auth/signin', { email }),
};

function userPath(token) {
    /** @type {import('jwt-decode').JwtPayload} */
    const { sub } = jwt_decode(token);
    if (!sub) throw new Error('Please sign in again.');
    return '/users/' + encodeURIComponent(sub);
}

export const UserController = {
    fetchUserDetails: async token => authenticated(userPath(token), 'GET', undefined, token),
    update: async (token, changes) => authenticated(userPath(token), 'PUT', changes, token),
};

export const CredentialsController = {
    update: (token, credential, changes) => authenticated('/auth/update/' + credential.id, 'PUT', changes, token),
};

export const RedirectsController = {
    listInbox: () => authenticated('/webhooks'),
    consumeInbox: id => authenticated('/webhooks/' + id),
    deleteOpenRequest: id => authenticated('/webhooks/' + id, 'DELETE'),
    add: async (payload, userId) => {
        const { redirect } = await authenticated(`/users/${userId}/redirects`, 'POST', payload);
        return redirect;
    },
    delete: (id, userId) => authenticated(`/users/${userId}/redirects/${id}`, 'DELETE'),
};

export const NumbersController = {
    deleteNumber: (token, number) => authenticated('/numbers/' + number, 'DELETE', undefined, token),
    searchNumber: region => authenticated('/numbers/' + region),
    purchaseNumber: (token, number) => authenticated('/numbers/purchase/' + number, 'POST', {}, token),
};

export const ProvidersController = {
    fetchAllProviders: async () => {
        const response = await request('/providers', 'GET', undefined, undefined);
        return (await response.json()).providers;
    },
    getNumberForProvider: async number =>
        (await authenticated('/numbers/shortcode/' + encodeURIComponent(number))).availableNumber,
};

export const DevicesController = {
    createNewDevice: async () => (await authenticated('/devices', 'POST', {})).device,
    getDeviceById: async id => (await authenticated('/devices/' + id)).device,
};
