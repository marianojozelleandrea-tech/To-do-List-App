// ========== MOTIVATIONAL QUOTES ==========
const quotes = [
    "Focus on being productive instead of busy. - Tim Ferriss",
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Success is not final, failure is not fatal. - Winston Churchill",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "The future depends on what you do today. - Mahatma Gandhi",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "The only impossible journey is the one you never begin. - Tony Robbins",
    "Your limitation—it's only your imagination.",
    "Push yourself, because no one else is going to do it for you.",
    "Sometimes we're tested not to show our weaknesses, but to discover our strengths.",
    "The key to success is to focus on goals, not obstacles.",
    "Dream bigger. Do bigger.",
    "Great things never come from comfort zones.",
    "Dream it. Wish it. Do it.",
    "Success doesn't just find you. You have to go out and get it.",
    "The harder you work for something, the greater you'll feel when you achieve it.",
    "Dream it. Believe it. Build it.",
    "Do something today that your future self will thank you for.",
    "Little things make big days.",
    "It's going to be hard, but hard does not mean impossible."
];

// ========== TASK MODEL CLASS ==========
class Task {
    constructor(title, category = 'General', options = {}) {
        this.id = options.id || Date.now();
        this.title = title;
        this.category = category;
        this.date = options.date || new Date().toISOString().split('T')[0];
        this.dueDate = options.dueDate || null;
        this.priority = options.priority || 'not-urgent-important';
        this.completed = options.completed || false;
        this.subtasks = options.subtasks || [];
        this.notes = options.notes || '';
        this.files = options.files || [];
        this.description = options.description || '';
        this.createdAt = options.createdAt || new Date().toISOString();
        this.updatedAt = options.updatedAt || new Date().toISOString();
        this.reminderSet = options.reminderSet || false;
    }

    // Validation
    isValid() {
        return this.title && this.title.trim().length > 0;
    }

    // Mark as complete
    markComplete() {
        this.completed = true;
        this.updatedAt = new Date().toISOString();
    }

    // Mark as incomplete
    markIncomplete() {
        this.completed = false;
        this.updatedAt = new Date().toISOString();
    }

    // Add subtask
    addSubtask(subtaskTitle) {
        if (!subtaskTitle.trim()) return false;
        this.subtasks.push({
            id: Date.now(),
            title: subtaskTitle,
            completed: false
        });
        this.updatedAt = new Date().toISOString();
        return true;
    }

    // Toggle subtask completion
    toggleSubtask(subtaskId) {
        const subtask = this.subtasks.find(s => s.id === subtaskId);
        if (subtask) {
            subtask.completed = !subtask.completed;
            this.updatedAt = new Date().toISOString();
            return true;
        }
        return false;
    }

    // Remove subtask
    removeSubtask(subtaskId) {
        this.subtasks = this.subtasks.filter(s => s.id !== subtaskId);
        this.updatedAt = new Date().toISOString();
    }

    // Add file
    addFile(file) {
        if (!file || !file.name) return false;
        this.files.push({
            id: Date.now(),
            name: file.name,
            size: file.size,
            type: file.type,
            data: file.data || null
        });
        this.updatedAt = new Date().toISOString();
        return true;
    }

    // Remove file
    removeFile(fileId) {
        this.files = this.files.filter(f => f.id !== fileId);
        this.updatedAt = new Date().toISOString();
    }

    // Update task
    update(updates) {
        if (updates.title !== undefined) this.title = updates.title;
        if (updates.category !== undefined) this.category = updates.category;
        if (updates.date !== undefined) this.date = updates.date;
        if (updates.dueDate !== undefined) this.dueDate = updates.dueDate;
        if (updates.priority !== undefined) this.priority = updates.priority;
        if (updates.notes !== undefined) this.notes = updates.notes;
        if (updates.description !== undefined) this.description = updates.description;
        if (updates.reminderSet !== undefined) this.reminderSet = updates.reminderSet;
        this.updatedAt = new Date().toISOString();
        return this;
    }

    // Get completion percentage
    getCompletionPercentage() {
        if (this.subtasks.length === 0) return this.completed ? 100 : 0;
        const completedSubtasks = this.subtasks.filter(s => s.completed).length;
        return Math.round((completedSubtasks / this.subtasks.length) * 100);
    }

    // Convert to JSON
    toJSON() {
        return {
            id: this.id,
            title: this.title,
            category: this.category,
            date: this.date,
            dueDate: this.dueDate,
            priority: this.priority,
            completed: this.completed,
            subtasks: this.subtasks,
            notes: this.notes,
            files: this.files,
            description: this.description,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            reminderSet: this.reminderSet
        };
    }
}

// ========== TASK REPOSITORY (CRUD OPERATIONS) ==========
class TaskRepository {
    constructor() {
        this.tasks = [];
    }

    // CREATE
    create(title, category = 'General', options = {}) {
        const task = new Task(title, category, options);
        if (!task.isValid()) {
            throw new Error('Invalid task: title is required');
        }
        this.tasks.push(task);
        return task;
    }

    // READ
    getAll() {
        return [...this.tasks];
    }

