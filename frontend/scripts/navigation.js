
import { api, clearSession, getStoredUser, getToken } from './api.js';

function show(element, visible) {
    if (element) {
        element.hidden = !visible;
    }
}

export function setupNavigation() {
    const token = getToken();
    const user = getStoredUser();

    // Guest and logged-in links
    document.querySelectorAll('[data-auth-buttons]').forEach(container => {
        show(container.querySelector('[data-guest-links]'), !token);
        show(container.querySelector('[data-user-links]'), Boolean(token));
    });

    // Show the logged-in user's handle instead of Profile
    document.querySelectorAll('[data-profile-nav]').forEach(link => {
        show(link, Boolean(token));

        if (token && user) {
            const handle =
                user.handle ||
                user.username ||
                user.userName ||
                user.email ||
                'My Profile';

            const label = link.querySelector('[data-profile-handle]');

            if (label) {
                label.textContent = handle;
            }

            link.href = 'profile.html';
            link.title = `View ${handle}'s profile`;
        }
    });

    // Add Problem - Admin only
    document.querySelectorAll('[data-add-problem]').forEach(button => {
        show(button, Boolean(token && user?.role === 'admin'));
    });

    // Logout
    document.querySelectorAll('[data-logout]').forEach(button => {
        button.addEventListener('click', async () => {
            try {
                await api.post('/auth/logout', {}, { auth: true });
            } catch {
                // Clear local session even if server is unavailable.
            }

            clearSession();
            window.location.href = 'login.html';
        });
    });
}

document.addEventListener('DOMContentLoaded', setupNavigation);
