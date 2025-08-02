/**
 * DotJS Todo App - Main Application Entry Point
 * Demonstrates all framework features including:
 * - State management
 * - Routing
 * - Components
 * - Event handling
 * - HTTP requests
 * - DOM manipulation
 */

import DotJS from '../../framework/src/index.js';
import { TodoService } from './services/todo-service.js';
import { registerComponents } from './components/index.js';

class TodoApp {
  constructor() {
    this.todoService = new TodoService();
    this.searchQuery = '';
    this.selectedTodos = new Set();
    
    this.initializeFramework();
    this.setupState();
    this.setupRoutes();
    this.setupEventHandlers();
    this.registerComponents();
  }

  /**
   * Initialize DotJS framework
   */
  initializeFramework() {
    // Configure HTTP client
    DotJS.http.addRequestInterceptor(async (config) => {
      console.log('Making request:', config.method, config.url || 'mock-api');
      return config;
    });

    DotJS.http.addResponseInterceptor(async (response) => {
      if (response.status >= 400) {
        console.error('Request failed:', response.status, response.statusText);
      }
      return response;
    });

    // Create application instance
    this.app = DotJS.createApp();
  }

  /**
   * Setup application state
   */
  setupState() {
    // Initialize state
    DotJS.state.update({
      // Data
      todos: [],
      stats: {
        total: 0,
        completed: 0,
        pending: 0,
        completionRate: 0
      },
      
      // UI state
      loading: false,
      error: null,
      currentFilter: 'all',
      currentCategory: 'all',
      currentPriority: 'all',
      searchQuery: '',
      selectedTodos: [],
      
      // Form state
      showForm: false,
      editingTodo: null,
      formData: {
        title: '',
        description: '',
        category: 'General',
        priority: 'medium'
      }
    });

    // Computed properties
    DotJS.state.computed('filteredTodos', ['todos', 'currentFilter', 'currentCategory', 'currentPriority', 'searchQuery'], 
      (todos, filter, category, priority, search) => {
        return this.filterTodos(todos, { filter, category, priority, search });
      }
    );

    DotJS.state.computed('categories', ['todos'], 
      (todos) => {
        const categories = new Set(todos.map(todo => todo.category));
        return ['all', ...Array.from(categories)];
      }
    );

    DotJS.state.computed('hasSelectedTodos', ['selectedTodos'], 
      (selected) => selected.length > 0
    );

    // Subscribe to state changes for UI updates
    DotJS.state.subscribe('todos', () => {
      this.updateStats();
    });

    DotJS.state.subscribe('error', (error) => {
      if (error) {
        setTimeout(() => DotJS.state.set('error', null), 5000);
      }
    });
  }

  /**
   * Setup application routes
   */
  setupRoutes() {
    const routes = {
      '/': () => this.renderHome(),
      '/stats': () => this.renderStats(),
      '/category/:category': (route) => this.renderCategory(route.params.category),
      '/todo/:id': (route) => this.renderTodoDetail(route.params.id),
      '*': () => this.render404()
    };

    // Add routes to the router
    DotJS.router.addRoutes(routes);

    // Navigation guards
    DotJS.router.beforeEach((to, from) => {
      console.log(`Navigating from ${from?.path || 'initial'} to ${to}`);
      DotJS.state.set('loading', true);
    });

    DotJS.router.afterEach((to, from) => {
      DotJS.state.set('loading', false);
      this.updateActiveNavigation();
    });
  }

