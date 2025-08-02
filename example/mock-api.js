/**
 * Mock API for demonstration purposes
 * Simulates a REST API for todos
 */

// In-memory storage
let mockTodos = [
  {
    id: 1,
    title: 'Learn DotJS Framework',
    description: 'Go through the documentation and build a sample app',
    completed: false,
    category: 'Learning',
    priority: 'high',
    createdAt: new Date('2025-08-01T10:00:00Z').toISOString(),
    updatedAt: new Date('2025-08-01T10:00:00Z').toISOString()
  },
  {
    id: 2,
    title: 'Build Todo App',
    description: 'Create a comprehensive todo application using DotJS',
    completed: true,
    category: 'Development',
    priority: 'medium',
    createdAt: new Date('2025-08-01T11:00:00Z').toISOString(),
    updatedAt: new Date('2025-08-02T09:00:00Z').toISOString()
  },
  {
    id: 3,
    title: 'Write Tests',
    description: 'Add unit tests for all components and features',
    completed: false,
    category: 'Testing',
    priority: 'medium',
    createdAt: new Date('2025-08-01T12:00:00Z').toISOString(),
    updatedAt: new Date('2025-08-01T12:00:00Z').toISOString()
  },
  {
    id: 4,
    title: 'Deploy Application',
    description: 'Deploy the todo app to a hosting service',
    completed: false,
    category: 'DevOps',
    priority: 'low',
    createdAt: new Date('2025-08-01T13:00:00Z').toISOString(),
    updatedAt: new Date('2025-08-01T13:00:00Z').toISOString()
  }
];

let nextId = 5;

// Simulate network delay
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API endpoints
window.MockAPI = {
  // Get all todos
  async getTodos(filters = {}) {
    await delay();
    
    let todos = [...mockTodos];
    
    // Apply filters
    if (filters.completed !== undefined) {
      todos = todos.filter(todo => todo.completed === filters.completed);
    }
    
    if (filters.category) {
      todos = todos.filter(todo => 
        todo.category.toLowerCase() === filters.category.toLowerCase()
      );
    }
    
    if (filters.priority) {
      todos = todos.filter(todo => 
        todo.priority.toLowerCase() === filters.priority.toLowerCase()
      );
    }
    
    if (filters.search) {
      const search = filters.search.toLowerCase();
      todos = todos.filter(todo => 
        todo.title.toLowerCase().includes(search) ||
        todo.description.toLowerCase().includes(search)
      );
    }
    
    // Sort by updatedAt (newest first)
    todos.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    
    return {
      data: todos,
      status: 200,
      statusText: 'OK'
    };
  },

  // Get single todo
  async getTodo(id) {
    await delay();
    
    const todo = mockTodos.find(t => t.id === parseInt(id));
    
    if (!todo) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    return {
      data: todo,
      status: 200,
      statusText: 'OK'
    };
  },

  // Create new todo
  async createTodo(todoData) {
    await delay(200);
    
    const now = new Date().toISOString();
    const newTodo = {
      id: nextId++,
      title: todoData.title || '',
      description: todoData.description || '',
      completed: false,
      category: todoData.category || 'General',
      priority: todoData.priority || 'medium',
      createdAt: now,
      updatedAt: now
    };
    
    // Validate required fields
    if (!newTodo.title.trim()) {
      throw new Error('Title is required');
    }
    
    mockTodos.push(newTodo);
    
    return {
      data: newTodo,
      status: 201,
      statusText: 'Created'
    };
  },

  // Update todo
  async updateTodo(id, updates) {
    await delay(150);
    
    const todoIndex = mockTodos.findIndex(t => t.id === parseInt(id));
    
    if (todoIndex === -1) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    const updatedTodo = {
      ...mockTodos[todoIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    // Validate
    if (updates.title !== undefined && !updates.title.trim()) {
      throw new Error('Title cannot be empty');
    }
    
    mockTodos[todoIndex] = updatedTodo;
    
    return {
      data: updatedTodo,
      status: 200,
      statusText: 'OK'
    };
  },

  // Delete todo
  async deleteTodo(id) {
    await delay(100);
    
    const todoIndex = mockTodos.findIndex(t => t.id === parseInt(id));
    
    if (todoIndex === -1) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    const deletedTodo = mockTodos.splice(todoIndex, 1)[0];
    
    return {
      data: deletedTodo,
      status: 200,
      statusText: 'OK'
    };
  },

  // Get statistics
  async getStats() {
    await delay(50);
    
    const total = mockTodos.length;
    const completed = mockTodos.filter(t => t.completed).length;
    const pending = total - completed;
    
    const categories = [...new Set(mockTodos.map(t => t.category))];
    const priorities = {
      high: mockTodos.filter(t => t.priority === 'high').length,
      medium: mockTodos.filter(t => t.priority === 'medium').length,
      low: mockTodos.filter(t => t.priority === 'low').length
    };
    
    return {
      data: {
        total,
        completed,
        pending,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        categories: categories.length,
        priorities
      },
      status: 200,
      statusText: 'OK'
    };
  },

  // Bulk operations
  async bulkUpdate(ids, updates) {
    await delay(200);
    
    const updatedTodos = [];
    
    for (const id of ids) {
      const todoIndex = mockTodos.findIndex(t => t.id === parseInt(id));
      if (todoIndex !== -1) {
        mockTodos[todoIndex] = {
          ...mockTodos[todoIndex],
          ...updates,
          updatedAt: new Date().toISOString()
        };
        updatedTodos.push(mockTodos[todoIndex]);
      }
    }
    
    return {
      data: updatedTodos,
      status: 200,
      statusText: 'OK'
    };
  },

  async bulkDelete(ids) {
    await delay(200);
    
    const deletedTodos = [];
    
    // Sort ids in descending order to avoid index issues
    const sortedIds = ids.map(id => parseInt(id)).sort((a, b) => b - a);
    
    for (const id of sortedIds) {
      const todoIndex = mockTodos.findIndex(t => t.id === id);
      if (todoIndex !== -1) {
        deletedTodos.push(...mockTodos.splice(todoIndex, 1));
      }
    }
    
    return {
      data: deletedTodos.reverse(), // Restore original order
      status: 200,
      statusText: 'OK'
    };
  },

  // Search suggestions
  async getSearchSuggestions(query) {
    await delay(50);
    
    if (!query || query.length < 2) {
      return { data: [], status: 200, statusText: 'OK' };
    }
    
    const suggestions = new Set();
    const queryLower = query.toLowerCase();
    
    mockTodos.forEach(todo => {
      // Add title matches
      if (todo.title.toLowerCase().includes(queryLower)) {
        suggestions.add(todo.title);
      }
      
      // Add category matches
      if (todo.category.toLowerCase().includes(queryLower)) {
        suggestions.add(todo.category);
      }
      
      // Add word matches from description
      const words = todo.description.toLowerCase().split(' ');
      words.forEach(word => {
        if (word.includes(queryLower) && word.length > 3) {
          suggestions.add(word);
        }
      });
    });
    
    return {
      data: Array.from(suggestions).slice(0, 5),
      status: 200,
      statusText: 'OK'
    };
  }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.MockAPI;
}
