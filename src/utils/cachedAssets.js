const TOKEN_KEY = 'io.manyfactor.TOKEN';

export const TokenController = {
    fetchToken: () => {
        const tokenString = localStorage.getItem(TOKEN_KEY);
        return JSON.parse(tokenString || '{}');
    },
    
    storeToken: (token) => {
        localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    }
}