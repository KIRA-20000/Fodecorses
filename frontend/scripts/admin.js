import { api, getStoredUser } from './api.js';

const form = document.querySelector('#problem-form');

if (form) {
    const params = new URLSearchParams(window.location.search);
    let problemId = params.get('id');
    const title = document.querySelector('#form-title');
    const submitButton = form.querySelector('button[type="submit"]');
    const tagsSelect = document.querySelector('#tags');
    const newTagInput = document.querySelector('#new-tag-name');
    const createTagButton = document.querySelector('#create-tag-button');
    const tagMessage = document.querySelector('#tag-message');
    const samplesList = document.querySelector('#sample-editor-list');
    const addSampleButton = document.querySelector('#add-sample-button');
    const message = document.querySelector('#admin-message');

    // Keep the IDs of sample cases that existed when the edit form was loaded.
    const originalSampleIds = new Set();

    function showMessage(text, isError = false) {
        if (!message) return;
        message.textContent = text;
        message.classList.toggle('error-message', isError);
        message.hidden = !text;
    }

    function showTagMessage(text, isError = false) {
        if (!tagMessage) return;
        tagMessage.textContent = text;
        tagMessage.classList.toggle('error-message', isError);
    }

    async function loadTags(selectedIds = []) {
        const tags = await api.get('/tags');
        const selected = new Set(selectedIds.map(String));

        tagsSelect.replaceChildren();
        tags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag._id;
            option.textContent = tag.name;
            option.selected = selected.has(String(tag._id));
            tagsSelect.append(option);
        });
    }

    async function createTag() {
        const name = newTagInput.value.trim();
        if (!name) {
            showTagMessage('Enter a tag name first.', true);
            newTagInput.focus();
            return;
        }

        createTagButton.disabled = true;
        try {
            const tag = await api.post('/tags', { name }, { auth: true });
            const existing = [...tagsSelect.options].find(
                option => option.value === String(tag._id)
            );

            if (!existing) {
                const option = document.createElement('option');
                option.value = tag._id;
                option.textContent = tag.name;
                tagsSelect.append(option);
                option.selected = true;
            } else {
                existing.selected = true;
            }

            newTagInput.value = '';
            showTagMessage(`Tag "${tag.name}" added and selected.`);
        } catch (error) {
            showTagMessage(error.message, true);
        } finally {
            createTagButton.disabled = false;
        }
    }

    function addSampleRow(sample = {}) {
        const card = document.createElement('div');
        card.className = 'sample-editor-card';
        if (sample._id) card.dataset.testcaseId = sample._id;

        const heading = document.createElement('div');
        heading.className = 'sample-editor-card-heading';

        const label = document.createElement('strong');
        label.className = 'sample-editor-title';
        label.textContent = `Sample ${samplesList.children.length + 1}`;

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'remove-sample-button';
        removeButton.textContent = 'Remove';
        removeButton.addEventListener('click', () => {
            card.remove();
            renumberSampleRows();
        });

        heading.append(label, removeButton);

        const fields = document.createElement('div');
        fields.className = 'grid-2 sample-editor-fields';

        const inputGroup = document.createElement('div');
        inputGroup.className = 'form_group';
        const inputLabel = document.createElement('label');
        inputLabel.textContent = 'Sample Input';
        const input = document.createElement('textarea');
        input.className = 'sample-input';
        input.rows = 5;
        input.placeholder = 'Example:\n5\n1 2 3 4 5';
        input.value = sample.input || '';
        const uniqueKey = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        inputLabel.htmlFor = `sample-input-${uniqueKey}`;
        input.id = inputLabel.htmlFor;
        inputGroup.append(inputLabel, input);

        const outputGroup = document.createElement('div');
        outputGroup.className = 'form_group';
        const outputLabel = document.createElement('label');
        outputLabel.textContent = 'Sample Output';
        const output = document.createElement('textarea');
        output.className = 'sample-output';
        output.rows = 5;
        output.placeholder = 'Example:\n15';
        output.value = sample.expectedOutput || '';
        outputLabel.htmlFor = `sample-output-${uniqueKey}`;
        output.id = outputLabel.htmlFor;
        outputGroup.append(outputLabel, output);

        fields.append(inputGroup, outputGroup);
        card.append(heading, fields);
        samplesList.append(card);
        renumberSampleRows();
    }

    function renumberSampleRows() {
        [...samplesList.querySelectorAll('.sample-editor-card')].forEach((card, index) => {
            const label = card.querySelector('.sample-editor-title');
            if (label) label.textContent = `Sample ${index + 1}`;
        });
    }

    function readSampleRows() {
        const rows = [...samplesList.querySelectorAll('.sample-editor-card')];
        const samples = [];

        rows.forEach((row, index) => {
            const input = row.querySelector('.sample-input').value;
            const expectedOutput = row.querySelector('.sample-output').value;
            const inputIsEmpty = !input.trim();
            const outputIsEmpty = !expectedOutput.trim();

            // Ignore a completely empty sample row.
            if (inputIsEmpty && outputIsEmpty) return;

            if (inputIsEmpty || outputIsEmpty) {
                throw new Error(`Complete both input and output for Sample ${index + 1}.`);
            }

            samples.push({
                _id: row.dataset.testcaseId || null,
                row,
                input,
                expectedOutput
            });
        });

        return samples;
    }

    async function saveSampleRows(savedProblemId, samples) {
        const currentIds = new Set();

        // Update existing sample cases or create new ones.
        for (const sample of samples) {
            const data = {
                input: sample.input,
                expectedOutput: sample.expectedOutput,
                isSample: true
            };

            if (sample._id) {
                await api.put(`/testcases/${encodeURIComponent(sample._id)}`, data, { auth: true });
                currentIds.add(sample._id);
            } else {
                const created = await api.post(
                    `/testcases/problem/${encodeURIComponent(savedProblemId)}`,
                    data,
                    { auth: true }
                );
                if (created?._id) {
                    sample._id = String(created._id);
                    sample.row.dataset.testcaseId = sample._id;
                    currentIds.add(sample._id);
                }
            }
        }

        // Remove sample cases deleted from the form. Private test cases are untouched.
        const removedIds = [...originalSampleIds].filter(id => !currentIds.has(id));
        for (const id of removedIds) {
            await api.delete(`/testcases/${encodeURIComponent(id)}`, { auth: true });
        }

        originalSampleIds.clear();
        currentIds.forEach(id => originalSampleIds.add(id));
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

        await loadTags((problem.tags || []).map(tag => tag._id || tag));

        const testCases = await api.get(
            `/testcases/problem/${encodeURIComponent(problemId)}`,
            { auth: true }
        );
        const sampleCases = testCases.filter(testCase => testCase.isSample);

        samplesList.replaceChildren();
        originalSampleIds.clear();
        sampleCases.forEach(sample => {
            originalSampleIds.add(String(sample._id));
            addSampleRow(sample);
        });
        if (!sampleCases.length) addSampleRow();

        title.textContent = 'Edit Problem';
        submitButton.textContent = 'Update Problem';
    }

    async function initializeForm() {
        const user = getStoredUser();
        if (!user || user.role !== 'admin') {
            showMessage('Admin access is required to manage problems.', true);
            form.querySelectorAll('input, textarea, select, button').forEach(control => {
                control.disabled = true;
            });
            return;
        }

        try {
            await loadTags();
            if (problemId) {
                await loadProblemForEdit();
            } else {
                addSampleRow();
            }
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    createTagButton?.addEventListener('click', createTag);
    newTagInput?.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            createTag();
        }
    });

    addSampleButton?.addEventListener('click', () => addSampleRow());

    form.addEventListener('submit', async event => {
        event.preventDefault();

        let samples;
        try {
            samples = readSampleRows();
        } catch (error) {
            showMessage(error.message, true);
            return;
        }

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
        showMessage(problemId ? 'Updating problem...' : 'Creating problem...');

        try {
            let savedProblem;

            if (problemId) {
                savedProblem = await api.put(
                    `/problems/${encodeURIComponent(problemId)}`,
                    body,
                    { auth: true }
                );
            } else {
                savedProblem = await api.post('/problems', body, { auth: true });
            }

            const savedProblemId = savedProblem._id || problemId;
            if (!savedProblemId) {
                throw new Error('Problem was saved, but the server did not return its ID.');
            }

            // After creating the problem, keep this page in edit mode so a sample-save
            // retry cannot accidentally create a duplicate problem.
            if (!problemId) {
                problemId = savedProblemId;
                window.history.replaceState(
                    {},
                    '',
                    `${window.location.pathname}?id=${encodeURIComponent(problemId)}`
                );
                title.textContent = 'Edit Problem';
                submitButton.textContent = 'Update Problem';
            }

            try {
                await saveSampleRows(savedProblemId, samples);
            } catch (sampleError) {
                showMessage(
                    `Problem was saved, but sample test cases could not be fully saved: ${sampleError.message}`,
                    true
                );
                return;
            }

            showMessage(problemId
                ? 'Problem and sample test cases updated successfully.'
                : 'Problem and sample test cases created successfully.'
            );

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    initializeForm();
}
