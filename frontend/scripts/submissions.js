import { api, getStoredUser, escapeHtml, formatDate } from './api.js';

const tbody = document.querySelector('#submissions-body');
const message = document.querySelector('#submissions-message');

function showMessage(text, isError = false) {
    if (!message) return;
    message.textContent = text;
    message.classList.toggle('error-message', isError);
    message.hidden = !text;
}

function verdictClass(verdict = '') {
    const value = verdict.toUpperCase();
    if (value === 'ACCEPTED') return 'verdict-accepted';
    if (value === 'WRONG_ANSWER') return 'verdict-wa';
    if (value === 'TIME_LIMIT_EXCEEDED') return 'verdict-tle';
    if (value === 'MEMORY_LIMIT_EXCEEDED') return 'verdict-mle';
    if (value === 'COMPILATION_ERROR') return 'verdict-ce';
    if (value === 'RUNTIME_ERROR') return 'verdict-rte';
    return 'verdict-pending';
}
function verdictLabel(submission) {
    const verdict = submission.verdict || 'PENDING';

    const labels = {
        ACCEPTED: 'Accepted',
        WRONG_ANSWER: 'Wrong Answer',
        TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
        MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
        COMPILATION_ERROR: 'Compilation Error',
        RUNTIME_ERROR: 'Runtime Error',
        JUDGE_ERROR: 'Judge Error',
        PENDING: 'Pending',
        RUNNING: 'Running'
    };

    const label = labels[verdict] || verdict;

    // Show the failed test number when Judge returns it
    if (
        submission.judgeTest &&
        verdict !== 'ACCEPTED' &&
        verdict !== 'PENDING' &&
        verdict !== 'RUNNING'
    ) {
        return `${label} on test ${submission.judgeTest}`;
    }

    return label;
}

async function loadSubmissions() {
    if (!tbody) return;
    if (!localStorage.getItem('fodecorses_token')) {
        showMessage('Please log in to view your submissions.', true);
        return;
    }

    showMessage('Loading submissions...');
    try {
        const submissions = await api.get('/users/me/submissions', { auth: true });
        tbody.replaceChildren();
        showMessage('');

        if (!submissions.length) {
            showMessage('You have not submitted any solutions yet.');
            return;
        }

        const currentUser = getStoredUser();
        submissions.forEach(submission => {
            const row = document.createElement('tr');
            const cells = [
                `#${String(submission._id || '').slice(-8)}`,
                currentUser?.username || 'Me',
                submission.problemId?.title || 'Deleted problem',
                verdictLabel(submission),
                `${submission.executionTime || 0} ms`,
                `${submission.memoryUsed || 0} KB`,
                formatDate(submission.createdAt)
            ];
            cells.forEach((value, index) => {
                const cell = document.createElement('td');
                if (index === 3) {
                    const badge = document.createElement('span');
                    badge.className = verdictClass(submission.verdict);
                    badge.textContent = value;
                    cell.append(badge);
                } else {
                    cell.textContent = value;
                }
                row.append(cell);
            });
            tbody.append(row);
        });
    } catch (error) {
        showMessage(error.message, true);
    }
}

loadSubmissions();
