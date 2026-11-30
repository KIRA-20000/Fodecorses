import { api, escapeHtml } from './api.js';

const params = new URLSearchParams(window.location.search);
const problemId = params.get('id');
const message = document.querySelector('#problem-message');
const form = document.querySelector('#solution-form');

function showMessage(text, isError = false) {
    if (!message) return;
    message.textContent = text;
    message.classList.toggle('error-message', isError);
    message.hidden = !text;
}

function setText(id, value, fallback = '—') {
    const element = document.getElementById(id);
    if (element) element.textContent = value || fallback;
}

async function loadProblem() {
    if (!problemId) {
        showMessage('Problem ID is missing from the URL.', true);
        return;
    }

    try {
        const problem = await api.get(`/problems/${encodeURIComponent(problemId)}`);
        document.title = `${problem.title} | Fodecorses`;
        setText('problem-id', `Problem ID: ${problem._id}`);
        setText('problem-title', problem.title);
        setText('time-limit', `${problem.timeLimit || 2000} ms`);
        setText('memory-limit', `${problem.memoryLimit || 256} MB`);
        setText('problem-description', problem.description, 'No statement provided.');
        setText('input-format', problem.inputFormat, 'No input description provided.');
        setText('output-format', problem.outputFormat, 'No output description provided.');
        setText('constraints', problem.constraints, 'No constraints provided.');
        const tags = document.getElementById('problem-tags');
        if (tags) tags.textContent = (problem.tags || []).map(tag => tag.name || tag).join(' · ');

        const samples = await api.get(`/testcases/problem/${encodeURIComponent(problemId)}/samples`);
        const sampleContainer = document.getElementById('sample-cases');
        if (sampleContainer) {
            sampleContainer.replaceChildren();
            if (!samples.length) {
                sampleContainer.textContent = 'No sample test cases available.';
            } else {
                samples.forEach((sample, index) => {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'sample-case';
                    const heading = document.createElement('h3');
                    heading.textContent = `Sample ${index + 1}`;
                    const inputHeading = document.createElement('strong');
                    inputHeading.textContent = 'Input';
                    const input = document.createElement('pre');
                    input.textContent = sample.input || '';
                    const outputHeading = document.createElement('strong');
                    outputHeading.textContent = 'Output';
                    const output = document.createElement('pre');
                    output.textContent = sample.expectedOutput || '';
                    wrapper.append(heading, inputHeading, input, outputHeading, output);
                    sampleContainer.append(wrapper);
                });
            }
        }
    } catch (error) {
        showMessage(error.message, true);
    }
}
function verdictLabel(submission) {
    const verdict = submission.verdict || 'PENDING';

    const labels = {
        ACCEPTED: 'Accepted',
        WRONG_ANSWER: 'Wrong Answer',
        TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
        MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
        COMPILATION_ERROR: 'Compilation Error',
        RUNTIME_ERROR: 'Runtime Error'
    };

    const label = labels[verdict] || verdict;

    if (
        submission.judgeTest &&
        !['ACCEPTED', 'PENDING', 'RUNNING'].includes(verdict)
    ) {
        return `${label} on test ${submission.judgeTest}`;
    }

    return label;
}
form?.addEventListener('submit', async event => {
    event.preventDefault();
    const fileInput = document.getElementById('solution-file');
    const file = fileInput?.files?.[0];
    if (!file) {
        showMessage('Please choose a C++ source file.', true);
        return;
    }
    if (!file.name.toLowerCase().endsWith('.cpp')) {
        showMessage('Only .cpp files are supported right now.', true);
        return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Submitting...';

    try {
        const sourceCode = await file.text();
        const result = await api.post('/submissions', { problemId, sourceCode }, { auth: true });
           window.location.href = './submission.html';
        const submission = result.submission || result;
     
        const judgeNote = submission.judgeError ? ` Judge error: ${submission.judgeError}` : '';
       const verdict = verdictLabel(submission);

showMessage(
    `Submission ID: ${submission._id || '—'} | ${verdict}${judgeNote}`,
    Boolean(submission.judgeError)
);
    } catch (error) {
        showMessage(error.message, true);
    } finally {
        button.disabled = false;
        button.textContent = 'Submit Solution';
    }
});

loadProblem();
