import { api, getToken, getStoredUser, formatDate } from './api.js';

const params = new URLSearchParams(window.location.search);
const requestedId = params.get('id');
const message = document.querySelector('#profile-message');
const recentSection = document.querySelector('#recent-submissions-section');

function setText(id, value, fallback = '—') {
    const element = document.getElementById(id);
    if (element) element.textContent = value ?? fallback;
}

function showMessage(text, isError = false) {
    if (!message) return;
    message.textContent = text;
    message.hidden = !text;
    message.classList.toggle('error-message', isError);
}

function renderDifficultyStats(stats = {}) {
    const values = [
        ['Easy', Number(stats.Easy || 0), 'easy'],
        ['Medium', Number(stats.Medium || 0), 'medium'],
        ['Hard', Number(stats.Hard || 0), 'hard']
    ];
    const max = Math.max(1, ...values.map(item => item[1]));
    values.forEach(([label, count, className]) => {
        const countElement = document.querySelector(`[data-count="${label}"]`);
        const bar = document.querySelector(`[data-bar="${label}"]`);
        if (countElement) countElement.textContent = count;
        if (bar) {
            bar.style.width = `${(count / max) * 100}%`;
            bar.className = `difficulty-progress-fill ${className}`;
        }
    });
}

function renderRecentSubmissions(submissions) {
    const tbody = document.querySelector('#profile-submissions-body');
    if (!tbody) return;
    tbody.replaceChildren();

    if (!submissions.length) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.textContent = 'No submissions yet.';
        row.append(cell);
        tbody.append(row);
        return;
    }

    submissions.slice(0, 8).forEach(submission => {
        const row = document.createElement('tr');
        const values = [
            submission.problemId?.title || 'Deleted problem',
            String(submission.verdict || 'PENDING').replaceAll('_', ' '),
            `${submission.executionTime || 0} ms`,
            formatDate(submission.createdAt)
        ];
        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        });
        tbody.append(row);
    });
}

async function loadProfile() {
    try {
        let userId = requestedId;
        let isOwnProfile = false;

        if (!userId) {
            if (!getToken()) {
                window.location.href = 'login.html';
                return;
            }
            const currentUser = await api.get('/auth/me', { auth: true });
            userId = currentUser._id;
            isOwnProfile = true;
        } else {
            const storedUser = getStoredUser();
            isOwnProfile = Boolean(getToken() && storedUser?._id === userId);
        }

        const user = await api.get(`/users/${encodeURIComponent(userId)}`);
        const stats = user.stats || {};

        const username = user.username || 'Unknown user';
        setText('profile-name', username);
        setText('profile-handle', `@${username}`);
        setText('profile-role', user.role || 'user');
        setText('profile-rating', user.rating ?? 0);
        setText('profile-joined', formatDate(user.createdAt));
        setText('account-handle', username);
        setText('account-role', user.role || 'user');
        setText('account-joined', formatDate(user.createdAt));
        setText('profile-user-id', user._id);
        setText('profile-avatar', username.charAt(0).toUpperCase());
        setText('solved-count', stats.solvedProblems ?? 0);
        setText('submission-count', stats.totalSubmissions ?? 0);
        setText('accepted-count', stats.acceptedSubmissions ?? 0);
        renderDifficultyStats(stats.solvedByDifficulty || {});
        document.title = `${username}'s Profile | Fodecorses`;

        if (isOwnProfile) {
            const submissions = await api.get('/users/me/submissions', { auth: true });
            renderRecentSubmissions(submissions);
        } else if (recentSection) {
            recentSection.hidden = true;
        }

        showMessage('');
    } catch (error) {
        showMessage(error.message, true);
    }
}

loadProfile();
