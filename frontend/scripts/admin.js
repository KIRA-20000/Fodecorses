import { api, getStoredUser } from './api.js';

const form = document.querySelector('#problem-form');
if (form) {
    const params = new URLSearchParams(window.location.search);
    const problemId = params.get('id');
    const title = document.querySelector('#form-title');
    const submitButton = form.querySelector('button[type="submit"]');
    const tagsSelect = document.querySelector('#tags');
    const message = document.querySelector('#admin-message');

    function showMessage(text, isError = false) {
        message.textContent = text;
        message.classList.toggle('error-message', isError);
        message.hidden = !text;
    }

    async function loadTags() {
        const tags = await api.get('/tags');
        tagsSelect.replaceChildren();
        tags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag._id;
            option.textContent = tag.name;
            tagsSelect.append(option);
        });
    }

    async function loadProblemForEdit() {
        const problem = await api.get(`/problems/${encodeURIComponent(problemId)}`);
        form.elements.title.value = problem.title || '';
        form.elements.judgeProblemKey.value = problem.judgeProblemKey || '';
        form.elements.description.value = problem.description || '';
        form.elements.inputFormat.value = problem.inputFormat || '';
        form.elements.outputFormat.value = problem.outputFormat || '';
        form.elements.constraints.value = problem.constraints || '';
        form.elements.difficulty.value = problem.difficulty || 'Easy';
        form.elements.timeLimit.value = problem.timeLimit || 2000;
        form.elements.memoryLimit.value = problem.memoryLimit || 256;
        const currentTags = new Set((problem.tags || []).map(tag => String(tag._id || tag)));
        [...tagsSelect.options].forEach(option => { option.selected = currentTags.has(option.value); });
        title.textContent = 'Edit Problem';
        submitButton.textContent = 'Update Problem';
    }

    async function initializeForm() {
        const user = getStoredUser();
        if (!user || user.role !== 'admin') {
            showMessage('Admin access is required to manage problems.', true);
            form.querySelectorAll('input, textarea, select, button').forEach(control => control.disabled = true);
            return;
        }
        try {
            await loadTags();
            if (problemId) await loadProblemForEdit();
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const body = {
            title: form.elements.title.value.trim(),
            judgeProblemKey: form.elements.judgeProblemKey.value.trim(),
            description: form.elements.description.value.trim(),
            inputFormat: form.elements.inputFormat.value.trim(),
            outputFormat: form.elements.outputFormat.value.trim(),
            constraints: form.elements.constraints.value.trim(),
            difficulty: form.elements.difficulty.value,
            timeLimit: Number(form.elements.timeLimit.value),
            memoryLimit: Number(form.elements.memoryLimit.value),
            tags: [...tagsSelect.selectedOptions].map(option => option.value)
        };

        submitButton.disabled = true;
        try {
            if (problemId) {
                await api.put(`/problems/${encodeURIComponent(problemId)}`, body, { auth: true });
                showMessage('Problem updated successfully.');
            } else {
                await api.post('/problems', body, { auth: true });
                showMessage('Problem created successfully.');
                form.reset();
            }
        } catch (error) {
            showMessage(error.message, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    initializeForm();
}
