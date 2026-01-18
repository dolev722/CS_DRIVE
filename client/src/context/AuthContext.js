import React, { createContext, useState, useContext, useEffect } from 'react';
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [linkedAccounts, setLinkedAccounts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Check for saved session on mount and validate token
    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        const savedToken = localStorage.getItem('token');
        const savedLinkedAccounts = localStorage.getItem('linkedAccounts');
        
        const validateAndRestoreSession = async () => {
            if (savedUser && savedToken && savedUser !== "undefined") {
                try {
                    const parsedUser = JSON.parse(savedUser);
                    
                    // Validate user has required fields
                    if (parsedUser.id && parsedUser.email) {
                        // Validate token is still valid by making a test API call
                        try {
                            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/users/${parsedUser.id}`, {
                                headers: {
                                    'Authorization': `Bearer ${savedToken}`
                                }
                            });
                            
                            if (response.ok) {
                                // Token is valid, restore session
                                parsedUser.token = savedToken;
                                setUser(parsedUser);
                                setToken(savedToken);
                                
                                if (savedLinkedAccounts) {
                                    const accounts = JSON.parse(savedLinkedAccounts);
                                    const validAccounts = accounts.filter(acc => acc.id && acc.email && acc.token);
                                    setLinkedAccounts(validAccounts);
                                }
                                console.log('✓ Restored valid session from localStorage');
                            } else {
                                // Token invalid (401), clear session
                                console.log('✗ Token invalid, clearing session');
                                localStorage.removeItem('user');
                                localStorage.removeItem('token');
                                localStorage.removeItem('linkedAccounts');
                            }
                        } catch (err) {
                            // Network error or token validation failed, clear session
                            console.log('✗ Token validation failed, clearing session');
                            localStorage.removeItem('user');
                            localStorage.removeItem('token');
                            localStorage.removeItem('linkedAccounts');
                        }
                    } else {
                        // Invalid user data, clear session
                        localStorage.removeItem('user');
                        localStorage.removeItem('token');
                        localStorage.removeItem('linkedAccounts');
                    }
                } catch (err) {
                    // Invalid saved data, clear session
                    localStorage.removeItem('user');
                    localStorage.removeItem('token');
                    localStorage.removeItem('linkedAccounts');
                }
            }
            
            setLoading(false);
        };
        
        validateAndRestoreSession();
    }, []);

    const login = (userData, userToken) => {
        const userWithToken = { ...userData, token: userToken };
        setUser(userWithToken);
        setToken(userToken);
        localStorage.setItem('user', JSON.stringify(userWithToken));
        localStorage.setItem('token', userToken);
        
        // Update linked accounts - replace if exists, add if new
        const existingIndex = linkedAccounts.findIndex(acc => acc.email === userData.email);
        let accounts;
        if (existingIndex >= 0) {
            // Replace existing account with updated data
            accounts = [...linkedAccounts];
            accounts[existingIndex] = userWithToken;
        } else {
            // Add new account
            accounts = [...linkedAccounts, userWithToken];
        }
        setLinkedAccounts(accounts);
        localStorage.setItem('linkedAccounts', JSON.stringify(accounts));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        // Keep linked accounts so test users remain available
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        // Don't remove linkedAccounts - keep test users registered
    };

    const switchAccount = (accountId) => {
        const account = linkedAccounts.find(acc => acc.id === accountId);
        if (account) {
            setUser(account);
            setToken(account.token);
            localStorage.setItem('user', JSON.stringify(account));
            localStorage.setItem('token', account.token);
            // Reload to refresh all data
            window.location.reload();
        }
    };

    const isAuthenticated = !!token;
    
    return (
        <AuthContext.Provider value={{ 
            user, 
            token, 
            linkedAccounts,
            login, 
            logout, 
            switchAccount,
            isAuthenticated 
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
