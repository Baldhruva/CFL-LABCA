/**
 * Login Page Logic
 * Handles user authentication with password verification and session creation
 */

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
        // Security Mechanism #1: Input Sanitization
        const sanitizedUsername = sanitizeInput(username);

        // Retrieve stored user data
        const storedUserData = localStorage.getItem(`user_${sanitizedUsername}`);
        
        if (!storedUserData) {
            showToast(
                'Login Failed',
                'Invalid username or password',
                'error'
            );
            return;
        }

        const userData = JSON.parse(storedUserData);

        // Security Mechanism #2: Hash password and compare
        const hashedPassword = await hashPassword(password);

        if (hashedPassword !== userData.passwordHash) {
            showToast(
                'Login Failed',
                'Invalid username or password',
                'error'
            );
            return;
        }

        // Security Mechanism #3: Generate session token and store in sessionStorage
        login(sanitizedUsername);

        showToast(
            'Login Successful',
            'Welcome back to SecureVault',
            'success'
        );

        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } catch (error) {
        showToast(
            'Error',
            'An error occurred during login',
            'error'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
    }
});