  /**
   * Setup global event handlers
   */
  setupEventHandlers() {
    // Search functionality
    DotJS.events.handleInput('.search-input', (value) => {
      this.searchQuery = value;
      DotJS.state.set('searchQuery', value);
    }, { debounce: 300 });

    // Filter buttons
    DotJS.events.on('.filter-btn', 'click', (e) => {
      const filter = e.target.dataset.filter;
      DotJS.state.set('currentFilter', filter);
      this.updateActiveFilter();
    });

    // Category filter
    DotJS.events.on('.category-filter', 'change', (e) => {
      DotJS.state.set('currentCategory', e.target.value);
    });

    // Priority filter
    DotJS.events.on('.priority-filter', 'change', (e) => {
      DotJS.state.set('currentPriority', e.target.value);
    });

    // Todo item interactions
    DotJS.events.on('.todo-checkbox', 'change', (e) => {
      const todoId = parseInt(e.target.dataset.todoId);
      this.toggleTodo(todoId);
    });

    DotJS.events.on('.todo-delete', 'click', (e) => {
      const todoId = parseInt(e.target.dataset.todoId);
      this.deleteTodo(todoId);
    });

    DotJS.events.on('.todo-edit', 'click', (e) => {
      const todoId = parseInt(e.target.dataset.todoId);
      this.editTodo(todoId);
    });

    // Bulk operations
    DotJS.events.on('.select-todo', 'change', (e) => {
      const todoId = parseInt(e.target.dataset.todoId);
      const selected = DotJS.state.get('selectedTodos');
      
      if (e.target.checked) {
        DotJS.state.set('selectedTodos', [...selected, todoId]);
      } else {
        DotJS.state.set('selectedTodos', selected.filter(id => id !== todoId));
      }
    });

    DotJS.events.on('.bulk-complete', 'click', () => {
      this.bulkComplete();
    });

    DotJS.events.on('.bulk-delete', 'click', () => {
      this.bulkDelete();
    });

    // Form handling
    DotJS.events.handleForm('.todo-form', (data, e, form) => {
      this.saveTodo(data);
    });

    DotJS.events.on('.show-form-btn', 'click', () => {
      this.showForm();
    });

    DotJS.events.on('.cancel-form', 'click', () => {
      this.hideForm();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideForm();
        DotJS.state.set('selectedTodos', []);
      } else if (e.key === 'Enter' && e.ctrlKey) {
        this.showForm();
      }
    });
  }

  /**
   * Register all components
   */
  registerComponents() {
    registerComponents(DotJS);
  }

  /**
   * Initialize and mount application
   */
  async init() {
    try {
      // Mount application
      this.app.mount('#app');
      
      // Load initial data
      await this.loadTodos();
      await this.updateStats();
      
      // Render initial route
      DotJS.router.navigate(window.location.pathname, false);
      
      console.log('DotJS Todo App initialized successfully!');
    } catch (error) {
      console.error('Failed to initialize app:', error);
      this.showError('Failed to initialize application');
    }
  }

  /**
   * Load todos from API
   */
  async loadTodos(filters = {}) {
    try {
      DotJS.state.set('loading', true);
      const response = await this.todoService.getTodos(filters);
      DotJS.state.set('todos', response.data);
      DotJS.state.set('error', null);
    } catch (error) {
      console.error('Failed to load todos:', error);
      this.showError('Failed to load todos');
    } finally {
      DotJS.state.set('loading', false);
    }
  }

  /**
   * Update statistics
   */
  async updateStats() {
    try {
      const response = await this.todoService.getStats();
      DotJS.state.set('stats', response.data);
    } catch (error) {
      console.error('Failed to update stats:', error);
    }
  }

  /**
   * Filter todos based on criteria
   */
  filterTodos(todos, filters) {
    let filtered = [...todos];

    // Filter by completion status
    if (filters.filter === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    } else if (filters.filter === 'pending') {
      filtered = filtered.filter(todo => !todo.completed);
    }

    // Filter by category
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(todo => todo.category === filters.category);
    }

    // Filter by priority
    if (filters.priority && filters.priority !== 'all') {
      filtered = filtered.filter(todo => todo.priority === filters.priority);
    }

    // Filter by search query
    if (filters.search) {
      const query = filters.search.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(query) ||
        todo.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(todoId) {
    try {
      const todos = DotJS.state.get('todos');
      const todo = todos.find(t => t.id === todoId);
      
      if (todo) {
        const updated = await this.todoService.updateTodo(todoId, {
          completed: !todo.completed
        });
        
        const updatedTodos = todos.map(t => 
          t.id === todoId ? updated.data : t
        );
        
        DotJS.state.set('todos', updatedTodos);
      }
    } catch (error) {
      console.error('Failed to toggle todo:', error);
      this.showError('Failed to update todo');
    }
  }

  /**
   * Delete a todo
   */
  async deleteTodo(todoId) {
    if (!confirm('Are you sure you want to delete this todo?')) return;

    try {
      await this.todoService.deleteTodo(todoId);
      const todos = DotJS.state.get('todos');
      DotJS.state.set('todos', todos.filter(t => t.id !== todoId));
    } catch (error) {
      console.error('Failed to delete todo:', error);
      this.showError('Failed to delete todo');
    }
  }

  /**
   * Edit a todo
   */
  editTodo(todoId) {
    const todos = DotJS.state.get('todos');
    const todo = todos.find(t => t.id === todoId);
    
    if (todo) {
      DotJS.state.update({
        editingTodo: todo,
        showForm: true,
        formData: {
          title: todo.title,
          description: todo.description,
          category: todo.category,
          priority: todo.priority
        }
      });
    }
  }

  /**
   * Save todo (create or update)
   */
  async saveTodo(formData) {
    try {
      const editingTodo = DotJS.state.get('editingTodo');
      
      let response;
      if (editingTodo) {
        // Update existing todo
        response = await this.todoService.updateTodo(editingTodo.id, formData);
        const todos = DotJS.state.get('todos');
        const updatedTodos = todos.map(t => 
          t.id === editingTodo.id ? response.data : t
        );
        DotJS.state.set('todos', updatedTodos);
      } else {
        // Create new todo
        response = await this.todoService.createTodo(formData);
        const todos = DotJS.state.get('todos');
        DotJS.state.set('todos', [response.data, ...todos]);
      }
      
      this.hideForm();
    } catch (error) {
      console.error('Failed to save todo:', error);
      this.showError('Failed to save todo');
    }
  }

  /**
   * Bulk complete selected todos
   */
  async bulkComplete() {
    const selectedTodos = DotJS.state.get('selectedTodos');
    if (selectedTodos.length === 0) return;

    try {
      await this.todoService.bulkUpdate(selectedTodos, { completed: true });
      const todos = DotJS.state.get('todos');
      const updatedTodos = todos.map(todo => 
        selectedTodos.includes(todo.id) ? { ...todo, completed: true } : todo
      );
      
      DotJS.state.set('todos', updatedTodos);
      DotJS.state.set('selectedTodos', []);
    } catch (error) {
      console.error('Failed to bulk complete:', error);
      this.showError('Failed to complete todos');
    }
  }

  /**
   * Bulk delete selected todos
   */
  async bulkDelete() {
    const selectedTodos = DotJS.state.get('selectedTodos');
    if (selectedTodos.length === 0) return;

    if (!confirm(`Are you sure you want to delete ${selectedTodos.length} todos?`)) return;

    try {
      await this.todoService.bulkDelete(selectedTodos);
      const todos = DotJS.state.get('todos');
      const remainingTodos = todos.filter(todo => !selectedTodos.includes(todo.id));
      
      DotJS.state.set('todos', remainingTodos);
      DotJS.state.set('selectedTodos', []);
    } catch (error) {
      console.error('Failed to bulk delete:', error);
      this.showError('Failed to delete todos');
    }
  }

  /**
   * Show todo form
   */
  showForm() {
    DotJS.state.update({
      showForm: true,
      editingTodo: null,
      formData: {
        title: '',
        description: '',
        category: 'General',
        priority: 'medium'
      }
    });
  }

  /**
   * Hide todo form
   */
  hideForm() {
    DotJS.state.update({
      showForm: false,
      editingTodo: null,
      formData: {
        title: '',
        description: '',
        category: 'General',
        priority: 'medium'
      }
    });
  }

  /**
   * Show error message
   */
  showError(message) {
    DotJS.state.set('error', message);
  }

  /**
   * Update active navigation
   */
  updateActiveNavigation() {
    const path = window.location.pathname;
    
    DotJS.dom.findAll('.nav-link').forEach(link => {
      DotJS.dom.removeClass(link, 'active');
    });
    
    const activeLink = DotJS.dom.find(`[href="${path}"]`);
    if (activeLink) {
      DotJS.dom.addClass(activeLink, 'active');
    }
  }

  /**
   * Update active filter button
   */
  updateActiveFilter() {
    const currentFilter = DotJS.state.get('currentFilter');
    
    DotJS.dom.findAll('.filter-btn').forEach(btn => {
      DotJS.dom.removeClass(btn, 'active');
    });
    
    const activeBtn = DotJS.dom.find(`[data-filter="${currentFilter}"]`);
    if (activeBtn) {
      DotJS.dom.addClass(activeBtn, 'active');
    }
  }

  /**
   * Route handlers
   */
  renderHome() {
    const container = DotJS.dom.find('#app');
    DotJS.dom.setContent(container, '');
    
    // Create header component
    const header = DotJS.components.create('app-header');
    DotJS.components.render(header, container);
    
    // Create navigation
    const nav = DotJS.components.create('app-navigation');
    DotJS.components.render(nav, container);
    
    // Create main content
    const main = DotJS.components.create('todo-main');
    DotJS.components.render(main, container);
  }

  renderStats() {
    const container = DotJS.dom.find('#app');
    DotJS.dom.setContent(container, '');
    
    // Create header
    const header = DotJS.components.create('app-header');
    DotJS.components.render(header, container);
    
    // Create navigation
    const nav = DotJS.components.create('app-navigation');
    DotJS.components.render(nav, container);
    
    // Create stats page
    const stats = DotJS.components.create('stats-page');
    DotJS.components.render(stats, container);
  }

  renderCategory(category) {
    DotJS.state.set('currentCategory', category);
    this.renderHome();
  }

  renderTodoDetail(todoId) {
    const container = DotJS.dom.find('#app');
    DotJS.dom.setContent(container, '');
    
    // Create header
    const header = DotJS.components.create('app-header');
    DotJS.components.render(header, container);
    
    // Create navigation
    const nav = DotJS.components.create('app-navigation');
    DotJS.components.render(nav, container);
    
    // Create todo detail
    const detail = DotJS.components.create('todo-detail', { todoId: parseInt(todoId) });
    DotJS.components.render(detail, container);
  }

  render404() {
    const container = DotJS.dom.find('#app');
    DotJS.dom.setContent(container, 
      DotJS.createElement('div', { className: 'error' },
        DotJS.createElement('h2', {}, '404 - Page Not Found'),
        DotJS.createElement('p', {}, 'The page you requested could not be found.'),
        DotJS.createElement('a', { 
          href: '/',
          onClick: (e) => {
            e.preventDefault();
            DotJS.router.navigate('/');
          }
        }, 'Go Home')
      )
    );
  }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  const app = new TodoApp();
  await app.init();
  
  // Make app available globally for debugging
  window.TodoApp = app;
  window.DotJS = DotJS;
});
