(function () {
    'use strict';

    const API_BASE = '/api/todos';

    const els = {
        taskList: document.getElementById('taskList'),
        emptyState: document.getElementById('emptyState'),
        loadingState: document.getElementById('loadingState'),
        searchInput: document.getElementById('searchInput'),
        btnClearCompleted: document.getElementById('btnClearCompleted'),
        statTotal: document.getElementById('statTotal'),
        statActive: document.getElementById('statActive'),
        statDone: document.getElementById('statDone'),
        statHigh: document.getElementById('statHigh'),
        progressBar: document.getElementById('progressBar'),
        progressPercent: document.getElementById('progressPercent'),
        taskForm: document.getElementById('taskForm'),
        taskModalTitle: document.getElementById('taskModalTitle'),
        taskId: document.getElementById('taskId'),
        taskTitle: document.getElementById('taskTitle'),
        taskDescription: document.getElementById('taskDescription'),
        taskPriority: document.getElementById('taskPriority'),
        taskDueDate: document.getElementById('taskDueDate'),
        appToast: document.getElementById('appToast'),
        appToastBody: document.getElementById('appToastBody'),
    };

    const taskModalEl = document.getElementById('taskModal');
    const taskModal = new bootstrap.Modal(taskModalEl);
    const toast = new bootstrap.Toast(els.appToast, { delay: 2200 });

    const PRIORITY_LABEL = { 0: 'Low', 1: 'Medium', 2: 'High' };

    let allTasks = [];
    let currentFilter = 'all';
    let searchTerm = '';

    function showToast(message) {
        els.appToastBody.textContent = message;
        toast.show();
    }

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
        if (!response.ok) {
            let msg = 'Something went wrong';
            try {
                const errBody = await response.json();
                msg = errBody.title || JSON.stringify(errBody);
            } catch { /* ignore */ }
            throw new Error(msg);
        }
        if (response.status === 204) return null;
        return response.json();
    }

    async function loadTasks() {
        els.loadingState.classList.remove('d-none');
        els.taskList.innerHTML = '';
        els.emptyState.classList.add('d-none');
        try {
            allTasks = await apiRequest(API_BASE);
        } catch (err) {
            showToast('Failed to load tasks: ' + err.message);
            allTasks = [];
        } finally {
            els.loadingState.classList.add('d-none');
        }
        render();
    }

    function getFilteredTasks() {
        return allTasks.filter(t => {
            if (currentFilter === 'active' && t.isCompleted) return false;
            if (currentFilter === 'completed' && !t.isCompleted) return false;
            if (searchTerm) {
                const haystack = (t.title + ' ' + (t.description || '')).toLowerCase();
                if (!haystack.includes(searchTerm.toLowerCase())) return false;
            }
            return true;
        });
    }

    function formatDate(dateStr) {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function isOverdue(dateStr, isCompleted) {
        if (!dateStr || isCompleted) return false;
        const due = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return due < today;
    }

    function renderStats() {
        const total = allTasks.length;
        const done = allTasks.filter(t => t.isCompleted).length;
        const active = total - done;
        const high = allTasks.filter(t => t.priority === 2 && !t.isCompleted).length;

        els.statTotal.textContent = total;
        els.statActive.textContent = active;
        els.statDone.textContent = done;
        els.statHigh.textContent = high;

        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        els.progressBar.style.width = pct + '%';
        els.progressPercent.textContent = pct + '%';
    }

    function taskCardHtml(task) {
        const due = formatDate(task.dueDate);
        const overdue = isOverdue(task.dueDate, task.isCompleted);
        const desc = task.description
            ? `<div class="task-desc">${escapeHtml(task.description)}</div>`
            : '';

        return `
        <div class="task-card priority-${task.priority} ${task.isCompleted ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-check ${task.isCompleted ? 'checked' : ''}" data-action="toggle" title="Mark as ${task.isCompleted ? 'active' : 'done'}">
                ${task.isCompleted ? '<i class="fa-solid fa-check fa-sm"></i>' : ''}
            </div>
            <div class="task-body">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${desc}
                <div class="task-meta">
                    <span class="badge badge-priority-${task.priority} rounded-pill fw-medium">
                        <i class="fa-solid fa-flag fa-xs me-1"></i>${PRIORITY_LABEL[task.priority]}
                    </span>
                    ${due ? `<span class="badge badge-due ${overdue ? 'overdue' : ''} rounded-pill fw-medium">
                        <i class="fa-regular fa-calendar fa-xs me-1"></i>${due}${overdue ? ' (overdue)' : ''}
                    </span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn btn-light" data-action="edit" title="Edit">
                    <i class="fa-solid fa-pen text-secondary fa-sm"></i>
                </button>
                <button class="btn btn-light" data-action="delete" title="Delete">
                    <i class="fa-solid fa-trash text-danger fa-sm"></i>
                </button>
            </div>
        </div>`;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function render() {
        renderStats();
        const filtered = getFilteredTasks();

        if (filtered.length === 0) {
            els.taskList.innerHTML = '';
            els.emptyState.classList.remove('d-none');
            return;
        }

        els.emptyState.classList.add('d-none');
        els.taskList.innerHTML = filtered.map(taskCardHtml).join('');
    }

    // Event: filter buttons
    document.querySelectorAll('input[name="filter"]').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = e.target.id;
            currentFilter = id === 'filterActive' ? 'active' : id === 'filterCompleted' ? 'completed' : 'all';
            render();
        });
    });

    // Event: search
    let searchDebounce;
    els.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
            searchTerm = e.target.value.trim();
            render();
        }, 150);
    });

    // Event: clear completed
    els.btnClearCompleted.addEventListener('click', async () => {
        if (!allTasks.some(t => t.isCompleted)) {
            showToast('No completed tasks to clear');
            return;
        }
        if (!confirm('Clear all completed tasks?')) return;
        try {
            const result = await apiRequest(`${API_BASE}/completed`, { method: 'DELETE' });
            showToast(`Cleared ${result.deleted} task(s)`);
            await loadTasks();
        } catch (err) {
            showToast('Failed to clear: ' + err.message);
        }
    });

    // Event: task list actions (delegated)
    els.taskList.addEventListener('click', async (e) => {
        const card = e.target.closest('.task-card');
        if (!card) return;
        const id = parseInt(card.dataset.id, 10);
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === 'toggle') {
            await handleToggle(id);
        } else if (action === 'edit') {
            openEditModal(id);
        } else if (action === 'delete') {
            await handleDelete(id);
        }
    });

    async function handleToggle(id) {
        try {
            await apiRequest(`${API_BASE}/${id}/toggle`, { method: 'PATCH' });
            const task = allTasks.find(t => t.id === id);
            if (task) task.isCompleted = !task.isCompleted;
            render();
        } catch (err) {
            showToast('Failed to update task: ' + err.message);
        }
    }

    async function handleDelete(id) {
        if (!confirm('Delete this task?')) return;
        try {
            await apiRequest(`${API_BASE}/${id}`, { method: 'DELETE' });
            allTasks = allTasks.filter(t => t.id !== id);
            render();
            showToast('Task deleted');
        } catch (err) {
            showToast('Failed to delete: ' + err.message);
        }
    }

    function openEditModal(id) {
        const task = allTasks.find(t => t.id === id);
        if (!task) return;

        els.taskModalTitle.innerHTML = '<i class="fa-solid fa-pen me-2"></i>Edit Task';
        els.taskId.value = task.id;
        els.taskTitle.value = task.title;
        els.taskDescription.value = task.description || '';
        els.taskPriority.value = task.priority;
        els.taskDueDate.value = task.dueDate ? task.dueDate.substring(0, 10) : '';
        els.taskForm.classList.remove('was-validated');
        taskModal.show();
    }

    function resetForm() {
        els.taskModalTitle.innerHTML = '<i class="fa-solid fa-plus me-2"></i>New Task';
        els.taskId.value = '0';
        els.taskForm.reset();
        els.taskPriority.value = '1';
        els.taskForm.classList.remove('was-validated');
    }

    // Reset form each time modal opens fresh (new task buttons)
    document.querySelectorAll('#btnNewTaskDesktop, .fab').forEach(btn => {
        btn.addEventListener('click', resetForm);
    });

    // Event: form submit (create or update)
    els.taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!els.taskTitle.value.trim()) {
            els.taskForm.classList.add('was-validated');
            return;
        }

        const id = parseInt(els.taskId.value, 10);
        const payload = {
            title: els.taskTitle.value.trim(),
            description: els.taskDescription.value.trim() || null,
            priority: parseInt(els.taskPriority.value, 10),
            dueDate: els.taskDueDate.value || null,
        };

        try {
            if (id === 0) {
                await apiRequest(API_BASE, { method: 'POST', body: JSON.stringify(payload) });
                showToast('Task created');
            } else {
                const existing = allTasks.find(t => t.id === id);
                payload.id = id;
                payload.isCompleted = existing ? existing.isCompleted : false;
                await apiRequest(`${API_BASE}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
                showToast('Task updated');
            }
            taskModal.hide();
            await loadTasks();
        } catch (err) {
            showToast('Save failed: ' + err.message);
        }
    });

    // Init
    document.addEventListener('DOMContentLoaded', loadTasks);
    if (document.readyState !== 'loading') loadTasks();
})();
