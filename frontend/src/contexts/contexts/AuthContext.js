import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [authTokens, setAuthTokens] = useState(localStorage.getItem('authTokens') ? JSON.parse(localStorage.getItem('authTokens')) : null);

    const setAuth = (tokens) => {
        localStorage.setItem('authTokens', JSON.stringify(tokens));
        setAuthTokens(tokens);
    };

    const logout = () => {
        localStorage.removeItem('authTokens');
        setAuthTokens(null);
    };

    const contextData = {
        authTokens,
        setAuth,
        logout,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
