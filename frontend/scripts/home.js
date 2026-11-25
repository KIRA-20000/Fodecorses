import { api, escapeHtml, getStoredUser } from './api.js';

const list = document.querySelector('#problems-list');
const searchInput = document.querySelector('#problem-search');
const difficultySelect = document.querySelector('#difficulty-filter');
const message = document.querySelector('#problems-message');

function showMessage(text, isError = false) {
    if (!message) return;
    message.textContent = text;
    message.classList.toggle('error-message', isError);
    message.hidden = !text;
}

function createProblemCard(problem) {
    const card = document.createElement('article');
    card.className = 'problem-card';

    const info = document.createElement('div');
    info.className = 'problem-info';

    const title = document.createElement('h3');
    title.textContent = problem.title;
    info.append(title);

    const meta = document.createElement('div');
    meta.className = 'problem-meta';

    const difficulty = document.createElement('span');
    difficulty.className = `badge ${String(problem.difficulty || 'Easy').toLowerCase()}`;
    difficulty.innerHTML = '<i class="fa-solid fa-chart-simple"></i> ' + escapeHtml(problem.difficulty || 'Easy');
    meta.append(difficulty);

    const time = document.createElement('span');
    time.className = 'badge time';
    const seconds = Number(problem.timeLimit || 1000) / 1000;
    time.innerHTML = '<i class="fa-regular fa-clock"></i> ' + escapeHtml(`${seconds.toFixed(1)}s`);
    meta.append(time);

    if (Array.isArray(problem.tags)) {
        problem.tags.forEach(tag => {
            const tagBadge = document.createElement('span');
            tagBadge.className = 'badge';
            tagBadge.textContent = typeof tag === 'string' ? tag : tag.name;
            meta.append(tagBadge);
        });
    }

    info.append(meta);

    const actions = document.createElement('div');
    actions.className = 'problem-actions';

    const tryButton = document.createElement('a');
    tryButton.className = 'btn-action try';
    tryButton.href = `view_problem.html?id=${encodeURIComponent(problem._id)}`;
    tryButton.innerHTML = '<i class="fa-solid fa-play"></i> Try';
    actions.append(tryButton);

    if (getStoredUser()?.role === 'admin') {
        const editButton = document.createElement('a');
        editButton.className = 'btn-action edit';
        editButton.href = `add_edit_problem.html?id=${encodeURIComponent(problem._id)}`;
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i> Edit';
        actions.append(editButton);

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'btn-action delete';
        deleteButton.innerHTML = '<i class="fa-regular fa-trash-can"></i> Delete';
        deleteButton.addEventListener('click', async () => {
            if (!window.confirm(`Delete \"${problem.title}\"?`)) return;
            deleteButton.disabled = true;
            try {
                await api.delete(`/problems/${encodeURIComponent(problem._id)}`, { auth: true });
                await loadProblems();
            } catch (error) {
                showMessage(error.message, true);
                deleteButton.disabled = false;
            }
        });
        actions.append(deleteButton);
    }

    card.append(info, actions);
    return card;
}

async function loadProblems() {
    if (!list) return;
    list.replaceChildren();
    showMessage('Loading problems...');

    const params = new URLSearchParams();
    if (searchInput?.value.trim()) params.set('search', searchInput.value.trim());
    if (difficultySelect?.value) params.set('difficulty', difficultySelect.value);

    try {
        const query = params.toString();
        const problems = await api.get(`/problems${query ? `?${query}` : ''}`);
        showMessage('');

        if (!Array.isArray(problems) || problems.length === 0) {
            showMessage('No problems found.');
            return;
        }

        problems.forEach(problem => list.append(createProblemCard(problem)));
    } catch (error) {
        showMessage(error.message, true);
    }
}

document.querySelector('[data-add-problem]')?.addEventListener('click', () => {
    window.location.href = 'add_edit_problem.html';
});

let searchTimer;
searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadProblems, 250);
});
difficultySelect?.addEventListener('change', loadProblems);

loadProblems();
