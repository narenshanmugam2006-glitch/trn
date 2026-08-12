/**
 * Main Application Orchestrator
 * Connects UI views, drag & drop, email validator demo modal, task modals, theme toggles, user profile UI, and task renderers.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const viewNavItems = document.querySelectorAll('[data-view]');
  const viewContents = document.querySelectorAll('.view-content');
  const chipFilters = document.querySelectorAll('.chip-filter');
  const viewBtns = document.querySelectorAll('.view-btn');
  
  // Theme & Controls
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('sidebar');
  const wsToggleBtn = document.getElementById('ws-toggle-btn');
  const globalSearchInput = document.getElementById('global-search');

  // Modals
  const taskModal = document.getElementById('task-modal');
  const openCreateTaskBtn = document.getElementById('open-create-task-btn');
  const fabAddTaskBtn = document.getElementById('fab-add-task');
  const closeTaskModalBtn = document.getElementById('close-task-modal');
  const cancelTaskBtn = document.getElementById('cancel-task-btn');

  const validatorModal = document.getElementById('validator-modal');
  const openValidatorBtn = document.getElementById('open-validator-btn');
  const closeValidatorModalBtn = document.getElementById('close-validator-modal');

  // Logout Buttons
  const headerLogoutBtn = document.getElementById('header-logout-btn');
  const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
  const mobileLogoutBtn = document.getElementById('mobile-logout-btn');

  // Standalone Email Validator Input
  const standaloneEmailInput = document.getElementById('standalone-email-input');

  // Temp State
  let currentCategoryFilter = 'all';
  let searchQuery = '';
  let activeView = 'kanban';
  let tempSubtasks = [];

  // Expose global open task modal function for inline HTML buttons
  window.openNewTaskModal = (defaultStatus = 'todo') => {
    openTaskModal(null, defaultStatus);
  };

  // Expose global Save Task handler for reliable form submission
  window.handleSaveTaskSubmit = (e) => {
    if (e) e.preventDefault();

    const id = document.getElementById('task-id').value;
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;
    const category = document.getElementById('task-category').value;
    const priority = document.getElementById('task-priority').value;
    const status = document.getElementById('task-status').value;
    const dueDate = document.getElementById('task-date').value;

    if (!title || !title.trim()) {
      showToast('Please enter a task title', 'warning');
      return;
    }

    if (id) {
      window.taskManager.updateTask(id, { title, description, category, priority, status, dueDate, subtasks: tempSubtasks });
      showToast('Task updated successfully', 'success');
    } else {
      window.taskManager.addTask({ title, description, category, priority, status, dueDate, subtasks: tempSubtasks });
      showToast(`New Task "${title.trim()}" created successfully!`, 'success');
    }

    // Reset filters so newly created task is guaranteed to be visible!
    currentCategoryFilter = 'all';
    searchQuery = '';
    chipFilters.forEach(c => {
      if (c.getAttribute('data-category') === 'all') c.classList.add('active');
      else c.classList.remove('active');
    });
    if (globalSearchInput) globalSearchInput.value = '';

    taskModal.classList.remove('active');
    renderAllViews();
  };

  // Initialize Application
  initApp();

  function initApp() {
    loadThemePreference();
    setupEventListeners();
    setupAuthListeners();
    setupWebSocketListeners();
    renderAllViews();
  }

  /* ==========================================
     THEME MANAGEMENT
     ========================================== */
  function loadThemePreference() {
    const savedTheme = localStorage.getItem('taskmanager_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  }

  function updateThemeIcon(theme) {
    if (themeToggleBtn) {
      themeToggleBtn.innerHTML = theme === 'dark' 
        ? '<i class="fa-solid fa-moon"></i>' 
        : '<i class="fa-solid fa-sun" style="color: #f59e0b;"></i>';
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('taskmanager_theme', next);
    updateThemeIcon(next);
    showToast(`Switched to ${next.toUpperCase()} theme`, 'info');
  }

  /* ==========================================
     NAVIGATION & VIEW SWITCHING
     ========================================== */
  function switchView(viewName) {
    activeView = viewName;

    // Update Nav Items
    document.querySelectorAll('.nav-item, .mobile-nav-item, .view-btn').forEach(el => {
      if (el.getAttribute('data-view') === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Update Header Title
    const titleMap = {
      kanban: 'Kanban Board',
      list: 'Task List View',
      analytics: 'Analytics & Metrics'
    };
    document.getElementById('page-title').textContent = titleMap[viewName] || 'Task Manager';

    // Show View Content
    viewContents.forEach(content => {
      if (content.id === `view-${viewName}`) {
        content.classList.add('active');
      } else {
        content.classList.remove('active');
      }
    });

    if (sidebar) sidebar.classList.remove('open');
    renderAllViews();
  }

  /* ==========================================
     RENDER FUNCTIONS
     ========================================== */
  function renderAllViews() {
    const tasks = window.taskManager.getTasks(currentCategoryFilter, searchQuery);

    // 1. Render Kanban Columns
    renderKanbanBoard(tasks);

    // 2. Render List View
    renderListView(tasks);

    // 3. Render Analytics & Sidebar Stats
    renderAnalyticsView();
  }

  function renderKanbanBoard(tasks) {
    const statuses = ['todo', 'inprogress', 'review', 'completed'];

    statuses.forEach(status => {
      const container = document.getElementById(`list-${status}`);
      const countEl = document.getElementById(`count-${status}`);
      if (!container) return;

      const filtered = tasks.filter(t => t.status === status);
      countEl.textContent = filtered.length;
      container.innerHTML = '';

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; color: var(--text-muted); padding: 2.5rem 1rem; border: 2px dashed var(--border-color); border-radius: var(--radius-md); background: var(--bg-primary);">
            <i class="fa-solid fa-folder-plus" style="font-size: 2rem; margin-bottom: 0.75rem; display: block; color: var(--primary); opacity: 0.6;"></i>
            <span style="font-size: 0.85rem; font-weight: 600; display: block; margin-bottom: 0.85rem;">No tasks in this column</span>
            <button type="button" class="btn-primary" onclick="window.openNewTaskModal('${status}')" style="font-size: 0.78rem; padding: 0.45rem 0.85rem; margin: 0 auto;">
              <i class="fa-solid fa-plus"></i> Add Task
            </button>
          </div>`;
        return;
      }

      filtered.forEach(task => {
        const card = createKanbanTaskCard(task);
        container.appendChild(card);
      });
    });
  }

  function createKanbanTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.setAttribute('draggable', 'true');
    card.setAttribute('data-id', task.id);

    const completedSubtasks = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;
    const totalSubtasks = task.subtasks ? task.subtasks.length : 0;
    const subtaskPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const isOverdue = task.dueDate && task.dueDate < todayStr && task.status !== 'completed';

    card.innerHTML = `
      <span class="task-tag tag-${task.category}">${task.category}</span>
      <div class="task-card-title">${escapeHtml(task.title)}</div>
      ${task.description ? `<div class="task-card-desc">${escapeHtml(task.description)}</div>` : ''}

      ${totalSubtasks > 0 ? `
        <div class="subtasks-progress">
          <div class="subtask-info">
            <span>Subtasks</span>
            <span>${completedSubtasks}/${totalSubtasks} (${subtaskPercent}%)</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${subtaskPercent}%;"></div>
          </div>
        </div>
      ` : ''}

      <div class="task-card-footer">
        <div class="task-due-date ${isOverdue ? 'overdue' : ''}">
          <i class="fa-regular fa-calendar"></i>
          <span>${task.dueDate || 'No due date'}</span>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="priority-flag priority-${task.priority}">
            <i class="fa-solid fa-flag"></i> ${task.priority}
          </span>
          <button class="action-icon edit-task-btn" data-id="${task.id}" title="Edit Task">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
        </div>
      </div>
    `;

    // Drag and Drop Events
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', task.id);
      card.style.opacity = '0.5';
    });

    card.addEventListener('dragend', () => {
      card.style.opacity = '1';
    });

    // Card Edit Click
    card.querySelector('.edit-task-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openTaskModal(task);
    });

    return card;
  }

  function renderListView(tasks) {
    const container = document.getElementById('list-view-container');
    if (!container) return;

    container.innerHTML = '';
    if (tasks.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 4rem 1.5rem; background: var(--glass-bg); border: 2px dashed var(--border-color); border-radius: var(--radius-lg);">
          <i class="fa-solid fa-clipboard-list" style="font-size: 3rem; margin-bottom: 1rem; display: block; color: var(--primary); opacity: 0.6;"></i>
          <h3 style="font-size: 1.2rem; color: var(--text-primary); margin-bottom: 0.35rem;">Your Task List is Currently Empty</h3>
          <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 1.5rem;">Click below to add your first task to the board.</p>
          <button class="btn-primary" onclick="window.openNewTaskModal('todo')" style="margin: 0 auto; padding: 0.7rem 1.5rem;">
            <i class="fa-solid fa-plus"></i> Create New Task
          </button>
        </div>`;
      return;
    }

    tasks.forEach(task => {
      const item = document.createElement('div');
      item.className = 'list-task-item';
      const isCompleted = task.status === 'completed';

      item.innerHTML = `
        <div class="list-left">
          <div class="custom-checkbox ${isCompleted ? 'checked' : ''}" data-id="${task.id}">
            ${isCompleted ? '<i class="fa-solid fa-check"></i>' : ''}
          </div>
          <div class="list-details">
            <span class="list-title ${isCompleted ? 'completed' : ''}">${escapeHtml(task.title)}</span>
            <div class="list-meta">
              <span class="task-tag tag-${task.category}">${task.category}</span>
              <span><i class="fa-regular fa-calendar"></i> ${task.dueDate}</span>
              <span class="priority-flag priority-${task.priority}"><i class="fa-solid fa-flag"></i> ${task.priority}</span>
            </div>
          </div>
        </div>

        <div class="list-right">
          <button class="action-icon edit-task-btn" data-id="${task.id}" title="Edit Task">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="action-icon delete delete-task-btn" data-id="${task.id}" title="Delete Task">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;

      // Checkbox click to toggle completion
      item.querySelector('.custom-checkbox').addEventListener('click', () => {
        const nextStatus = isCompleted ? 'todo' : 'completed';
        window.taskManager.updateTask(task.id, { status: nextStatus });
        renderAllViews();
        showToast(`Task marked as ${nextStatus.toUpperCase()}`, 'success');
      });

      // Edit Click
      item.querySelector('.edit-task-btn').addEventListener('click', () => {
        openTaskModal(task);
      });

      // Delete Click
      item.querySelector('.delete-task-btn').addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
          window.taskManager.deleteTask(task.id);
          renderAllViews();
          showToast('Task deleted successfully', 'warning');
        }
      });

      container.appendChild(item);
    });
  }

  function renderAnalyticsView() {
    const analytics = window.taskManager.getAnalytics();

    document.getElementById('stat-total').textContent = analytics.total;
    document.getElementById('stat-completed').textContent = analytics.completed;
    document.getElementById('stat-in-progress').textContent = analytics.inProgress;
    document.getElementById('stat-overdue').textContent = analytics.overdue;

    // Update Sidebar Progress Bar
    document.getElementById('sidebar-progress-text').textContent = `${analytics.completionRate}%`;
    document.getElementById('sidebar-progress-bar').style.width = `${analytics.completionRate}%`;
  }

  /* ==========================================
     DRAG AND DROP SETUP FOR KANBAN COLUMNS
     ========================================== */
  document.querySelectorAll('.kanban-column').forEach(column => {
    column.addEventListener('dragover', (e) => {
      e.preventDefault();
      column.style.background = 'rgba(99, 102, 241, 0.1)';
    });

    column.addEventListener('dragleave', () => {
      column.style.background = 'var(--glass-bg)';
    });

    column.addEventListener('drop', (e) => {
      e.preventDefault();
      column.style.background = 'var(--glass-bg)';
      const taskId = e.dataTransfer.getData('text/plain');
      const newStatus = column.getAttribute('data-status');

      if (taskId && newStatus) {
        window.taskManager.updateTask(taskId, { status: newStatus });
        renderAllViews();
        showToast(`Task status updated to ${newStatus.toUpperCase()}`, 'success');
      }
    });
  });

  /* ==========================================
     STANDALONE EMAIL VALIDATOR DEMO TOOL
     ========================================== */
  if (standaloneEmailInput) {
    standaloneEmailInput.addEventListener('input', () => {
      const email = standaloneEmailInput.value;
      const titleEl = document.getElementById('v-status-title');
      const descEl = document.getElementById('v-status-desc');

      if (!email.trim()) {
        titleEl.textContent = 'Awaiting Email Input...';
        titleEl.style.color = 'var(--text-primary)';
        descEl.textContent = 'Type an email address above to trigger instant authentication tests.';
        return;
      }

      const res = window.emailValidator.validate(email);

      if (res.isValid) {
        titleEl.innerHTML = `<i class="fa-solid fa-shield-check" style="color: var(--success);"></i> VALID EMAIL IDENTIFIED`;
        titleEl.style.color = 'var(--success)';
        descEl.innerHTML = `
          <strong>RFC 5322 Syntax:</strong> Passed <br>
          <strong>Domain Check:</strong> Domain syntax valid <br>
          <strong>Disposable Status:</strong> Clean (Not temporary) <br>
          ${res.suggestion ? `<strong>Typo Warning:</strong> Did you mean <em>${res.suggestion}</em>?` : '<strong>Typo Status:</strong> No common typos detected'}
        `;
      } else {
        titleEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: var(--danger);"></i> INVALID EMAIL DETECTED`;
        titleEl.style.color = 'var(--danger)';
        descEl.innerHTML = `
          <strong>Error Reason:</strong> ${res.error} <br>
          <strong>Disposable Domain:</strong> ${res.isDisposable ? 'YES (Blocked)' : 'No'}
        `;
      }
    });
  }

  /* ==========================================
     AUTH LISTENERS & USER STATE BINDING
     ========================================== */
  function setupAuthListeners() {
    // Sync UI with current user on load
    const user = window.authManager.currentUser;
    if (user) {
      updateUserProfileUI(user);
    }

    // Listen for auth updates
    window.authManager.onAuthStateChanged((u) => {
      if (u) updateUserProfileUI(u);
    });
  }

  function updateUserProfileUI(user) {
    const usernameEl = document.getElementById('sidebar-username');
    const emailEl = document.getElementById('sidebar-email');
    const avatarEl = document.getElementById('sidebar-avatar');

    if (usernameEl) usernameEl.textContent = user.name || 'Logged In User';
    if (emailEl) emailEl.textContent = user.email || 'user@example.com';
    if (avatarEl) avatarEl.textContent = user.avatarInitials || (user.name ? user.name[0].toUpperCase() : 'U');
  }

  /* ==========================================
     WEBSOCKET LIVE FEED LISTENERS
     ========================================== */
  function setupWebSocketListeners() {
    window.websocketSim.subscribe((logs) => {
      const list = document.getElementById('activity-list');
      if (!list) return;

      list.innerHTML = logs.map(log => `
        <div class="activity-item">
          <div class="activity-icon"><i class="fa-solid ${log.icon}"></i></div>
          <div>
            <div class="activity-text">${log.text}</div>
            <div class="activity-time">${log.time}</div>
          </div>
        </div>
      `).join('');
    });
  }

  /* ==========================================
     EVENT LISTENERS & MODALS
     ========================================== */
  function setupEventListeners() {
    // Theme Toggle
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

    // Mobile Sidebar Drawer
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });
    }

    // Logout Handlers
    const handleLogout = () => {
      if (confirm('Are you sure you want to log out?')) {
        window.authManager.logout();
      }
    };

    if (headerLogoutBtn) headerLogoutBtn.addEventListener('click', handleLogout);
    if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', handleLogout);
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout);

    // Live Sync Toggle
    if (wsToggleBtn) {
      wsToggleBtn.addEventListener('click', () => {
        const isOnline = window.websocketSim.toggleConnection();
        wsToggleBtn.innerHTML = isOnline 
          ? '<i class="fa-solid fa-wifi" style="color: var(--success);"></i>'
          : '<i class="fa-solid fa-wifi" style="color: var(--text-muted);"></i>';
        showToast(isOnline ? 'Live Synchronization Enabled' : 'Live Synchronization Paused', 'info');
      });
    }

    // Navigation Click Handlers
    viewNavItems.forEach(item => {
      item.addEventListener('click', () => {
        const view = item.getAttribute('data-view');
        if (view) switchView(view);
      });
    });

    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view');
        if (view) switchView(view);
      });
    });

    // Chip Category Filters
    chipFilters.forEach(chip => {
      chip.addEventListener('click', () => {
        chipFilters.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentCategoryFilter = chip.getAttribute('data-category');
        renderAllViews();
      });
    });

    // Global Search Input
    if (globalSearchInput) {
      globalSearchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderAllViews();
      });
    }

    // Task Modals Open/Close
    if (openCreateTaskBtn) openCreateTaskBtn.addEventListener('click', () => openTaskModal());
    if (fabAddTaskBtn) fabAddTaskBtn.addEventListener('click', () => openTaskModal());
    if (closeTaskModalBtn) closeTaskModalBtn.addEventListener('click', () => taskModal.classList.remove('active'));
    if (cancelTaskBtn) cancelTaskBtn.addEventListener('click', () => taskModal.classList.remove('active'));

    // Standalone Validator Modal
    if (openValidatorBtn) openValidatorBtn.addEventListener('click', () => validatorModal.classList.add('active'));
    if (closeValidatorModalBtn) closeValidatorModalBtn.addEventListener('click', () => validatorModal.classList.remove('active'));

    // Subtask Addition in Form
    document.getElementById('add-subtask-btn').addEventListener('click', addSubtaskToTempList);

    // Save Task Form Submit Listener
    const taskForm = document.getElementById('task-form');
    if (taskForm) {
      taskForm.addEventListener('submit', window.handleSaveTaskSubmit);
    }
  }

  function openTaskModal(task = null, defaultStatus = 'todo') {
    document.getElementById('task-form').reset();
    tempSubtasks = [];

    if (task) {
      document.getElementById('task-modal-title').textContent = 'Edit Task';
      document.getElementById('task-id').value = task.id;
      document.getElementById('task-title').value = task.title;
      document.getElementById('task-desc').value = task.description || '';
      document.getElementById('task-category').value = task.category;
      document.getElementById('task-priority').value = task.priority;
      document.getElementById('task-status').value = task.status;
      document.getElementById('task-date').value = task.dueDate || '';
      tempSubtasks = task.subtasks ? [...task.subtasks] : [];
    } else {
      document.getElementById('task-modal-title').textContent = 'Create New Task';
      document.getElementById('task-id').value = '';
      document.getElementById('task-status').value = defaultStatus;
      document.getElementById('task-date').value = new Date().toISOString().split('T')[0];
    }

    renderSubtasksList();
    taskModal.classList.add('active');
  }

  function addSubtaskToTempList() {
    const input = document.getElementById('new-subtask-input');
    const val = input.value.trim();
    if (!val) return;

    tempSubtasks.push({
      id: 'st_' + Date.now(),
      title: val,
      completed: false
    });

    input.value = '';
    renderSubtasksList();
  }

  function renderSubtasksList() {
    const container = document.getElementById('subtasks-container');
    if (!container) return;

    container.innerHTML = tempSubtasks.map(st => `
      <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-primary); padding: 0.4rem 0.75rem; border-radius: var(--radius-sm); font-size: 0.82rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <input type="checkbox" ${st.completed ? 'checked' : ''} onchange="window.toggleTempSubtask('${st.id}')">
          <span style="${st.completed ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${escapeHtml(st.title)}</span>
        </div>
        <button type="button" onclick="window.removeTempSubtask('${st.id}')" style="background: none; border: none; color: var(--danger); cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>
      </div>
    `).join('');
  }

  window.toggleTempSubtask = (id) => {
    const sub = tempSubtasks.find(s => s.id === id);
    if (sub) sub.completed = !sub.completed;
    renderSubtasksList();
  };

  window.removeTempSubtask = (id) => {
    tempSubtasks = tempSubtasks.filter(s => s.id !== id);
    renderSubtasksList();
  };

  /* ==========================================
     TOAST NOTIFICATION SYSTEM
     ========================================== */
  function showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-xmark';
    if (type === 'warning') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }
});
