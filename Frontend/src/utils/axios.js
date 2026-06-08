import axios from "axios";

// =============================================================================
// API CLIENT CONFIGURATION
// Centralized Axios instance for all backend API requests.
// =============================================================================

/**
 * Base URL for the backend API server.
 * Uses environment variable in production, falls back to localhost for development.
 */
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Request timeout in milliseconds.
 * Requests exceeding this duration will be aborted.
 */
const REQUEST_TIMEOUT = 15000; // 15 seconds

// -----------------------------------------------------------------------------
// Create Axios Instance
// -----------------------------------------------------------------------------

const api = axios.create({
    baseURL: BASE_URL,
    timeout: REQUEST_TIMEOUT,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
});

// =============================================================================
// REQUEST INTERCEPTOR
// Automatically attaches the JWT token from localStorage to every request.
// =============================================================================

api.interceptors.request.use(
    /**
     * Successful request interceptor.
     * Reads the stored JWT token and attaches it as a Bearer token.
     *
     * @param {Object} config - Axios request configuration
     * @returns {Object} Modified config with authorization header
     */
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Log requests in development mode
        if (import.meta.env.DEV) {
            console.log(
                ` ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
                config.data ? { data: config.data } : ""
            );
        }

        return config;
    },

    /**
     * Request error handler.
     * Called when an error occurs before the request is sent.
     *
     * @param {Error} error - The request error
     * @returns {Promise<Error>} Rejected promise with the error
     */
    (error) => {
        console.error(" Request interceptor error:", error.message);
        return Promise.reject(error);
    }
);

// =============================================================================
// RESPONSE INTERCEPTOR
// Handles common response scenarios like token expiration.
// =============================================================================

api.interceptors.response.use(
    /**
     * Successful response interceptor.
     * Passes through successful responses unchanged.
     *
     * @param {Object} response - Axios response object
     * @returns {Object} The response data
     */
    (response) => {
        // Log responses in development mode
        if (import.meta.env.DEV) {
            console.log(
                `📥 ${response.status} ${response.config.url}`,
                response.data ? { data: response.data } : ""
            );
        }

        return response;
    },

    /**
     * Response error handler.
     * Handles common HTTP error scenarios globally.
     *
     * @param {Error} error - The response error
     * @returns {Promise<Error>} Rejected promise with the error
     */
    (error) => {
        // Extract meaningful error information
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        const url = error.config?.url;

        // Log errors in all environments
        console.error(` API Error [${status}] ${url}:`, message);

        // Handle authentication errors globally
        if (status === 401) {
            // Token expired or invalid - clear session
            const token = localStorage.getItem("token");

            if (token) {
                console.warn(" Session expired - clearing credentials");

                // Clear stored auth data
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                // Redirect to login (only if not already on auth pages)
                const currentPath = window.location.pathname;
                if (
                    currentPath !== "/login" &&
                    currentPath !== "/register"
                ) {
                    window.location.href = "/login?expired=true";
                }
            }
        }

        // Handle forbidden errors
        if (status === 403) {
            console.warn(" Access forbidden:", message);
        }

        // Handle server errors
        if (status >= 500) {
            console.error(" Server error - please try again later");
        }

        // Handle network errors
        if (!status) {
            console.error(" Network error - check your connection");
        }

        return Promise.reject(error);
    }
);

// =============================================================================
// HELPER METHODS
// Convenience methods for common API operations.
// =============================================================================

/**
 * Updates the stored token and sets the authorization header.
 * Useful after login or token refresh.
 *
 * @param {string} token - The new JWT token
 */
export const setAuthToken = (token) => {
    if (token) {
        localStorage.setItem("token", token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
    }
};

/**
 * Clears all stored authentication data.
 * Useful for logout functionality.
 */
export const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
};

export default api;