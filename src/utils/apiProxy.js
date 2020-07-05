const getHeaders = () => {
    return {
        'Content-Type': 'application/json',
        'User-agent': 'manyfactor-react',
    };
}

export const ChallengeController = {
    newEmail: (email) => {
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                type: 'email',
                destination: email,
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
    validate: (challengeResponse, principal) => {
        const options = {
            method: 'post',
            headers: getHeaders(),
            body: JSON.stringify({
                challengeResponse,
                principal,
            }),
        };

        return fetch('/api/challenges/validate', options)
            .then((apiResponse) => apiResponse.json())
            .then((parsedApiResponse) => {
                const { status, error } = parsedApiResponse;
                if (error) {
                    throw new Error(error);
                }

                if (status === 'ok') {
                    return parsedApiResponse.status;
                }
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
                const { user, credential } = parsedApiResponse;
                if (!user || !credential) {
                    // didnt work
                    return;
                }

                return ({ user, credential });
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