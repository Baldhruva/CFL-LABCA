/**
 * Input Sanitization Utility
 * Security Mechanism #1: Prevents XSS attacks by escaping HTML special characters
 */

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
};

/**
 * Escapes HTML special characters to prevent script injection
 * @param {string} text - User input to sanitize
 * @returns {string} Sanitized string safe for display
 */
function sanitizeInput(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"'/]/g, (char) => HTML_ESCAPE_MAP[char]);
}

/**
 * Validates username format (alphanumeric + underscore, 3-20 chars)
 * @param {string} username - Username to validate
 * @returns {boolean} Whether username is valid
 */
function validateUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
}

/**
 * Validates password strength (min 8 chars, at least 1 number, 1 letter)
 * @param {string} password - Password to validate
 * @returns {boolean} Whether password is strong enough
 */
function validatePassword(password) {
    if (password.length < 8) return false;
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasLetter && hasNumber;
}
