import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import api from "../utils/api";

// =============================================================================
// AUTH CONTEXT
// Provides authentication state and methods to the entire application.
// =============================================================================

const AuthContext = createContext(null);

/**
 * useAuth
 * Custom hook to access authentication context.
 * Must be used within an AuthProvider.
 *
 * @returns {Object} Auth context value
 * @returns {Object|null} .user - Current user object (alias for currentUser)
 * @returns {Object|null} .currentUser - Current user object
 * @returns {boolean} .loading - Whether auth state is being determined
 * @returns {Function} .register - Register a new user
 * @returns {Function} .verifyOtp - Verify OTP code
 * @returns {Function} .login - Log in existing user
 * @returns {Function} .logout - Log out current user
 * @returns {boolean} .isAdmin - Whether current user has admin role
 * @returns {boolean} .isAuthenticated - Whether a user is logged in
 */
export const useAuth = () => {
    const context = useContext(AuthContext);

    // Throw helpful error if used outside provider
    if (!context) {
        throw new Error(
            "useAuth must be used within an AuthProvider. " +
            "Wrap your app with <AuthProvider> in the component tree."
        );
    }

    return context;
};

// =============================================================================
// AUTH PROVIDER COMPONENT
// =============================================================================

export const AuthProvider = ({ children }) => {
    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    /** Currently authenticated user data */
    const [currentUser, setCurrentUser] = useState(null);

    /** Whether initial auth check is in progress */
    const [loading, setLoading] = useState(true);

    // -------------------------------------------------------------------------
    // Initial Auth Check
    // Runs once on mount to restore session from localStorage
    // -------------------------------------------------------------------------

    useEffect(() => {
        const restoreSession = () => {
            try {
                const token = localStorage.getItem("token");
                const savedUser = localStorage.getItem("user");

                // If both token and user exist, restore the session
                if (token && savedUser) {
                    const userData = JSON.parse(savedUser);

                    // Validate stored user data has required fields
                    if (userData && userData.id && userData.email) {
                        setCurrentUser(userData);
                        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                        console.log("✅ Session restored:", userData.email);
                    } else {
                        // Invalid data - clean up
                        throw new Error("Invalid stored user data");
                    }
                }
            } catch (err) {
                // Clean up corrupted data
                console.warn("⚠️ Failed to restore session:", err.message);
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                delete api.defaults.headers.common["Authorization"];
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    // -------------------------------------------------------------------------
    // Auth Methods
    // -------------------------------------------------------------------------

    /**
     * Stores user session data in localStorage and axios headers.
     * @param {Object} userData - User data from API response
     * @param {string} userData.id - User ID
     * @param {string} userData.token - JWT token
     * @param {string} userData.name - User's display name
     * @param {string} userData.email - User's email
     * @param {string} userData.role - User's role (user/admin)
     */
    const storeSession = useCallback((userData) => {
        const { id, token, name, email, role } = userData;

        // Build clean user object for storage
        const userToStore = {
            id,
            _id: id,          // Both formats for backward compatibility
            name,
            email,
            role: role || "user",
        };

        // Persist to localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userToStore));

        // Set default auth header for all future API requests
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        // Update state
        setCurrentUser(userToStore);

        console.log("✅ Session stored:", email, `(${role})`);
    }, []);

    /**
     * Registers a new user account.
     * Sends registration data to the API and returns the result.
     *
     * @param {string} name - User's full name
     * @param {string} email - User's email address
     * @param {string} password - User's password
     * @param {string} role - Desired role ('user' or 'admin')
     * @param {string} [adminSecret] - Admin secret key (required for admin role)
     * @returns {Promise<Object>} Result object with success status
     */
    const register = useCallback(async (name, email, password, role, adminSecret) => {
        try {
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password,
                role,
                // adminSecret,
            });

            return {
                success: true,
                message: data.message || "Registration successful",
                ...data,
            };
        } catch (err) {
            const message = err.response?.data?.message || "Registration failed";
            console.error("❌ Registration failed:", message);
            return { success: false, error: message };
        }
    }, []);

    /**
     * Verifies a one-time password (OTP) sent to user's email.
     * On successful verification, stores the session and logs user in.
     *
     * @param {string} email - User's email address
     * @param {string} otp - 6-digit OTP code
     * @returns {Promise<Object>} Result object with success status and user data
     */
    const verifyOtp = useCallback(async (email, otp) => {
        try {
            const { data } = await api.post("/auth/verify-otp", { email, otp });

            const userData = data.user;

            if (userData?.token) {
                storeSession(userData);
            }

            return { success: true, user: userData };
        } catch (err) {
            const message = err.response?.data?.message || "Invalid OTP";
            console.error("❌ OTP verification failed:", message);
            return { success: false, error: message };
        }
    }, [storeSession]);

    /**
     * Logs in an existing user.
     * On success, stores the session and updates auth state.
     *
     * @param {string} email - User's email address
     * @param {string} password - User's password
     * @returns {Promise<Object>} Result object with success status
     */
    const login = useCallback(async (email, password) => {
        setLoading(true);

        try {
            const { data } = await api.post("/auth/login", { email, password });

            console.log("📦 Login response received");

            const userData = data.user;

            // Check if OTP verification is required
            if (data.message === "Verify your account. OTP sent.") {
                return {
                    success: false,
                    requiresOtp: true,
                    email,
                    error: "Please verify your account with the OTP sent to your email",
                };
            }

            if (userData?.token) {
                storeSession(userData);
                return { success: true, user: userData };
            }

            return { success: false, error: "Invalid response from server" };
        } catch (err) {
            const message = err.response?.data?.message || "Login failed";
            console.error("❌ Login failed:", message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    }, [storeSession]);

    /**
     * Logs out the current user.
     * Clears all stored session data and resets auth state.
     */
    const logout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        delete api.defaults.headers.common["Authorization"];
        setCurrentUser(null);
        console.log("👋 User logged out");
    }, []);

    // -------------------------------------------------------------------------
    // Derived State
    // -------------------------------------------------------------------------

    /** Whether the current user has admin privileges */
    const isAdmin = useMemo(() => currentUser?.role === "admin", [currentUser]);

    /** Whether a user is currently authenticated */
    const isAuthenticated = useMemo(() => !!currentUser, [currentUser]);

    // -------------------------------------------------------------------------
    // Context Value
    // -------------------------------------------------------------------------

    const contextValue = useMemo(() => ({
        // User state
        user: currentUser,          // Alias for backward compatibility
        currentUser,
        loading,

        // Auth methods
        register,
        verifyOtp,
        login,
        logout,

        // Derived state
        isAdmin,
        isAuthenticated,
    }), [
        currentUser,
        loading,
        register,
        verifyOtp,
        login,
        logout,
        isAdmin,
        isAuthenticated,
    ]);

    // =========================================================================
    // RENDER
    // =========================================================================

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;