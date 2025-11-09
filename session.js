/**
 * Session Management Module
 * Security Mechanism #3: Manages user sessions with auto-logout after inactivity
 */

const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 minutes in milliseconds
const ACTIVITY_CHECK_INTERVAL = 10000; // Check every 10 seconds

/**
 * Initialize session monitoring
 */
function initializeSession() {
    // Update activity on user interactions
    const updateActivity = () => {
        sessionStorage.setItem('lastActivity', Date.now().toString());
    };
    
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keypress', updateActivity);
    window.addEventListener('click', updateActivity);

    // Periodic check for session timeout
    setInterval(() => {
        checkSessionTimeout();
    }, ACTIVITY_CHECK_INTERVAL);
}

/**
 * Check if session has timed out
 */
function checkSessionTimeout() {
    const lastActivity = sessionStorage.getItem('lastActivity');
    if (lastActivity) {
        const timeSinceActivity = Date.now() - parseInt(lastActivity);
        if (timeSinceActivity >= SESSION_TIMEOUT) {
            logout();
        }
    }
}

/**
 * Verify user is authenticated
 * @returns {boolean} Whether user has valid session
 */
function isAuthenticated() {
    const sessionToken = sessionStorage.getItem('sessionToken');
    const username = sessionStorage.getItem('username');
    const lastActivity = sessionStorage.getItem('lastActivity');

    if (sessionToken && username && lastActivity) {
        const timeSinceActivity = Date.now() - parseInt(lastActivity);
        return timeSinceActivity < SESSION_TIMEOUT;
    }
    return false;
}

/**
 * Login user and create session
 * @param {string} username - Username to login
 */
function login(username) {
    const token = generateSessionToken();
    sessionStorage.setItem('sessionToken', token);
    sessionStorage.setItem('username', username);
    sessionStorage.setItem('lastActivity', Date.now().toString());
}

/**
 * Logout user and clear session
 */
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

/**
 * Get current username
 * @returns {string|null} Current username or null
 */
function getCurrentUsername() {
    return sessionStorage.getItem('username');
}

/**
 * Update last activity timestamp
 */
function updateLastActivity() {
    sessionStorage.setItem('lastActivity', Date.now().toString());
}

// Initialize session monitoring when script loads
if (typeof window !== 'undefined') {
    initializeSession();
}
