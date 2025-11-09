/**
 * Sign Up Page Logic
 * Handles user registration with input validation and password hashing
 */

document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    try {
        // Security Mechanism #1: Input Sanitization
        const sanitizedUsername = sanitizeInput(username);

        // Validate username format
        if (!validateUsername(sanitizedUsername)) {
            showToast(
                'Invalid Username',
                'Username must be 3-20 characters (letters, numbers, underscore only)',
                'error'
            );
            return;
        }

        // Validate password strength
        if (!validatePassword(password)) {
            showToast(
                'Weak Password',
                'Password must be at least 8 characters with letters and numbers',
                'error'
            );
            return;
        }

        // Check password confirmation
        if (password !== confirmPassword) {
            showToast(
                'Password Mismatch',
                'Passwords do not match',
                'error'
            );
            return;
        }

        // Check if username already exists
        const existingUser = localStorage.getItem(`user_${sanitizedUsername}`);
        if (existingUser) {
            showToast(
                'Username Taken',
                'This username is already registered',
                'error'
            );
            return;
        }

        // Security Mechanism #2: Password Hashing using SHA-256
        const hashedPassword = await hashPassword(password);

        // Store user credentials in localStorage
        localStorage.setItem(`user_${sanitizedUsername}`, JSON.stringify({
            username: sanitizedUsername,
            passwordHash: hashedPassword,
            createdAt: new Date().toISOString(),
        }));

        showToast(
            'Account Created',
            'Your secure account has been created successfully',
            'success'
        );

        // Redirect to login after 1.5 seconds
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    } catch (error) {
        showToast(
            'Error',
            'Failed to create account. Please try again.',
            'error'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign Up';
    }
});
