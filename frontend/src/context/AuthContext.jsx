import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser as apiLogin, registerUser as apiRegister, getErrorMessage } from '../api/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check for existing user session on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setIsAuthenticated(true);
            } catch (e) {
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    /**
     * Login user with email and password
     * @param {string} email 
     * @param {string} password 
     * @returns {object} - { success: boolean, user?: object, error?: string }
     */
    const login = async (email, password) => {
        try {
            const response = await apiLogin(email, password);
            const userData = response.user;

            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);
            setIsAuthenticated(true);

            return { success: true, user: userData };
        } catch (error) {
            return { success: false, error: getErrorMessage(error) };
        }
    };

    /**
     * Register new user
     * @param {string} name - User's full name
     * @param {string} email 
     * @param {string} password 
     * @returns {object} - { success: boolean, error?: string }
     */
    const signup = async (name, email, password) => {
        try {
            await apiRegister(email, password, name);
            return { success: true };
        } catch (error) {
            return { success: false, error: getErrorMessage(error) };
        }
    };

    /**
     * Logout user
     */
    const logout = () => {
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUser(null);
    };

    /**
     * Check if user is admin
     */
    const isAdmin = () => {
        return user?.role === 'admin';
    };

    return (
        <AuthContext.Provider value={{
            isAuthenticated,
            user,
            loading,
            login,
            signup,
            logout,
            isAdmin
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
