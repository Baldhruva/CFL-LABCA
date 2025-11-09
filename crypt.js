/**
 * Cryptography Utilities using Web Crypto API
 * Security Mechanisms #2 & #4: Password hashing (SHA-256) and data encryption (AES-GCM)
 */

/**
 * Security Mechanism #2: SHA-256 Password Hashing
 * Hashes password using SHA-256 before storage
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hex string of hashed password
 */
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Security Mechanism #4: AES-GCM Encryption
 * Generates a cryptographic key for AES-GCM encryption
 * @param {string} password - Password for key derivation
 * @returns {Promise<CryptoKey>} Derived encryption key
 */
async function generateKey(password) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveBits', 'deriveKey']
    );

    // Derive a key using PBKDF2
    return crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: encoder.encode('securevault-salt'), // In production, use random salt per user
            iterations: 100000,
            hash: 'SHA-256'
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

/**
 * Encrypts text using AES-GCM
 * @param {string} text - Plain text to encrypt
 * @param {string} password - Password for encryption key derivation
 * @returns {Promise<string>} Base64 encoded encrypted data with IV
 */
async function encryptData(text, password) {
    const encoder = new TextEncoder();
    const key = await generateKey(password);
    
    // Generate random IV (Initialization Vector)
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const encryptedData = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(text)
    );

    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encryptedData.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encryptedData), iv.length);

    // Convert to base64 for storage
    return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypts AES-GCM encrypted text
 * @param {string} encryptedText - Base64 encoded encrypted data
 * @param {string} password - Password for decryption key derivation
 * @returns {Promise<string>} Decrypted plain text
 */
async function decryptData(encryptedText, password) {
    try {
        const key = await generateKey(password);
        
        // Decode from base64
        const combined = new Uint8Array(
            atob(encryptedText).split('').map(c => c.charCodeAt(0))
        );

        // Extract IV and encrypted data
        const iv = combined.slice(0, 12);
        const data = combined.slice(12);

        const decryptedData = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv },
            key,
            data
        );

        const decoder = new TextDecoder();
        return decoder.decode(decryptedData);
    } catch (error) {
        console.error('Decryption failed:', error);
        throw new Error('Failed to decrypt data');
    }
}

/**
 * Security Mechanism #3: Session Token Generation
 * Generates a cryptographically secure random session token
 * @returns {string} Hex string session token
 */
function generateSessionToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
