/**
 * Todo Service - Handles API communication
 * Demonstrates DotJS HTTP client usage
 */

export class TodoService {
  constructor() {
    // Using mock API for this example
    this.useRealAPI = false;
    this.baseURL = '/api';
  }

  /**
   * Get all todos with optional filters
   */
  async getTodos(filters = {}) {
    if (this.useRealAPI) {
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      const queryString = queryParams.toString();
      const url = `${this.baseURL}/todos${queryString ? '?' + queryString : ''}`;
      
      return DotJS.http.get(url, { 
        cache: true,
        cacheTimeout: 60000 // 1 minute cache
      });
    } else {
      // Use mock API
      return window.MockAPI.getTodos(filters);
    }
  }

  /**
   * Get single todo by ID
   */
  async getTodo(id) {
    if (this.useRealAPI) {
      return DotJS.http.get(`${this.baseURL}/todos/${id}`);
    } else {
      return window.MockAPI.getTodo(id);
    }
  }

  /**
   * Create new todo
   */
  async createTodo(todoData) {
    if (this.useRealAPI) {
      return DotJS.http.post(`${this.baseURL}/todos`, todoData);
    } else {
      return window.MockAPI.createTodo(todoData);
    }
  }

  /**
   * Update existing todo
   */
  async updateTodo(id, updates) {
    if (this.useRealAPI) {
      return DotJS.http.patch(`${this.baseURL}/todos/${id}`, updates);
    } else {
      return window.MockAPI.updateTodo(id, updates);
    }
  }

  /**
   * Delete todo
   */
  async deleteTodo(id) {
    if (this.useRealAPI) {
      return DotJS.http.delete(`${this.baseURL}/todos/${id}`);
    } else {
      return window.MockAPI.deleteTodo(id);
    }
  }

  /**
   * Get todo statistics
   */
  async getStats() {
    if (this.useRealAPI) {
      return DotJS.http.get(`${this.baseURL}/todos/stats`, { 
        cache: true,
        cacheTimeout: 30000 // 30 seconds cache
      });
    } else {
      return window.MockAPI.getStats();
    }
  }

  /**
   * Bulk update multiple todos
   */
  async bulkUpdate(ids, updates) {
    if (this.useRealAPI) {
      return DotJS.http.patch(`${this.baseURL}/todos/bulk`, {
        ids,
        updates
      });
    } else {
      return window.MockAPI.bulkUpdate(ids, updates);
    }
  }

  /**
   * Bulk delete multiple todos
   */
  async bulkDelete(ids) {
    if (this.useRealAPI) {
      return DotJS.http.delete(`${this.baseURL}/todos/bulk`, {
        data: { ids }
      });
    } else {
      return window.MockAPI.bulkDelete(ids);
    }
  }

  /**
   * Get search suggestions
   */
  async getSearchSuggestions(query) {
    if (this.useRealAPI) {
      return DotJS.http.get(`${this.baseURL}/todos/search/suggestions`, {
        query: { q: query },
        cache: true,
        cacheTimeout: 300000 // 5 minutes cache
      });
    } else {
      return window.MockAPI.getSearchSuggestions(query);
    }
  }

  /**
   * Enable real API mode
   */
  enableRealAPI(baseURL = '/api') {
    this.useRealAPI = true;
    this.baseURL = baseURL;
    
    // Configure DotJS HTTP client for real API
    DotJS.http.setBaseURL(baseURL);
    
    // Add authentication if needed
    DotJS.http.addRequestInterceptor(async (config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    
    // Handle authentication errors
    DotJS.http.addResponseInterceptor(async (response) => {
      if (response.status === 401) {
        // Handle unauthorized - redirect to login or refresh token
        localStorage.removeItem('authToken');
        // Could redirect to login page here
      }
      return response;
    });
  }

  /**
   * Upload todo with attachments (example of file upload)
   */
  async uploadTodoWithFiles(todoData, files) {
    const formData = new FormData();
    
    // Add todo data
    Object.entries(todoData).forEach(([key, value]) => {
      formData.append(key, value);
    });
    
    // Add files
    if (files && files.length > 0) {
      Array.from(files).forEach((file, index) => {
        formData.append(`attachment_${index}`, file);
      });
    }
    
    if (this.useRealAPI) {
      return DotJS.http.upload(`${this.baseURL}/todos/upload`, formData);
    } else {
      // Mock file upload
      console.log('Mock file upload:', { todoData, files });
      return this.createTodo(todoData);
    }
  }

  /**
   * Export todos as file
   */
  async exportTodos(format = 'json') {
    const todos = await this.getTodos();
    
    if (this.useRealAPI) {
      return DotJS.http.download(`${this.baseURL}/todos/export?format=${format}`, 
        `todos-export.${format}`);
    } else {
      // Mock export functionality
      const data = JSON.stringify(todos.data, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `todos-export.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      return { success: true };
    }
  }

  /**
   * Sync todos (for offline/online scenarios)
   */
  async syncTodos() {
    try {
      // Get local changes from localStorage
      const localChanges = JSON.parse(localStorage.getItem('todoChanges') || '[]');
      
      if (localChanges.length > 0 && this.useRealAPI) {
        // Send local changes to server
        const results = await DotJS.http.all(
          localChanges.map(change => [
            change.method,
            `${this.baseURL}/todos${change.id ? '/' + change.id : ''}`,
            change.data
          ])
        );
        
        // Clear local changes on successful sync
        localStorage.removeItem('todoChanges');
        
        return { synced: localChanges.length, results };
      }
      
      return { synced: 0 };
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  }

  /**
   * Queue change for offline support
   */
  queueChange(method, id, data) {
    const changes = JSON.parse(localStorage.getItem('todoChanges') || '[]');
    changes.push({
      method,
      id,
      data,
      timestamp: Date.now()
    });
    localStorage.setItem('todoChanges', JSON.stringify(changes));
  }

  /**
   * Get cached data for offline support
   */
  getCachedTodos() {
    const cached = localStorage.getItem('cachedTodos');
    return cached ? JSON.parse(cached) : [];
  }

  /**
   * Cache todos for offline support
   */
  cacheTodos(todos) {
    localStorage.setItem('cachedTodos', JSON.stringify(todos));
  }

  /**
   * Check if online
   */
  isOnline() {
    return navigator.onLine;
  }

  /**
   * Setup offline support
   */
  setupOfflineSupport() {
    window.addEventListener('online', () => {
      console.log('Back online - syncing changes...');
      this.syncTodos().catch(console.error);
    });

    window.addEventListener('offline', () => {
      console.log('Gone offline - will queue changes');
    });
  }
}
