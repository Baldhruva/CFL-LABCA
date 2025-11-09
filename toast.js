/**
 * Toast Notification System
 * Displays user feedback messages
 */

/**
 * Show a toast notification
 * @param {string} title - Toast title
 * @param {string} description - Toast description
 * @param {string} variant - Toast variant: 'success' or 'error'
 */
function showToast(title, description, variant = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    
    toast.innerHTML = `
        <div class="toast-title">${title}</div>
        <div class="toast-description">${description}</div>
    `;

    container.appendChild(toast);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 5000);
}
