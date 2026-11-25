import { api } from './api.js';

const tbody = document.querySelector('#standings-body');
const statusElement = document.querySelector('#standings-status');

function showStatus(message, isError = false) {
    if (!statusElement) return;
    statusElement.textContent = message;
    statusElement.hidden = !message;
    statusElement.classList.toggle('standings-error', isError);
}

function addCell(row, value, className = '') {
    const cell = document.createElement('td');
    cell.textContent = value ?? '0';
    if (className) cell.className = className;
    row.appendChild(cell);
    return cell;
}

function renderStandings(users) {
    if (!tbody) return;
    tbody.replaceChildren();

    if (!users.length) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 6;
        cell.textContent = 'No submissions yet. Be the first on the leaderboard!';
        row.appendChild(cell);
        tbody.appendChild(row);
        return;
    }

    users.forEach((user, index) => {
        const row = document.createElement('tr');
        addCell(row, index + 1);

        const usernameCell = document.createElement('td');
        const link = document.createElement('a');
        link.textContent = user.username || 'Unknown user';
        link.href = `profile.html?id=${encodeURIComponent(user.userId)}`;
        usernameCell.appendChild(link);
        row.appendChild(usernameCell);

        addCell(row, user.attempts);
        addCell(row, user.correct);
        addCell(row, user.wrong);
        addCell(row, user.score);
        tbody.appendChild(row);
    });
}

async function loadStandings() {
    showStatus('Loading standings...');

    try {
        const users = await api.get('/standings');
        if (!Array.isArray(users)) {
            throw new Error('The standings API returned an unexpected response.');
        }

        renderStandings(users);
        showStatus(users.length ? '' : 'No leaderboard data yet.');
    } catch (error) {
        showStatus(error.message || 'Could not load standings.', true);
    }
}

loadStandings();
