const getHeaders = () => {
    return {
        'Content-Type': 'application/json',
        'User-agent': 'manyfactor-react',
    };
}

export const ChallengeController = {
    newEmail: (email, sub) => {
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                type: 'email',
                destination: email,
                sub: sub,
            }),
        };

        return fetch('/api/challenges/new', options)
            .then((apiResponse) => apiResponse.json())
            .then((parsedApiResponse) => {
                const { status } = parsedApiResponse;
                if (status === 'ok') {
                    return status;
                }
            }).catch((error) => {
                // not sure what error looks like yet
                throw new Error(error);
            });
    },
    newSms: (sms) => {

    },
    validate: (challengeResponse, principal, sub) => {
        let token; // this endpoint will send a JWT token
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                challengeResponse,
                principal,
                sub,
            }),
        };

        return fetch('/api/challenges/validate', options)
            .then((apiResponse) => {
                token = apiResponse.headers.get('x-access-token');
                if (!token) {
                    throw new Error('JWT not issued');
                }
                return apiResponse.json();
            })
            .then((parsedApiResponse) => {
                const { status, error } = parsedApiResponse;
                if (error) {
                    throw new Error(error);
                }

                if (status === 'success') {
                    return [parsedApiResponse.status, token];
                }

                throw new Error('Could not verify');
            })
            .catch((error) => {
                throw new Error(error.message);
            });
    }
}

export const AuthController = {
    signUp: (email, firstName, lastName) => {
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                email,
                firstName,
                lastName,
            }),
        };

        return fetch('/api/auth/signup', options)
            .then((apiResponse) => apiResponse.json())
            .then((parsedApiResponse) => {
                const { user } = parsedApiResponse;
                if (!user || !user.credential) {
                    // didnt work
                    return;
                }

                return ({ user });
            })
            .catch((error) => {
                console.error(error);
                throw new Error(error);
            });
    },
    
    signIn: (email) => {
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                email,
            }),
        };

        return fetch('/api/auth/signin', options)
            .then((apiResponse) => apiResponse.json())
            .then((parsedApiResponse) => {
                console.log('parsedApiResponse', parsedApiResponse);
                
                const { credential } = parsedApiResponse;
                if (!credential) {
                    // didnt work
                    throw new Error('No such user.');
                }

                return ({ credential });
            })
            .catch((error) => {
                console.error(error);
                throw new Error(error);
            });
    }
}