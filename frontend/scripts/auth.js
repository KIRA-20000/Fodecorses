import { api, saveSession } from './api.js';

function showMessage(form, message, type = 'error') {
    let box = form.querySelector('.form-message');
    if (!box) {
        box = document.createElement('p');
        box.className = 'form-message';
        box.setAttribute('role', 'status');
        form.prepend(box);
    }
    box.textContent = message;
    box.dataset.type = type;
}

function setLoading(button, loading, defaultText) {
    button.disabled = loading;
    button.textContent = loading ? 'Please wait...' : defaultText;
}

const loginForm = document.querySelector('#login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = loginForm.querySelector('button[type="submit"]');
        const defaultText = 'Login →';
        const username = loginForm.elements.handle.value.trim();
        const password = loginForm.elements.password.value;

        try {
            setLoading(button, true, defaultText);
            const result = await api.post('/auth/login', { username, password });
            saveSession(result.token, result.user);
            window.location.href = 'home.html';
        } catch (error) {
            showMessage(loginForm, error.message);
            setLoading(button, false, defaultText);
        }
    });
}

const signupForm = document.querySelector('#signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = signupForm.querySelector('button[type="submit"]');
        const defaultText = 'Sign Up →';
        const username = signupForm.elements.handle.value.trim();
        const email = signupForm.elements.email.value.trim();
        const password = signupForm.elements.password.value;
        const confirmPassword = signupForm.elements.confirmPassword.value;

        if (password !== confirmPassword) {
            showMessage(signupForm, 'Passwords do not match.');
            return;
        }

        try {
            setLoading(button, true, defaultText);
            const result = await api.post('/auth/register', { username, email, password });
            saveSession(result.token, result.user);
            window.location.href = 'home.html';
        } catch (error) {
            showMessage(signupForm, error.message);
            setLoading(button, false, defaultText);
        }
    });
}