    getById(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) {
            throw new Error(`Task with ID ${id} not found`);
        }
        return task;
    }

    getByCategory(category) {
        return this.tasks.filter(t => t.category === category);
    }

    getByDate(date) {
        return this.tasks.filter(t => t.date === date);
    }

    getCompleted() {
        return this.tasks.filter(t => t.completed);
    }

    getIncomplete() {
        return this.tasks.filter(t => !t.completed);
    }

    getByPriority(priority) {
        return this.tasks.filter(t => t.priority === priority);
    }

    getDueSoon(days = 3) {
        const today = new Date();
        return this.tasks.filter(t => {
            if (!t.dueDate || t.completed) return false;
            const dueDate = new Date(t.dueDate);
            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= days && diffDays >= 0;
        });
    }

    getOverdue() {
        const today = new Date().toISOString().split('T')[0];
        return this.tasks.filter(t => {
            return t.dueDate && t.dueDate < today && !t.completed;
        });
    }

    search(query) {
        const lowerQuery = query.toLowerCase();
        return this.tasks.filter(t => 
            t.title.toLowerCase().includes(lowerQuery) ||
            t.notes.toLowerCase().includes(lowerQuery) ||
            t.description.toLowerCase().includes(lowerQuery)
        );
    }

    // UPDATE
    update(id, updates) {
        const task = this.getById(id);
        return task.update(updates);
    }

    toggleComplete(id) {
        const task = this.getById(id);
        if (task.completed) {
            task.markIncomplete();
        } else {
            task.markComplete();
        }
        return task;
    }

    // DELETE
    delete(id) {
        const initialLength = this.tasks.length;
        this.tasks = this.tasks.filter(t => t.id !== id);
        if (this.tasks.length === initialLength) {
            throw new Error(`Task with ID ${id} not found`);
        }
        return true;
    }

    deleteCompleted() {
        const deletedCount = this.tasks.filter(t => t.completed).length;
        this.tasks = this.tasks.filter(t => !t.completed);
        return deletedCount;
    }

    deleteByCategory(category) {
        const deletedCount = this.tasks.filter(t => t.category === category).length;
        this.tasks = this.tasks.filter(t => t.category !== category);
        return deletedCount;
    }

    clear() {
        const count = this.tasks.length;
        this.tasks = [];
        return count;
    }

    // Bulk Operations
    bulkUpdate(ids, updates) {
        return ids.map(id => this.update(id, updates));
    }

    bulkDelete(ids) {
        ids.forEach(id => this.delete(id));
        return ids.length;
    }

    // Statistics
    getStats() {
        return {
            total: this.tasks.length,
            completed: this.tasks.filter(t => t.completed).length,
            incomplete: this.tasks.filter(t => !t.completed).length,
            overdue: this.getOverdue().length,
            dueSoon: this.getDueSoon().length
        };
    }

    // Export
    export() {
        return this.tasks.map(t => t.toJSON());
    }

    // Import
    import(tasksData) {
        this.tasks = tasksData.map(data => new Task(data.title, data.category, data));
        return this.tasks.length;
    }
}

// ========== DATA MANAGEMENT ==========
class ProTaskApp {
    constructor() {
        // Initialize CRUD Repository
        this.taskRepository = new TaskRepository();
        
        this.habits = [];
        this.routines = [];
        this.categories = [];
        this.journalEntries = {};
        this.points = 0;
        this.soundEnabled = true;
        this.soundVolume = 70;
        this.userName = 'User';
        this.settings = {
            theme: 'light',
            primaryColor: '#6366f1',
            accentColor: '#ec4899',
            defaultJournalFont: 'normal',
            journalBgColor: '#ffffff',
            reminderTime: 1,
            notificationsEnabled: true
        };
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderDashboard();
        this.updateTodayDate();
        this.generateCalendar(new Date());
        this.updateAllStats();
    }

    // ===== LOCAL STORAGE =====
    saveData() {
        localStorage.setItem('proTaskData', JSON.stringify({
            tasks: this.taskRepository.export(),
            habits: this.habits,
            routines: this.routines,
            categories: this.categories,
            journalEntries: this.journalEntries,
            points: this.points,
            userName: this.userName,
            settings: this.settings
        }));
    }

    loadData() {
        const data = localStorage.getItem('proTaskData');
        if (data) {
            const parsed = JSON.parse(data);
            if (parsed.tasks) {
                this.taskRepository.import(parsed.tasks);
            }
            this.habits = parsed.habits || [];
            this.routines = parsed.routines || [];
            this.categories = parsed.categories || [];
            this.journalEntries = parsed.journalEntries || {};
            this.points = parsed.points || 0;
            this.userName = parsed.userName || 'User';
            this.settings = parsed.settings || this.settings;
            this.applySettings();
            
            // Recreate views for custom categories
            const customCategories = this.categories.filter(c => 
                !['Study List', 'Shopping List', 'Movie List'].includes(c.name)
            );
            customCategories.forEach(cat => {
                this.createCategoryView(cat);
                this.setupCategoryTaskListeners(cat);
            });
        } else {
            this.initializeDefaultCategories();
        }
    }

    initializeDefaultCategories() {
        this.categories = [
            { id: 'study-list', name: 'Study List', icon: '📚' },
            { id: 'shopping-list', name: 'Shopping List', icon: '🛍️' },
            { id: 'movie-list', name: 'Movie List', icon: '🎬' }
        ];
    }

    // ===== SETTINGS =====
    applySettings() {
        document.documentElement.style.setProperty('--primary-color', this.settings.primaryColor);
        document.documentElement.style.setProperty('--accent-color', this.settings.accentColor);
        
        if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-theme');
        }
        
