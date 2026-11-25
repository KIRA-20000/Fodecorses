const API_BASE_URL = 'http://localhost:5000/api';
const TOKEN_KEY = 'fodecorses_token';
const USER_KEY = 'fodecorses_user';

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
        return null;
    }
}

export function saveSession(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export async function apiRequest(path, options = {}) {
    const { method = 'GET', body, auth = false, headers = {} } = options;
    const requestHeaders = { Accept: 'application/json', ...headers };
    const token = getToken();

    if (auth && !token) {
        throw new Error('Please log in to continue.');
    }

    if (token && auth) {
        requestHeaders.Authorization = `Bearer ${token}`;
    }

    const requestOptions = { method, headers: requestHeaders };

    if (body !== undefined) {
        if (body instanceof FormData) {
            requestOptions.body = body;
        } else {
            requestHeaders['Content-Type'] = 'application/json';
            requestOptions.body = JSON.stringify(body);
        }
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, requestOptions);
    } catch {
        throw new Error('Cannot connect to Fodecorses server. Make sure the backend is running.');
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
        if (response.status === 401 && auth) clearSession();
        throw new Error(result.message || `Request failed (${response.status}).`);
    }

    return Object.prototype.hasOwnProperty.call(result, 'data') ? result.data : result;
}

export const api = {
    get: (path, options = {}) => apiRequest(path, { ...options, method: 'GET' }),
    post: (path, body, options = {}) => apiRequest(path, { ...options, method: 'POST', body }),
    put: (path, body, options = {}) => apiRequest(path, { ...options, method: 'PUT', body }),
    delete: (path, options = {}) => apiRequest(path, { ...options, method: 'DELETE' })
};

export function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

export function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
