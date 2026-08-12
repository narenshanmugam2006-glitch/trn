/**
 * Task Management Engine
 * Handles Task Data Structure, CRUD Operations, Kanban & List View Data Binding, Filters, and Subtasks.
 * Starts with an empty task array by default so users can add their own tasks post-login.
 */

class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
  }

  /**
   * Load tasks from LocalStorage
   */
  loadTasks() {
    try {
      const saved = localStorage.getItem('taskmanager_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load tasks', e);
      return [];
    }
  }

  /**
   * Save tasks to LocalStorage
   */
  saveTasks() {
    localStorage.setItem('taskmanager_tasks', JSON.stringify(this.tasks));
  }

  /**
   * Get all tasks filtered by category, search query, and status
   */
  getTasks(filterCategory = 'all', searchQuery = '', statusFilter = 'all') {
    return this.tasks.filter(task => {
      // Category Filter
      const matchCategory = filterCategory === 'all' || task.category === filterCategory;
      
      // Status Filter
      const matchStatus = statusFilter === 'all' || task.status === statusFilter;

      // Search Query
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        task.title.toLowerCase().includes(q) || 
        (task.description && task.description.toLowerCase().includes(q)) || 
        task.category.toLowerCase().includes(q);

      return matchCategory && matchStatus && matchSearch;
    });
  }

  /**
   * Get single task by ID
   */
  getTaskById(id) {
    return this.tasks.find(t => t.id === id);
  }

  /**
   * Add a new task
   */
  addTask(taskData) {
    const newTask = {
      id: 'task_' + Date.now(),
      title: taskData.title.trim(),
      description: taskData.description ? taskData.description.trim() : '',
      status: taskData.status || 'todo',
      category: taskData.category || 'work',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString()
    };

    this.tasks.unshift(newTask);
    this.saveTasks();

    if (window.websocketSim) {
      window.websocketSim.broadcastEvent('created', newTask.title);
    }

    return newTask;
  }

  /**
   * Update task
   */
  updateTask(id, updatedData) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    this.tasks[index] = {
      ...this.tasks[index],
      ...updatedData
    };

    this.saveTasks();

    if (window.websocketSim && updatedData.status) {
      window.websocketSim.broadcastEvent('moved', this.tasks[index].title, updatedData.status);
    }

    return this.tasks[index];
  }

  /**
   * Delete task
   */
  deleteTask(id) {
    const task = this.getTaskById(id);
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();

    if (window.websocketSim && task) {
      window.websocketSim.broadcastEvent('deleted', task.title);
    }
  }

  /**
   * Toggle Subtask completion state
   */
  toggleSubtask(taskId, subtaskId) {
    const task = this.getTaskById(taskId);
    if (!task) return;

    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      subtask.completed = !subtask.completed;
      this.saveTasks();
    }
  }

  /**
   * Calculate summary metrics for dashboard
   */
  getAnalytics() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.status === 'completed').length;
    const inProgress = this.tasks.filter(t => t.status === 'inprogress').length;
    const review = this.tasks.filter(t => t.status === 'review').length;
    const todo = this.tasks.filter(t => t.status === 'todo').length;

    const todayStr = new Date().toISOString().split('T')[0];
    const overdue = this.tasks.filter(t => t.status !== 'completed' && t.dueDate < todayStr).length;

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      inProgress,
      review,
      todo,
      overdue,
      completionRate
    };
  }
}

window.taskManager = new TaskManager();

// One-time cleanup: remove any stale/demo tasks that were pre-seeded in earlier sessions
(function clearStaleData() {
  try {
    const seededFlag = localStorage.getItem('taskmanager_cleaned_v4');
    if (!seededFlag) {
      localStorage.removeItem('taskmanager_tasks');
      window.taskManager.tasks = [];
      localStorage.setItem('taskmanager_cleaned_v4', '1');
    }
  } catch(e) {}
})();
