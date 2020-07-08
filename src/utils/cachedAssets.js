const TOKEN_KEY = 'io.manyfactor.TOKEN';

export const TokenController = {
    // TODO: set as a cookie; local storage is more prone to interception
    fetchToken: () => {
        const tokenString = localStorage.getItem(TOKEN_KEY);
        return tokenString || null;
    },

    storeToken: (token) => {
        localStorage.setItem(TOKEN_KEY, token);
    },

    removeToken: () => {
        localStorage.removeItem(TOKEN_KEY);
    }
}