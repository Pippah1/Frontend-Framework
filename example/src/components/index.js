/**
 * Component Registration
 * Registers all application components with DotJS
 */

export function registerComponents(DotJS) {
  
  // App Header Component
  DotJS.components.register('app-header', {
    render() {
      return DotJS.createElement('div', { className: 'header' },
        DotJS.createElement('h1', {}, 'DotJS Todo App'),
        DotJS.createElement('p', {}, 'A demonstration of the DotJS frontend framework')
      );
    }
  });

  // App Navigation Component
  DotJS.components.register('app-navigation', {
    render() {
      return DotJS.createElement('nav', { className: 'nav' },
        DotJS.createElement('ul', { className: 'nav-list' },
          DotJS.createElement('li', {},
            DotJS.createElement('a', {
              href: '/',
              className: 'nav-link',
              onClick: (e) => {
                e.preventDefault();
                DotJS.router.navigate('/');
              }
            }, 'Home')
          ),
          DotJS.createElement('li', {},
            DotJS.createElement('a', {
              href: '/stats',
              className: 'nav-link',
              onClick: (e) => {
                e.preventDefault();
                DotJS.router.navigate('/stats');
              }
            }, 'Statistics')
          )
        )
      );
    }
  });

  // Main Todo Component
  DotJS.components.register('todo-main', {
    mounted() {
      // Subscribe to state changes for re-rendering
      this.subscriptions = [
        DotJS.state.subscribe('filteredTodos', () => this.rerender()),
        DotJS.state.subscribe('showForm', () => this.rerender()),
        DotJS.state.subscribe('loading', () => this.rerender()),
        DotJS.state.subscribe('error', () => this.rerender()),
        DotJS.state.subscribe('hasSelectedTodos', () => this.rerender())
      ];
    },

    beforeDestroy() {
      if (this.subscriptions) {
        this.subscriptions.forEach(unsub => unsub());
      }
    },

    rerender() {
      if (this.element && this.element.parentNode) {
        const container = this.element.parentNode;
        DotJS.dom.remove(this.element);
        DotJS.components.render(this, container);
      }
    },

    render() {
      const state = DotJS.state.getState();
      
      return DotJS.createElement('main', { className: 'main-content' },
        // Error message
        state.error ? DotJS.createElement('div', { className: 'error' }, state.error) : null,
        
        // Loading indicator
        state.loading ? DotJS.createElement('div', { className: 'loading' }, 'Loading...') : null,
        
        // Search and filters
        this.renderFilters(state),
        
        // Bulk actions
        state.hasSelectedTodos ? this.renderBulkActions(state) : null,
        
        // Add todo button
        DotJS.createElement('button', {
          className: 'btn btn-primary show-form-btn',
          style: { marginBottom: '1rem' }
        }, state.showForm ? 'Hide Form' : 'Add New Todo'),
        
        // Todo form
        state.showForm ? this.renderTodoForm(state) : null,
        
        // Todo list
        this.renderTodoList(state)
      );
    },

    renderFilters(state) {
      return DotJS.createElement('div', { className: 'filters', style: { marginBottom: '2rem' } },
        // Search box
        DotJS.createElement('div', { className: 'search-box' },
          DotJS.createElement('span', { className: 'search-icon' }, '🔍'),
          DotJS.createElement('input', {
            type: 'text',
            className: 'search-input',
            placeholder: 'Search todos...',
            value: state.searchQuery
          })
        ),
        
        // Filter buttons
        DotJS.createElement('div', { className: 'filter-buttons' },
          DotJS.createElement('button', {
            className: `btn btn-secondary filter-btn ${state.currentFilter === 'all' ? 'active' : ''}`,
            'data-filter': 'all'
          }, 'All'),
          DotJS.createElement('button', {
            className: `btn btn-secondary filter-btn ${state.currentFilter === 'pending' ? 'active' : ''}`,
            'data-filter': 'pending'
          }, 'Pending'),
          DotJS.createElement('button', {
            className: `btn btn-secondary filter-btn ${state.currentFilter === 'completed' ? 'active' : ''}`,
            'data-filter': 'completed'
          }, 'Completed')
        ),
        
        // Category filter
        DotJS.createElement('select', { className: 'category-filter' },
          ...state.categories.map(category =>
            DotJS.createElement('option', {
              value: category,
              selected: category === state.currentCategory
            }, category === 'all' ? 'All Categories' : category)
          )
        ),
        
        // Priority filter
        DotJS.createElement('select', { className: 'priority-filter' },
          DotJS.createElement('option', { value: 'all' }, 'All Priorities'),
          DotJS.createElement('option', { value: 'high', selected: state.currentPriority === 'high' }, 'High'),
          DotJS.createElement('option', { value: 'medium', selected: state.currentPriority === 'medium' }, 'Medium'),
          DotJS.createElement('option', { value: 'low', selected: state.currentPriority === 'low' }, 'Low')
        )
      );
    },

    renderBulkActions(state) {
      return DotJS.createElement('div', { 
        className: 'bulk-actions',
        style: { 
          marginBottom: '1rem', 
          padding: '1rem', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '4px' 
        }
      },
        DotJS.createElement('span', {}, `${state.selectedTodos.length} selected`),
        DotJS.createElement('button', {
          className: 'btn btn-success btn-small bulk-complete',
          style: { marginLeft: '1rem' }
        }, 'Mark Complete'),
        DotJS.createElement('button', {
          className: 'btn btn-danger btn-small bulk-delete',
          style: { marginLeft: '0.5rem' }
        }, 'Delete')
      );
    },

    renderTodoForm(state) {
      return DotJS.createElement('form', { className: 'todo-form' },
        DotJS.createElement('h3', {}, state.editingTodo ? 'Edit Todo' : 'Add New Todo'),
        
        DotJS.createElement('div', { className: 'form-row' },
          DotJS.createElement('div', { className: 'form-group', style: { flex: '2' } },
            DotJS.createElement('label', {}, 'Title'),
            DotJS.createElement('input', {
              type: 'text',
              name: 'title',
              value: state.formData.title,
              required: true
            })
          ),
          DotJS.createElement('div', { className: 'form-group' },
            DotJS.createElement('label', {}, 'Category'),
            DotJS.createElement('input', {
              type: 'text',
              name: 'category',
              value: state.formData.category
            })
          ),
          DotJS.createElement('div', { className: 'form-group' },
            DotJS.createElement('label', {}, 'Priority'),
            DotJS.createElement('select', { name: 'priority' },
              DotJS.createElement('option', { value: 'low', selected: state.formData.priority === 'low' }, 'Low'),
              DotJS.createElement('option', { value: 'medium', selected: state.formData.priority === 'medium' }, 'Medium'),
              DotJS.createElement('option', { value: 'high', selected: state.formData.priority === 'high' }, 'High')
            )
          )
        ),
        
        DotJS.createElement('div', { className: 'form-group' },
          DotJS.createElement('label', {}, 'Description'),
          DotJS.createElement('textarea', {
            name: 'description',
            value: state.formData.description
          })
        ),
        
        DotJS.createElement('div', { className: 'form-actions' },
          DotJS.createElement('button', {
            type: 'submit',
            className: 'btn btn-primary'
          }, state.editingTodo ? 'Update Todo' : 'Add Todo'),
          DotJS.createElement('button', {
            type: 'button',
            className: 'btn btn-secondary cancel-form',
            style: { marginLeft: '0.5rem' }
          }, 'Cancel')
        )
      );
    },

    renderTodoList(state) {
      if (state.filteredTodos.length === 0) {
        return DotJS.createElement('div', { className: 'empty-state' },
          DotJS.createElement('h3', {}, 'No todos found'),
          DotJS.createElement('p', {}, 'Create a new todo to get started!')
        );
      }

      return DotJS.createElement('ul', { className: 'todo-list' },
        ...state.filteredTodos.map(todo => this.renderTodoItem(todo, state))
      );
    },

    renderTodoItem(todo, state) {
      const isSelected = state.selectedTodos.includes(todo.id);
      
      return DotJS.createElement('li', {
        className: `todo-item ${todo.completed ? 'completed' : ''}`,
        key: todo.id
      },
        DotJS.createElement('div', { className: 'todo-header' },
          DotJS.createElement('div', { style: { display: 'flex', alignItems: 'center' } },
            DotJS.createElement('input', {
              type: 'checkbox',
              className: 'select-todo',
              'data-todo-id': todo.id,
              checked: isSelected
            }),
            DotJS.createElement('input', {
              type: 'checkbox',
              className: 'todo-checkbox',
              'data-todo-id': todo.id,
              checked: todo.completed
            }),
            DotJS.createElement('h4', { className: 'todo-title' }, todo.title)
          ),
          DotJS.createElement('div', { className: 'todo-actions' },
            DotJS.createElement('button', {
              className: 'btn btn-small btn-secondary todo-edit',
              'data-todo-id': todo.id
            }, 'Edit'),
            DotJS.createElement('button', {
              className: 'btn btn-small btn-danger todo-delete',
              'data-todo-id': todo.id
            }, 'Delete')
          )
        ),
        
        todo.description ? DotJS.createElement('p', { className: 'todo-description' }, todo.description) : null,
        
        DotJS.createElement('div', { className: 'todo-meta' },
          DotJS.createElement('div', {},
            DotJS.createElement('span', { className: 'todo-category' }, todo.category),
            DotJS.createElement('span', { 
              className: `todo-priority priority-${todo.priority}`,
              style: { marginLeft: '0.5rem' }
            }, todo.priority.toUpperCase())
          ),
          DotJS.createElement('span', { className: 'todo-date' }, 
            new Date(todo.createdAt).toLocaleDateString()
          )
        )
      );
    }
  });

  // Statistics Page Component
  DotJS.components.register('stats-page', {
    mounted() {
      this.subscription = DotJS.state.subscribe('stats', () => this.rerender());
    },

    beforeDestroy() {
      if (this.subscription) {
        this.subscription();
      }
    },

    rerender() {
      if (this.element && this.element.parentNode) {
        const container = this.element.parentNode;
        DotJS.dom.remove(this.element);
        DotJS.components.render(this, container);
      }
    },

    render() {
      const stats = DotJS.state.get('stats');
      
      return DotJS.createElement('main', { className: 'main-content' },
        DotJS.createElement('h2', {}, 'Todo Statistics'),
        
        DotJS.createElement('div', { className: 'stats' },
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.total),
            DotJS.createElement('span', { className: 'stat-label' }, 'Total Todos')
          ),
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.completed),
            DotJS.createElement('span', { className: 'stat-label' }, 'Completed')
          ),
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.pending),
            DotJS.createElement('span', { className: 'stat-label' }, 'Pending')
          ),
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, `${stats.completionRate}%`),
            DotJS.createElement('span', { className: 'stat-label' }, 'Completion Rate')
          )
        ),
        
        DotJS.createElement('h3', {}, 'Priority Distribution'),
        DotJS.createElement('div', { className: 'stats' },
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.priorities.high),
            DotJS.createElement('span', { className: 'stat-label' }, 'High Priority')
          ),
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.priorities.medium),
            DotJS.createElement('span', { className: 'stat-label' }, 'Medium Priority')
          ),
          DotJS.createElement('div', { className: 'stat-card' },
            DotJS.createElement('span', { className: 'stat-number' }, stats.priorities.low),
            DotJS.createElement('span', { className: 'stat-label' }, 'Low Priority')
          )
        )
      );
    }
  });

  // Todo Detail Component
  DotJS.components.register('todo-detail', {
    defaultProps: {
      todoId: null
    },

    mounted(props) {
      this.loadTodo(props.todoId);
    },

    async loadTodo(todoId) {
      try {
        const todos = DotJS.state.get('todos');
        const todo = todos.find(t => t.id === todoId);
        
        if (todo) {
          this.setState({ todo, loading: false });
        } else {
          this.setState({ error: 'Todo not found', loading: false });
        }
      } catch (error) {
        this.setState({ error: error.message, loading: false });
      }
    },

    initialState: {
      todo: null,
      loading: true,
      error: null
    },

    render(props, state) {
      if (state.loading) {
        return DotJS.createElement('div', { className: 'loading' }, 'Loading todo...');
      }

      if (state.error) {
        return DotJS.createElement('div', { className: 'error' }, state.error);
      }

      if (!state.todo) {
        return DotJS.createElement('div', { className: 'error' }, 'Todo not found');
      }

      const todo = state.todo;

      return DotJS.createElement('main', { className: 'main-content' },
        DotJS.createElement('h2', {}, todo.title),
        
        DotJS.createElement('div', { className: 'todo-detail' },
          DotJS.createElement('p', {}, todo.description || 'No description'),
          
          DotJS.createElement('div', { className: 'todo-meta' },
            DotJS.createElement('span', { className: 'todo-category' }, todo.category),
            DotJS.createElement('span', { 
              className: `todo-priority priority-${todo.priority}`,
              style: { marginLeft: '0.5rem' }
            }, todo.priority.toUpperCase()),
            DotJS.createElement('span', { 
              className: `todo-status ${todo.completed ? 'completed' : 'pending'}`,
              style: { marginLeft: '0.5rem' }
            }, todo.completed ? 'Completed' : 'Pending')
          ),
          
          DotJS.createElement('p', {},
            'Created: ', new Date(todo.createdAt).toLocaleString()
          ),
          DotJS.createElement('p', {},
            'Updated: ', new Date(todo.updatedAt).toLocaleString()
          )
        ),
        
        DotJS.createElement('div', { style: { marginTop: '2rem' } },
          DotJS.createElement('button', {
            className: 'btn btn-secondary',
            onClick: () => DotJS.router.navigate('/')
          }, 'Back to List')
        )
      );
    }
  });
}
