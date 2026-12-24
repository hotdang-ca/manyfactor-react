const TOKEN_KEY = 'io.manyfactor.TOKEN';

export const TokenController = {
    subscribe: (listener) => {
        window.addEventListener('sessionchange', listener);
        return () => window.removeEventListener('sessionchange', listener);
    },

    fetchToken: () => {
        const tokenString = sessionStorage.getItem(TOKEN_KEY);
        return tokenString || undefined;
    },

    storeToken: (token) => {
        sessionStorage.setItem(TOKEN_KEY, token);
        window.dispatchEvent(new Event('sessionchange'));
    },

    removeToken: () => {
        sessionStorage.removeItem(TOKEN_KEY);
        window.dispatchEvent(new Event('sessionchange'));
    }
}