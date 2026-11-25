import { api, clearSession, getStoredUser, getToken } from './api.js';

function show(element, visible) {
    if (element) element.hidden = !visible;
}

export function setupNavigation() {
    const token = getToken();
    const user = getStoredUser();

    document.querySelectorAll('[data-auth-buttons]').forEach(container => {
        show(container.querySelector('[data-guest-links]'), !token);
        show(container.querySelector('[data-user-links]'), Boolean(token));
    });

    document.querySelectorAll('[data-profile-nav]').forEach(link => {
        show(link, Boolean(token));
    });

    document.querySelectorAll('[data-add-problem]').forEach(button => {
        show(button, Boolean(token && user?.role === 'admin'));
    });

    document.querySelectorAll('[data-logout]').forEach(button => {
        button.addEventListener('click', async () => {
            try {
                await api.post('/auth/logout', {}, { auth: true });
            } catch {
                // The token is removed locally even if the server is unreachable.
            }
            clearSession();
            window.location.href = 'login.html';
        });
    });
}

document.addEventListener('DOMContentLoaded', setupNavigation);
