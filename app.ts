// Define the interface for a to-do item
interface TodoItem {
    id: number;
    title: string;
    description: string;
    completed: boolean;
    createdAt: Date;
}

// Type for filter options
type FilterType = 'all' | 'active' | 'completed';

// TodoList Class to manage all todos
class TodoList {
    private todos: TodoItem[] = [];
    private currentFilter: FilterType = 'all';
    private editingId: number | null = null;

    constructor() {
        this.loadTodos();
        this.initializeEventListeners();
        this.renderTodos();
    }

    // Initialize all event listeners
    private initializeEventListeners(): void {
        // Add todo button
        const addBtn = document.getElementById('addTodoBtn');
        addBtn?.addEventListener('click', () => this.addTodo());

        // Enter key on title input
        const titleInput = document.getElementById('todoTitle') as HTMLInputElement;
        titleInput?.addEventListener('keypress', (e: KeyboardEvent) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });

        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e: Event) => {
                const target = e.target as HTMLElement;
                const filter = target.getAttribute('data-filter') as FilterType;
                this.setFilter(filter);
            });
        });

        // Clear completed button
        const clearBtn = document.getElementById('clearCompletedBtn');
        clearBtn?.addEventListener('click', () => this.clearCompleted());
    }

    // Load todos from localStorage
    private loadTodos(): void {
        const stored = localStorage.getItem('todos-data');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                this.todos = parsed.map((todo: any) => ({
                    ...todo,
                    createdAt: new Date(todo.createdAt)
                }));
            } catch (error) {
                console.error('Error loading todos:', error);
                this.todos = [];
            }
        }
    }

    // Save todos to localStorage
    private saveTodos(): void {
        try {
            localStorage.setItem('todos-data', JSON.stringify(this.todos));
        } catch (error) {
            console.error('Error saving todos:', error);
        }
    }

    // Add a new todo
    addTodo(): void {
        const titleInput = document.getElementById('todoTitle') as HTMLInputElement;
        const descriptionInput = document.getElementById('todoDescription') as HTMLTextAreaElement;

        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();

        if (title === '') {
            alert('Please enter a todo title');
            return;
        }

        const newTodo: TodoItem = {
            id: Date.now(),
            title: title,
            description: description,
            completed: false,
            createdAt: new Date()
        };

        this.todos.push(newTodo);
        titleInput.value = '';
        descriptionInput.value = '';

        this.saveTodos();
        this.renderTodos();
    }

    // Remove a todo by ID
    removeTodo(id: number): void {
        if (confirm('Are you sure you want to delete this todo?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Toggle completion status
    toggleComplete(id: number): void {
        this.todos = this.todos.map(todo =>
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        this.saveTodos();
        this.renderTodos();
    }

    // Start editing a todo
    startEdit(id: number): void {
        this.editingId = id;
        this.renderTodos();
    }

    // Save edited todo
    saveEdit(id: number): void {
        const titleInput = document.getElementById(`edit-title-${id}`) as HTMLInputElement;
        const descriptionInput = document.getElementById(`edit-description-${id}`) as HTMLTextAreaElement;

        if (!titleInput || !descriptionInput) return;

        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();

        if (title === '') {
            alert('Title cannot be empty');
            return;
        }

        this.todos = this.todos.map(todo =>
            todo.id === id
                ? { ...todo, title, description }
                : todo
        );

        this.editingId = null;
        this.saveTodos();
        this.renderTodos();
    }

    // Cancel editing
    cancelEdit(): void {
        this.editingId = null;
        this.renderTodos();
    }

    // Set filter
    setFilter(filter: FilterType): void {
        this.currentFilter = filter;

        // Update active button
        const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-filter') === filter) {
                btn.classList.add('active');
            }
        });

        this.renderTodos();
    }

    // Clear all completed todos
    clearCompleted(): void {
        if (confirm('Are you sure you want to clear all completed todos?')) {
            this.todos = this.todos.filter(todo => !todo.completed);
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Get filtered todos based on current filter
    private getFilteredTodos(): TodoItem[] {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    // Update statistics
    private updateStats(): void {
        const totalCount = document.getElementById('totalCount');
        const activeCount = document.getElementById('activeCount');
        const completedCount = document.getElementById('completedCount');

        if (totalCount) totalCount.textContent = this.todos.length.toString();
        if (activeCount) activeCount.textContent = this.todos.filter(t => !t.completed).length.toString();
        if (completedCount) completedCount.textContent = this.todos.filter(t => t.completed).length.toString();

        // Show/hide clear completed button
        const clearBtn = document.getElementById('clearCompletedBtn');
        if (clearBtn) {
            clearBtn.style.display = this.todos.filter(t => t.completed).length > 0 ? 'block' : 'none';
        }
    }

    // Format date for display
    private formatDate(date: Date): string {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Escape HTML to prevent XSS
    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Render all todos
    renderTodos(): void {
        const todoList = document.getElementById('todoList');
        if (!todoList) return;

        this.updateStats();

        const filteredTodos = this.getFilteredTodos();

        // Handle empty state
        if (filteredTodos.length === 0) {
            let message = '🎉 No todos yet. Add one to get started!';
            if (this.currentFilter === 'active') message = '✨ No active todos. Great job!';
            if (this.currentFilter === 'completed') message = '📭 No completed todos yet.';

            todoList.innerHTML = `<div class="empty-state">${message}</div>`;
            return;
        }

        // Render todos
        todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="todo-header">
                    <div class="checkbox ${todo.completed ? 'checked' : ''}" 
                         data-id="${todo.id}" 
                         data-action="toggle"></div>
                    <div class="todo-content">
                        <div class="todo-title">${this.escapeHtml(todo.title)}</div>
                        ${todo.description ? `<div class="todo-description">${this.escapeHtml(todo.description)}</div>` : ''}
                        <div class="todo-date">Created: ${this.formatDate(todo.createdAt)}</div>
                    </div>
                    <div class="todo-actions">
                        <button class="action-btn edit-btn" data-id="${todo.id}" data-action="edit">✏️</button>
                        <button class="action-btn delete-btn" data-id="${todo.id}" data-action="delete">🗑️</button>
                    </div>
                </div>
                ${this.editingId === todo.id ? `
                    <div class="edit-form">
                        <div class="form-group">
                            <input type="text" id="edit-title-${todo.id}" value="${this.escapeHtml(todo.title)}" />
                        </div>
                        <div class="form-group">
                            <textarea id="edit-description-${todo.id}" rows="2">${this.escapeHtml(todo.description)}</textarea>
                        </div>
                        <div class="edit-actions">
                            <button class="btn save-btn" data-id="${todo.id}" data-action="save">Save</button>
                            <button class="btn cancel-btn" data-action="cancel">Cancel</button>
                        </div>
                    </div>
                ` : ''}
            </div>
        `).join('');

        // Add event listeners to dynamically created elements
        this.attachTodoEventListeners();
    }

    // Attach event listeners to todo items
    private attachTodoEventListeners(): void {
        const todoList = document.getElementById('todoList');
        if (!todoList) return;

        todoList.addEventListener('click', (e: Event) => {
            const target = e.target as HTMLElement;
            const action = target.getAttribute('data-action');
            const idStr = target.getAttribute('data-id');
            const id = idStr ? parseInt(idStr) : null;

            if (!action) return;

            switch (action) {
                case 'toggle':
                    if (id !== null) this.toggleComplete(id);
                    break;
                case 'edit':
                    if (id !== null) this.startEdit(id);
                    break;
                case 'delete':
                    if (id !== null) this.removeTodo(id);
                    break;
                case 'save':
                    if (id !== null) this.saveEdit(id);
                    break;
                case 'cancel':
                    this.cancelEdit();
                    break;
            }
        });
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TodoList();
});