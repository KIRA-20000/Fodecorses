
import {
    api,
    getStoredUser,
    getToken,
    formatDate
} from './api.js';

const tbody = document.querySelector('#submissions-body');
const message = document.querySelector('#submissions-message');

let pollingTimer = null;
let isLoading = false;
let hasLoaded = false;

const POLLING_INTERVAL = 3000;

// Show messages
function showMessage(text, isError = false) {
    if (!message) return;

    message.textContent = text;
    message.hidden = !text;
    message.classList.toggle('error-message', isError);
}

// Normalize Judge verdicts
function normalizeVerdict(verdict = '') {
    const value = String(verdict).toUpperCase();

    const verdicts = {
        AC: 'ACCEPTED',
        WA: 'WRONG_ANSWER',
        TLE: 'TIME_LIMIT_EXCEEDED',
        MLE: 'MEMORY_LIMIT_EXCEEDED',
        CE: 'COMPILATION_ERROR',
        RE: 'RUNTIME_ERROR'
    };

    return verdicts[value] || value;
}

// Verdict badge class
function verdictClass(verdict = '') {
    const value = normalizeVerdict(verdict);

    if (value === 'ACCEPTED') return 'verdict-accepted';
    if (value === 'WRONG_ANSWER') return 'verdict-wa';
    if (value === 'TIME_LIMIT_EXCEEDED') return 'verdict-tle';
    if (value === 'MEMORY_LIMIT_EXCEEDED') return 'verdict-mle';
    if (value === 'COMPILATION_ERROR') return 'verdict-ce';
    if (value === 'RUNTIME_ERROR') return 'verdict-rte';

    return 'verdict-pending';
}

// Display verdict and failed test number
function verdictLabel(submission) {
    const verdict = normalizeVerdict(submission.verdict || 'PENDING');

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

    const failedTest =
        submission.judgeTest ??
        submission.failedTest ??
        submission.test;

    if (
        failedTest !== undefined &&
        failedTest !== null &&
        failedTest !== '' &&
        !['ACCEPTED', 'PENDING', 'RUNNING', 'JUDGE_ERROR'].includes(verdict)
    ) {
        return `${label} on test ${failedTest}`;
    }

    return label;
}

// Check if there are submissions still being judged
function hasPendingSubmissions(submissions) {
    return submissions.some(submission => {
        const verdict = normalizeVerdict(submission.verdict);

        return verdict === 'PENDING' || verdict === 'RUNNING';
    });
}

// Render submissions
function renderSubmissions(submissions) {
    if (!tbody) return;

    tbody.replaceChildren();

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

                cell.appendChild(badge);
            } else {
                cell.textContent = value;
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    showMessage('');
}

// Stop automatic refresh
function stopPolling() {
    if (pollingTimer) {
        clearTimeout(pollingTimer);
        pollingTimer = null;
    }
}

// Schedule next refresh
function schedulePolling(submissions) {
    stopPolling();

    if (!hasPendingSubmissions(submissions)) {
        return;
    }

    // Don't refresh while the tab is hidden
    if (document.hidden) {
        return;
    }

    pollingTimer = setTimeout(() => {
        loadSubmissions();
    }, POLLING_INTERVAL);
}

// Load submissions from Backend
async function loadSubmissions() {
    if (!tbody || isLoading) return;

    if (!getToken()) {
        stopPolling();
        showMessage('Please log in to view your submissions.', true);
        return;
    }

    isLoading = true;

    if (!hasLoaded) {
        showMessage('Loading submissions...');
    }

    try {
        const submissions = await api.get(
            '/users/me/submissions',
            { auth: true }
        );

        renderSubmissions(submissions);

        hasLoaded = true;

        // Refresh only while submissions are being judged
        schedulePolling(submissions);

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        isLoading = false;
    }
}

// Refresh when user returns to the page
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        stopPolling();
        loadSubmissions();
    } else {
        stopPolling();
    }
});

// Start
loadSubmissions();

// Clean up timer when leaving the page
window.addEventListener('pagehide', stopPolling);