        document.getElementById('userGreeting').textContent = `Welcome, ${this.userName}! 👋`;
    }

    setupEventListeners() {
        // Tab Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(item.dataset.tab);
                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            });
        });

        // Task Management
        document.getElementById('addTaskBtn')?.addEventListener('click', () => this.addTask());
        document.getElementById('taskInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Habit Management
        document.getElementById('addHabitBtn')?.addEventListener('click', () => this.addHabit());
        document.getElementById('habitInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addHabit();
        });

        // Routine Management
        document.getElementById('addRoutineBtn')?.addEventListener('click', () => this.addRoutine());
        document.getElementById('routineInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addRoutine();
        });

        // Category Tasks
        document.querySelectorAll('.add-category-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = btn.dataset.category;
                const input = document.querySelector(`input[data-category="${category}"]`);
                if (input.value.trim()) {
                    this.addTask(input.value.trim(), category);
                    input.value = '';
                    this.playSound();
                }
            });
        });

        // Settings
        document.getElementById('settingsBtn')?.addEventListener('click', () => this.openSettingsModal());
        document.getElementById('saveSettingsBtn')?.addEventListener('click', () => this.saveSettings());
        document.getElementById('closeSettingsBtn')?.addEventListener('click', () => this.closeModal('settingsModal'));

        // Add Category
        document.getElementById('addCategoryBtn')?.addEventListener('click', () => this.openAddCategoryModal());
        document.getElementById('saveNewCategoryBtn')?.addEventListener('click', () => this.saveNewCategory());
        document.getElementById('closeAddCategoryBtn')?.addEventListener('click', () => this.closeModal('addCategoryModal'));

        // Edit Category
        document.querySelectorAll('.edit-category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                this.openEditCategoryModal(category);
            });
        });

        // Quote
        document.getElementById('newQuoteBtn')?.addEventListener('click', () => this.updateQuote());

        // Quick Actions
        document.getElementById('quickAddTaskBtn')?.addEventListener('click', () => {
            this.switchTab('today');
            document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
            document.querySelector('[data-tab="today"]').classList.add('active');
            document.getElementById('taskInput').focus();
        });
        
        document.getElementById('quickJournalBtn')?.addEventListener('click', () => {
            this.switchTab('journal');
            document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
            document.querySelector('[data-tab="journal"]').classList.add('active');
            document.getElementById('journalDate').focus();
        });
        
        document.getElementById('quickHabitBtn')?.addEventListener('click', () => {
            this.switchTab('habit-tracker');
            document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
            document.querySelector('[data-tab="habit-tracker"]').classList.add('active');
            document.getElementById('habitInput').focus();
        });

        // Journal
        document.getElementById('saveJournalBtn')?.addEventListener('click', () => this.saveJournalEntry());
        document.getElementById('addImageBtn')?.addEventListener('click', () => {
            document.getElementById('imageInput').click();
        });
        document.getElementById('imageInput')?.addEventListener('change', (e) => this.handleImageUpload(e));

        // Pomodoro
        document.getElementById('timerStartBtn')?.addEventListener('click', () => this.startTimer());
        document.getElementById('timerPauseBtn')?.addEventListener('click', () => this.pauseTimer());
        document.getElementById('timerResetBtn')?.addEventListener('click', () => this.resetTimer());

        // Quick Actions
        document.getElementById('quickAddTaskBtn')?.addEventListener('click', () => {
            this.switchTab('today');
            document.querySelector('[data-tab="today"]').classList.add('active');
        });

        // Close modals
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                modal.classList.remove('active');
            });
        });

        // Modal backdrop close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    // ===== TASK MANAGEMENT (CRUD) =====
    
    // CREATE - Add a new task
    addTask(title = null, category = null) {
        const input = document.getElementById('taskInput');
        const taskTitle = title || input.value.trim();
        
        if (!taskTitle) {
            this.showToast('Please enter a task', 'warning');
            return;
        }

        try {
            const task = this.taskRepository.create(
                taskTitle,
                category || 'General',
                {
                    date: new Date().toISOString().split('T')[0]
                }
            );
            
            this.saveData();
            if (input) input.value = '';
            this.playSound();
            this.renderTasks();
            this.updateAllStats();
            this.showToast('Task added successfully!', 'success');
            return task;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error creating task:', error);
        }
    }

    // READ - Get all tasks
    getAllTasks() {
        return this.taskRepository.getAll();
    }

    // READ - Get task by ID
    getTaskById(taskId) {
        try {
            return this.taskRepository.getById(taskId);
        } catch (error) {
            console.error('Error getting task:', error);
            return null;
        }
    }

    // READ - Get tasks by category
    getTasksByCategory(category) {
        return this.taskRepository.getByCategory(category);
    }

    // READ - Get tasks by date
    getTasksByDate(date) {
        return this.taskRepository.getByDate(date);
    }

    // READ - Get tasks by priority
    getTasksByPriority(priority) {
        return this.taskRepository.getByPriority(priority);
    }

    // READ - Get completed tasks
    getCompletedTasks() {
        return this.taskRepository.getCompleted();
    }

    // READ - Get incomplete tasks
    getIncompleteTasks() {
        return this.taskRepository.getIncomplete();
    }

    // READ - Get overdue tasks
    getOverdueTasks() {
        return this.taskRepository.getOverdue();
    }

    // READ - Get due soon tasks
    getDueSoonTasks(days = 3) {
        return this.taskRepository.getDueSoon(days);
    }

    // READ - Search tasks
    searchTasks(query) {
        return this.taskRepository.search(query);
    }

    // UPDATE - Update entire task
    updateTask(taskId, updates) {
        try {
            const task = this.taskRepository.update(taskId, updates);
            this.saveData();
            this.renderTasks();
            this.updateAllStats();
            this.showToast('Task updated successfully!', 'success');
            return task;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error updating task:', error);
        }
    }

    // UPDATE - Toggle task completion
    toggleTaskComplete(taskId) {
        try {
            const task = this.taskRepository.toggleComplete(taskId);
            
            if (task.completed) {
                this.points += 10;
                this.showToast('Great job! +10 points', 'success');
                
                // Check if all tasks completed
                if (this.taskRepository.getIncomplete().length === 0) {
                    this.celebrateAllTasksComplete();
                }
            }
            
            this.saveData();
            this.renderTasks();
            this.playSound();
            this.updatePointsDisplay();
            return task;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error toggling task:', error);
        }
    }

    // UPDATE - Add subtask
    addSubtaskToTask(taskId, subtaskTitle) {
        try {
            const task = this.taskRepository.getById(taskId);
            if (task.addSubtask(subtaskTitle)) {
                this.saveData();
                this.renderTasks();
                this.showToast('Subtask added!', 'success');
                return true;
            }
            return false;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error adding subtask:', error);
        }
    }

    // UPDATE - Toggle subtask
    toggleSubtask(taskId, subtaskId) {
        try {
            const task = this.taskRepository.getById(taskId);
            if (task.toggleSubtask(subtaskId)) {
                this.saveData();
                this.renderTasks();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error toggling subtask:', error);
        }
    }

    // UPDATE - Remove subtask
    removeSubtask(taskId, subtaskId) {
        try {
            const task = this.taskRepository.getById(taskId);
            task.removeSubtask(subtaskId);
            this.saveData();
            this.renderTasks();
            this.showToast('Subtask removed!', 'info');
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error removing subtask:', error);
        }
    }

    // UPDATE - Add file to task
    addFileToTask(taskId, file) {
        try {
            const task = this.taskRepository.getById(taskId);
            if (task.addFile(file)) {
                this.saveData();
                this.showToast('File added!', 'success');
                return true;
            }
            return false;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error adding file:', error);
        }
    }

    // UPDATE - Remove file from task
    removeFileFromTask(taskId, fileId) {
        try {
            const task = this.taskRepository.getById(taskId);
            task.removeFile(fileId);
            this.saveData();
            this.renderTasks();
            this.showToast('File removed!', 'info');
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error removing file:', error);
        }
    }

    // DELETE - Delete a task
    deleteTask(taskId) {
        try {
            this.taskRepository.delete(taskId);
            this.saveData();
            this.renderTasks();
            this.updateAllStats();
            this.playSound();
            this.showToast('Task deleted', 'info');
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error deleting task:', error);
        }
    }

    // DELETE - Delete all completed tasks
    deleteCompletedTasks() {
        try {
            const count = this.taskRepository.deleteCompleted();
            if (count > 0) {
                this.saveData();
                this.renderTasks();
                this.updateAllStats();
                this.showToast(`Deleted ${count} completed tasks`, 'info');
            }
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error deleting completed tasks:', error);
        }
    }

    // DELETE - Delete tasks by category
    deleteTasksByCategory(category) {
        try {
            const count = this.taskRepository.deleteByCategory(category);
            if (count > 0) {
                this.saveData();
                this.renderTasks();
                this.updateAllStats();
                this.showToast(`Deleted ${count} tasks from ${category}`, 'info');
            }
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error deleting tasks by category:', error);
        }
    }

    // BULK - Update multiple tasks
    bulkUpdateTasks(taskIds, updates) {
        try {
            const updated = this.taskRepository.bulkUpdate(taskIds, updates);
            this.saveData();
            this.renderTasks();
            this.updateAllStats();
            this.showToast(`Updated ${updated.length} tasks`, 'success');
            return updated;
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error bulk updating tasks:', error);
        }
    }

    // BULK - Delete multiple tasks
    bulkDeleteTasks(taskIds) {
        try {
            if (confirm(`Delete ${taskIds.length} tasks?`)) {
                const count = this.taskRepository.bulkDelete(taskIds);
                this.saveData();
                this.renderTasks();
                this.updateAllStats();
                this.showToast(`Deleted ${count} tasks`, 'info');
                return count;
            }
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error bulk deleting tasks:', error);
        }
    }

    // GET STATS
    getTaskStats() {
        return this.taskRepository.getStats();
    }

    renderTasks() {
        const today = new Date().toISOString().split('T')[0];
        const todayTasks = this.taskRepository.getByDate(today);
        const upcomingTasks = this.taskRepository.getAll().filter(t => new Date(t.date) > new Date(today));

        // Render Today Tasks
        const todayContainer = document.getElementById('todayTasksList');
        if (todayContainer) {
            todayContainer.innerHTML = todayTasks.length ? 
                todayTasks.map(t => this.createTaskHTML(t)).join('') :
                '<div class="empty-state"><p>No tasks for today. Great! Enjoy your day! 🎉</p></div>';
        }

        // Render Upcoming Tasks
        const upcomingContainer = document.getElementById('upcomingTasksList');
        if (upcomingContainer) {
            upcomingContainer.innerHTML = upcomingTasks.length ?
                upcomingTasks.map(t => this.createTaskHTML(t)).join('') :
                '<div class="empty-state"><p>No upcoming tasks</p></div>';
        }

        // Render Category Tasks
        this.categories.forEach(cat => {
            const catTasks = this.taskRepository.getByCategory(cat.name);
            const container = document.querySelector(`.category-tasks-list[data-category="${cat.name}"]`);
            if (container) {
                container.innerHTML = catTasks.length ?
                    catTasks.map(t => this.createTaskHTML(t)).join('') :
                    '<div class="empty-state"><p>No tasks in this category yet</p></div>';
            }
        });

        // Render Priority Matrix
        ['urgent-important', 'not-urgent-important', 'urgent-not-important', 'not-urgent-not-important'].forEach(quad => {
            const quadTasks = this.taskRepository.getByPriority(quad);
            const container = document.querySelector(`.matrix-tasks[data-quadrant="${quad}"]`);
            if (container) {
                container.innerHTML = quadTasks.length ?
                    quadTasks.map(t => this.createTaskHTML(t, true)).join('') :
                    '<p class="empty-state">No tasks</p>';
            }
        });

        this.attachTaskListeners();
    }

    createTaskHTML(task, isMatrix = false) {
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
        const priorityEmoji = {
            'urgent-important': '🔴',
            'not-urgent-important': '🟢',
            'urgent-not-important': '🟡',
            'not-urgent-not-important': '⚪'
        }[task.priority] || '⚪';

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-title">${task.title}</span>
                    <div class="task-actions">
                        <button class="task-btn task-edit-btn">Edit</button>
                        <button class="task-btn task-delete-btn">Delete</button>
                    </div>
                </div>
                ${!isMatrix ? `
                <div class="task-details">
                    <div class="task-detail-item">
                        <i class="fas fa-calendar"></i>
                        <span>${dueDate}</span>
                    </div>
                    <div class="task-detail-item">
                        <span class="task-priority-badge priority-${task.priority}">${priorityEmoji} ${task.priority}</span>
                    </div>
                    <div class="task-detail-item">
                        <i class="fas fa-tag"></i>
                        <span>${task.category}</span>
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }

    attachTaskListeners() {
        document.querySelectorAll('.task-item').forEach(item => {
            const taskId = parseInt(item.dataset.taskId);
            
            item.querySelector('.task-checkbox')?.addEventListener('change', () => {
                this.toggleTaskComplete(taskId);
            });

            item.querySelector('.task-edit-btn')?.addEventListener('click', () => {
                this.openTaskEditModal(taskId);
            });

            item.querySelector('.task-delete-btn')?.addEventListener('click', () => {
                if (confirm('Are you sure?')) {
                    this.deleteTask(taskId);
                }
            });
        });
    }

    // ===== HABIT MANAGEMENT =====
    addHabit() {
        const input = document.getElementById('habitInput');
        const habitName = input.value.trim();

        if (!habitName) {
            this.showToast('Please enter a habit', 'warning');
            return;
        }

        const habit = {
            id: Date.now(),
            name: habitName,
            streak: 0,
            lastCompleted: null,
            completedDates: [],
            createdAt: new Date()
        };

        this.habits.push(habit);
        this.saveData();
        input.value = '';
        this.playSound();
        this.renderHabits();
        this.showToast('Habit added!', 'success');
    }

    deleteHabit(habitId) {
        this.habits = this.habits.filter(h => h.id !== habitId);
        this.saveData();
        this.renderHabits();
    }

    logHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit) {
            const today = new Date().toISOString().split('T')[0];
            if (!habit.completedDates.includes(today)) {
                habit.completedDates.push(today);
                habit.lastCompleted = today;
                habit.streak += 1;
                this.points += 5;
                this.saveData();
                this.playSound();
                this.renderHabits();
                this.updatePointsDisplay();
                this.showToast(`${habit.name} logged! +5 points`, 'success');
            } else {
                this.showToast('Already logged for today', 'info');
            }
        }
    }

    renderHabits() {
        const container = document.getElementById('habitsList');
        if (!container) return;

        if (this.habits.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No habits yet. Start your journey! 🚀</p></div>';
            return;
        }

        container.innerHTML = this.habits.map(habit => `
            <div class="habit-item" data-habit-id="${habit.id}">
                <div class="habit-header">
                    <h3 class="habit-name">${habit.name}</h3>
                    <span class="habit-streak">🔥 ${habit.streak} day streak</span>
                </div>
                <div class="habit-calendar">
                    ${Array.from({ length: 7 }, (_, i) => {
                        const date = new Date();
                        date.setDate(date.getDate() - (6 - i));
                        const dateStr = date.toISOString().split('T')[0];
                        const isCompleted = habit.completedDates.includes(dateStr);
                        return `<div class="habit-day ${isCompleted ? 'completed' : ''}">${date.getDate()}</div>`;
                    }).join('')}
                </div>
                <div class="habit-actions">
                    <button class="habit-log-btn">Log Today</button>
                    <button class="habit-delete-btn">Delete</button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.habit-log-btn').forEach((btn, i) => {
            btn.addEventListener('click', () => this.logHabit(this.habits[i].id));
        });

        document.querySelectorAll('.habit-delete-btn').forEach((btn, i) => {
            btn.addEventListener('click', () => {
                if (confirm('Delete this habit?')) {
                    this.deleteHabit(this.habits[i].id);
                }
            });
        });
    }

    // ===== ROUTINE MANAGEMENT =====
    addRoutine() {
        const input = document.getElementById('routineInput');
        const routineName = input.value.trim();

        if (!routineName) {
            this.showToast('Please enter a routine', 'warning');
            return;
        }

        const routine = {
            id: Date.now(),
            name: routineName,
            completed: false,
            time: new Date().toLocaleTimeString(),
            createdAt: new Date()
        };

        this.routines.push(routine);
        this.saveData();
        input.value = '';
        this.playSound();
        this.renderRoutines();
        this.showToast('Routine added!', 'success');
    }

    deleteRoutine(routineId) {
        this.routines = this.routines.filter(r => r.id !== routineId);
        this.saveData();
        this.renderRoutines();
    }

    toggleRoutine(routineId) {
        const routine = this.routines.find(r => r.id === routineId);
        if (routine) {
            routine.completed = !routine.completed;
            this.saveData();
            this.renderRoutines();
            this.playSound();
        }
    }

    renderRoutines() {
        const container = document.getElementById('routinesList');
        if (!container) return;

        if (this.routines.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No routines yet. Create your first routine! 📋</p></div>';
            return;
        }

        container.innerHTML = this.routines.map(routine => `
            <div class="routine-item ${routine.completed ? 'completed' : ''}" data-routine-id="${routine.id}">
                <input type="checkbox" class="routine-checkbox" ${routine.completed ? 'checked' : ''}>
                <span class="routine-name">${routine.name}</span>
                <span class="routine-time">${new Date(routine.time).toLocaleTimeString()}</span>
                <button class="routine-delete">Delete</button>
            </div>
        `).join('');

        document.querySelectorAll('.routine-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleRoutine(parseInt(e.target.closest('.routine-item').dataset.routineId));
            });
        });

        document.querySelectorAll('.routine-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const routineId = parseInt(e.target.closest('.routine-item').dataset.routineId);
                if (confirm('Delete this routine?')) {
                    this.deleteRoutine(routineId);
                }
            });
        });
    }

    // ===== JOURNAL =====
    generateCalendar(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const wrapper = document.getElementById('calendarWrapper');
        if (!wrapper) return;

        let calendarHTML = '';
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        // Add day name headers
        dayNames.forEach(day => {
            calendarHTML += `<div class="calendar-day-name">${day}</div>`;
        });

        // Empty cells before first day
        for (let i = 0; i < firstDay; i++) {
            calendarHTML += '<div style="background: transparent;"></div>';
        }

        // Date cells
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasEntry = this.journalEntries[dateStr];
            calendarHTML += `<div class="calendar-date ${hasEntry ? 'has-entry' : ''}" data-date="${dateStr}">${day}</div>`;
        }

        wrapper.innerHTML = calendarHTML;

        document.querySelectorAll('.calendar-date').forEach(el => {
            el.addEventListener('click', () => {
                document.querySelectorAll('.calendar-date').forEach(e => e.classList.remove('selected'));
                el.classList.add('selected');
                document.getElementById('journalDate').value = el.dataset.date;
                
                const entry = this.journalEntries[el.dataset.date];
                if (entry) {
                    document.getElementById('journalContent').value = entry.content || '';
                    if (entry.image) {
                        document.getElementById('journalImagePreview').innerHTML = 
                            `<img src="${entry.image}" alt="Journal entry">`;
                    }
                }
            });
        });
    }

    saveJournalEntry() {
        const date = document.getElementById('journalDate').value;
        const content = document.getElementById('journalContent').value;
        const image = document.getElementById('journalImagePreview').querySelector('img')?.src;

        if (!date) {
            this.showToast('Please select a date', 'warning');
            return;
        }

        this.journalEntries[date] = {
            content,
            image,
            updatedAt: new Date()
        };

        this.saveData();
        this.playSound();
        this.generateCalendar(new Date());
        this.showToast('Journal entry saved!', 'success');
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                document.getElementById('journalImagePreview').innerHTML = 
                    `<img src="${event.target.result}" alt="Journal image">`;
            };
            reader.readAsDataURL(file);
        }
    }

    // ===== POMODORO TIMER =====
    startTimer() {
        const workDuration = parseInt(document.getElementById('workDuration').value) * 60;
        const breakDuration = parseInt(document.getElementById('breakDuration').value) * 60;
        let timeLeft = workDuration;
        let isWorkSession = true;

        const updateDisplay = () => {
            const mins = Math.floor(timeLeft / 60);
            const secs = timeLeft % 60;
            document.getElementById('timerDisplay').textContent = 
                `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            document.getElementById('timerLabel').textContent = 
                isWorkSession ? 'Work Session' : 'Break Time';
        };

        updateDisplay();

        const interval = setInterval(() => {
            timeLeft--;
            updateDisplay();

            if (timeLeft === 0) {
                isWorkSession = !isWorkSession;
                timeLeft = isWorkSession ? workDuration : breakDuration;
                this.playSound();
                this.showToast(isWorkSession ? 'Break is over! Back to work!' : 'Time to take a break!', 'success');

                if (!isWorkSession) {
                    document.getElementById('pomodoroCount').textContent = 
                        (parseInt(document.getElementById('pomodoroCount').textContent) + 1);
                }
            }
        }, 1000);

        document.getElementById('timerStartBtn').disabled = true;
        document.getElementById('timerPauseBtn').onclick = () => {
            clearInterval(interval);
            document.getElementById('timerStartBtn').disabled = false;
        };
    }

    pauseTimer() {
        // Implementation for pause
    }

    resetTimer() {
        const workDuration = parseInt(document.getElementById('workDuration').value);
        document.getElementById('timerDisplay').textContent = `${String(workDuration).padStart(2, '0')}:00`;
        document.getElementById('timerLabel').textContent = 'Work Session';
        document.getElementById('timerStartBtn').disabled = false;
    }

    // ===== CATEGORIES =====
    openAddCategoryModal() {
        document.getElementById('addCategoryModal').classList.add('active');
    }

    saveNewCategory() {
        const name = document.getElementById('newCategoryName').value.trim();
        const icon = document.getElementById('newCategoryIcon').value.trim() || '📁';

        if (!name) {
            this.showToast('Please enter a category name', 'warning');
            return;
        }

        const id = name.toLowerCase().replace(/\s+/g, '-');
        const category = { id, name, icon };

        this.categories.push(category);
        this.saveData();
        this.playSound();
        
        // Create HTML structure for the new category view
        this.createCategoryView(category);
        
        // Re-setup event listeners for the new category
        this.setupCategoryTaskListeners(category);
        
        this.renderCategories();
        this.renderTasks();
        this.closeModal('addCategoryModal');
        this.showToast('Category added!', 'success');
        
        // Clear the form
        document.getElementById('newCategoryName').value = '';
        document.getElementById('newCategoryIcon').value = '';
    }

    createCategoryView(category) {
        // Check if view already exists
        if (document.getElementById(category.id)) {
            return;
        }

        const contentPanel = document.querySelector('.content-panel');
        if (!contentPanel) return;

        const categoryView = document.createElement('div');
        categoryView.className = 'tab-content';
        categoryView.id = category.id;
        categoryView.innerHTML = `
            <div class="category-view-header">
                <h2>${category.icon} ${category.name}</h2>
                <div class="category-actions">
                    <button class="edit-category-btn" data-category="${category.name}"><i class="fas fa-edit"></i></button>
                </div>
            </div>
            <div class="add-task-section">
                <input type="text" placeholder="Add a new task..." class="task-input" data-category="${category.name}">
                <button class="add-category-task-btn" data-category="${category.name}"><i class="fas fa-plus"></i> Add Task</button>
            </div>
            <div class="category-tasks-list" data-category="${category.name}"></div>
        `;

        contentPanel.appendChild(categoryView);

        // Attach edit button listener
        const editBtn = categoryView.querySelector('.edit-category-btn');
        editBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.openEditCategoryModal(category.name);
        });
    }

    setupCategoryTaskListeners(category) {
        // Add task button listener for this category
        const addBtn = document.querySelector(`.add-category-task-btn[data-category="${category.name}"]`);
        if (addBtn) {
            addBtn.addEventListener('click', (e) => {
                const input = document.querySelector(`input.task-input[data-category="${category.name}"]`);
                if (input && input.value.trim()) {
                    this.addTask(input.value.trim(), category.name);
                    input.value = '';
                    this.playSound();
                }
            });
        }

        // Enter key listener for input
        const input = document.querySelector(`input.task-input[data-category="${category.name}"]`);
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const btn = document.querySelector(`.add-category-task-btn[data-category="${category.name}"]`);
                    if (btn) btn.click();
                }
            });
        }
    }

    openEditCategoryModal(categoryName) {
        const category = this.categories.find(c => c.name === categoryName);
        if (!category) return;

        document.getElementById('editCategoryName').value = category.name;
        document.getElementById('editCategoryIcon').value = category.icon;
        document.getElementById('updateCategoryBtn').onclick = () => {
            this.updateCategory(category.id);
        };
        document.getElementById('deleteCategoryBtn').onclick = () => {
            if (confirm('Delete this category?')) {
                this.deleteCategory(category.id);
            }
        };

        document.getElementById('editCategoryModal').classList.add('active');
    }

    updateCategory(categoryId) {
        const name = document.getElementById('editCategoryName').value.trim();
        const icon = document.getElementById('editCategoryIcon').value.trim() || '📁';

        const category = this.categories.find(c => c.id === categoryId);
        if (category) {
            const oldName = category.name;
            category.name = name;
            category.icon = icon;
            
            // Update the view if it exists
            const categoryView = document.getElementById(categoryId);
            if (categoryView) {
                const header = categoryView.querySelector('.category-view-header h2');
                if (header) header.textContent = `${icon} ${name}`;
                
                // Update all data attributes for the category
                categoryView.querySelectorAll('[data-category]').forEach(el => {
                    el.dataset.category = name;
                });
                
                // Update task category references
                const tasksInCategory = this.taskRepository.getByCategory(oldName);
                tasksInCategory.forEach(task => {
                    task.category = name;
                });
            }
            
            this.saveData();
            this.playSound();
            this.renderCategories();
            this.renderTasks();
            this.closeModal('editCategoryModal');
            this.showToast('Category updated!', 'success');
        }
    }

    deleteCategory(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        
        // Delete all tasks in this category
        this.taskRepository.deleteByCategory(category.name);
        
        // Remove the category
        this.categories = this.categories.filter(c => c.id !== categoryId);
        
        // Remove the category view
        const categoryView = document.getElementById(categoryId);
        if (categoryView) {
            categoryView.remove();
        }
        
        this.saveData();
        this.playSound();
        this.renderCategories();
        this.renderTasks();
        this.switchTab('dashboard');
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        document.querySelector('[data-tab="dashboard"]').classList.add('active');
        this.closeModal('editCategoryModal');
        this.showToast('Category deleted!', 'info');
    }

    renderCategories() {
        const categoriesList = document.getElementById('categoriesList');
        if (!categoriesList) return;

        // Remove custom category items that no longer exist
        const customCategoryItems = categoriesList.querySelectorAll('li[data-category]');
        customCategoryItems.forEach(item => {
            const categoryName = item.dataset.category;
            const cat = this.categories.find(c => c.name === categoryName);
            if (!cat) {
                item.remove();
            }
        });

        const customCategories = this.categories.filter(c => 
            !['Study List', 'Shopping List', 'Movie List'].includes(c.name)
        );

        // Add custom categories
        customCategories.forEach(cat => {
            // Check if this specific nav-item already exists in the sidebar
            const existingNavItem = categoriesList.querySelector(`.nav-item[data-tab="${cat.id}"]`);
            
            if (!existingNavItem) {
                const li = document.createElement('li');
                li.dataset.category = cat.name;
                li.innerHTML = `
                    <div class="custom-category-item" style="display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 0.5rem;">
                        <a href="#" class="nav-item" data-tab="${cat.id}" data-category="${cat.name}" style="flex: 1;"><i class="fas fa-list"></i> ${cat.icon} ${cat.name}</a>
                        <button class="edit-category-btn" data-category="${cat.name}" style="background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 0.5rem; margin-left: 0.5rem;" title="Edit category">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                `;
                categoriesList.appendChild(li);
                
                // Attach click handler to the edit button
                li.querySelector('.edit-category-btn').addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.openEditCategoryModal(cat.name);
                });
                
                // Attach click handler to the nav-item link
                li.querySelector('.nav-item').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.switchTab(cat.id);
                    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                    e.target.closest('.nav-item').classList.add('active');
                });
            }
        });
    }

    // ===== MODALS =====
    openTaskEditModal(taskId) {
        try {
            const task = this.taskRepository.getById(taskId);
            if (!task) return;

            document.getElementById('editTaskTitle').value = task.title;
            document.getElementById('editTaskDescription').value = task.notes || '';
            document.getElementById('editTaskDate').value = task.dueDate || '';
            document.getElementById('editTaskPriority').value = task.priority;

            document.getElementById('saveTaskEditBtn').onclick = () => {
                this.saveTaskEdit(taskId);
            };
            document.getElementById('deleteTaskBtn').onclick = () => {
                if (confirm('Delete this task?')) {
                    this.deleteTask(taskId);
                    this.closeModal('taskEditModal');
                }
            };

            document.getElementById('taskEditModal').classList.add('active');
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error opening task edit modal:', error);
        }
    }

    saveTaskEdit(taskId) {
        try {
            const updates = {
                title: document.getElementById('editTaskTitle').value,
                notes: document.getElementById('editTaskDescription').value,
                dueDate: document.getElementById('editTaskDate').value,
                priority: document.getElementById('editTaskPriority').value
            };

            this.updateTask(taskId, updates);
            this.closeModal('taskEditModal');
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
            console.error('Error saving task edit:', error);
        }
    }

    openSettingsModal() {
        document.getElementById('userNameInput').value = this.userName;
        document.getElementById('soundToggle').checked = this.soundEnabled;
        document.getElementById('volumeSlider').value = this.soundVolume;
        document.getElementById('themeSelector').value = this.settings.theme;
        document.getElementById('primaryColorPicker').value = this.settings.primaryColor;
        document.getElementById('accentColorPicker').value = this.settings.accentColor;
        document.getElementById('defaultJournalFont').value = this.settings.defaultJournalFont;
        document.getElementById('journalBgColor').value = this.settings.journalBgColor;

        document.getElementById('settingsModal').classList.add('active');
    }

    saveSettings() {
        this.userName = document.getElementById('userNameInput').value || 'User';
        this.soundEnabled = document.getElementById('soundToggle').checked;
        this.soundVolume = document.getElementById('volumeSlider').value;
        this.settings.theme = document.getElementById('themeSelector').value;
        this.settings.primaryColor = document.getElementById('primaryColorPicker').value;
        this.settings.accentColor = document.getElementById('accentColorPicker').value;
        this.settings.defaultJournalFont = document.getElementById('defaultJournalFont').value;
        this.settings.journalBgColor = document.getElementById('journalBgColor').value;

        this.saveData();
        this.applySettings();
        this.closeModal('settingsModal');
        this.showToast('Settings saved!', 'success');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    // ===== UI UTILITIES =====
    switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        const tabElement = document.getElementById(tabName);
        if (tabElement) {
            tabElement.classList.add('active');
            // Load reports when switching to reports tab
            if (tabName === 'reports') {
                this.renderReports();
            }
        }
    }

    updateTodayDate() {
        const today = new Date();
        const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        const element = document.querySelector('.view-date');
        if (element) element.textContent = dateStr;
    }

    updateQuote() {
        const quote = quotes[Math.floor(Math.random() * quotes.length)];
        document.getElementById('quoteText').textContent = `"${quote}"`;
    }

    // ===== REPORTS =====
    renderReports() {
        this.renderWeekChart();
        this.renderHabitStreaks();
        this.renderPointsSummary();
    }

    renderWeekChart() {
        const weekChart = document.getElementById('weekChart');
        if (!weekChart) return;

        const today = new Date();
        let chartHTML = '<div class="week-bars">';
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const tasks = this.taskRepository.getByDate(dateStr);
            const completed = tasks.filter(t => t.completed).length;
            const total = tasks.length || 1;
            const percentage = Math.round((completed / total) * 100);
            
            chartHTML += `
                <div class="bar-chart-item">
                    <div class="bar-value" style="height: ${percentage}%;" title="${completed}/${total}"></div>
                    <div class="bar-label">${dayNames[date.getDay()]}</div>
                </div>
            `;
        }
        chartHTML += '</div>';
        weekChart.innerHTML = chartHTML;
    }

    renderHabitStreaks() {
        const habitStreaks = document.getElementById('habitStreaks');
        if (!habitStreaks) return;

        if (this.habits.length === 0) {
            habitStreaks.innerHTML = '<p class="empty-state">No habits tracked yet</p>';
            return;
        }

        const sorted = [...this.habits].sort((a, b) => b.streak - a.streak);
        habitStreaks.innerHTML = sorted.map(habit => `
            <div class="streak-item">
                <div class="streak-info">
                    <h4>${habit.name}</h4>
                    <span class="streak-fire">🔥 ${habit.streak} days</span>
                </div>
                <div class="streak-bar">
                    <div class="streak-progress" style="width: ${Math.min(habit.streak / 30 * 100, 100)}%;"></div>
                </div>
            </div>
        `).join('');
    }

    renderPointsSummary() {
        const pointsSummary = document.getElementById('pointsSummary');
        if (!pointsSummary) return;

        const stats = this.taskRepository.getStats();
        const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
        
        pointsSummary.innerHTML = `
            <div class="points-stat-item">
                <div class="stat-icon">⭐</div>
                <div class="stat-content">
                    <div class="stat-label">Total Points</div>
                    <div class="stat-number">${this.points}</div>
                </div>
            </div>
            <div class="points-stat-item">
                <div class="stat-icon">✅</div>
                <div class="stat-content">
                    <div class="stat-label">Completion Rate</div>
                    <div class="stat-number">${completionRate}%</div>
                </div>
            </div>
            <div class="points-stat-item">
                <div class="stat-icon">🎯</div>
                <div class="stat-content">
                    <div class="stat-label">Tasks Completed</div>
                    <div class="stat-number">${stats.completed}</div>
                </div>
            </div>
            <div class="points-stat-item">
                <div class="stat-icon">🔥</div>
                <div class="stat-content">
                    <div class="stat-label">Max Habit Streak</div>
                    <div class="stat-number">${this.habits.length > 0 ? Math.max(...this.habits.map(h => h.streak)) : 0}</div>
                </div>
            </div>
        `;
    }

    updatePointsDisplay() {
        document.getElementById('pointsDisplay').textContent = this.points;
    }

    renderDashboard() {
        this.updateQuote();
        this.updatePointsDisplay();
        this.updateAllStats();
    }

    updateAllStats() {
        const today = new Date().toISOString().split('T')[0];
        const todayTasks = this.taskRepository.getByDate(today);
        const completedToday = todayTasks.filter(t => t.completed).length;
        const dueSoon = this.taskRepository.getDueSoon(3);

        document.getElementById('todayTaskCount').textContent = todayTasks.length;
        document.getElementById('completedTodayCount').textContent = completedToday;
        document.getElementById('dueSoonCount').textContent = dueSoon.length;

        // Render due soon list
        const dueSoonList = document.getElementById('dueSoonList');
        if (dueSoonList) {
            dueSoonList.innerHTML = dueSoon.length ? 
                dueSoon.map(t => `
                    <div class="task-item">
                        <span class="task-title">${t.title}</span>
                        <span class="task-detail-item">${new Date(t.dueDate).toLocaleDateString()}</span>
                    </div>
                `).join('') :
                '<p class="empty-state">No tasks due soon</p>';
        }

        // Update habit streak
        const maxStreak = this.habits.length > 0 ? Math.max(...this.habits.map(h => h.streak)) : 0;
        document.getElementById('habitStreak').textContent = maxStreak;

        this.renderTasks();
        this.renderHabits();
        this.renderRoutines();
    }

    celebrateAllTasksComplete() {
        this.showToast('🎉 All tasks completed! Amazing work!', 'success');
        this.triggerConfetti();
        this.points += 50;
        this.updatePointsDisplay();
    }

    triggerConfetti() {
        const confettiSettings = {
            target: 'app-container',
            max: 100,
            size: 1,
            animate: true,
            props: ['circle', 'square', 'triangle', 'line'],
            colors: [[25,25,25], [220,20,60], [255,215,0], [64,224,208]],
            clock: 25,
            timing: Math.random() * 1000,
            rotate: true,
            width: window.innerWidth,
            height: window.innerHeight
        };

        // Simple confetti animation
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = ['#FF1493', '#FFD700', '#00CED1', '#FF69B4'][Math.floor(Math.random() * 4)];
            confetti.style.opacity = '1';
            confetti.style.borderRadius = '50%';
            document.body.appendChild(confetti);

            let top = -10;
            let left = parseFloat(confetti.style.left);
            const interval = setInterval(() => {
                top += Math.random() * 5;
                left += (Math.random() - 0.5) * 5;
                confetti.style.top = top + 'px';
                confetti.style.left = left + 'px';
                confetti.style.opacity = 1 - (top / window.innerHeight);

                if (top > window.innerHeight) {
                    clearInterval(interval);
                    confetti.remove();
                }
            }, 30);
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.classList.add('toast', type);
        
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        toast.innerHTML = `
            <span class="toast-icon"><i class="fas ${iconMap[type]}"></i></span>
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;

        container.appendChild(toast);

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => toast.remove());

        setTimeout(() => toast.remove(), 4000);
    }

    playSound() {
        if (!this.soundEnabled) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(this.soundVolume / 100, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
}

// ========== INITIALIZATION ==========
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new ProTaskApp();
});
