# DotJS Todo App Example

This is a comprehensive example application demonstrating all features of the DotJS frontend framework.

## Features Demonstrated

### 🏗️ Framework Features
- **State Management**: Reactive state with automatic UI updates
- **Routing**: Client-side routing with navigation guards
- **Component System**: Reusable components with lifecycle methods
- **Event Handling**: Delegated events and custom event system
- **DOM Manipulation**: Virtual DOM with efficient updates
- **HTTP Client**: Promise-based API communication

### 📱 Application Features
- **Todo Management**: Create, read, update, delete todos
- **Filtering & Search**: Filter by status, category, priority, and search text
- **Bulk Operations**: Select multiple todos for batch operations
- **Statistics**: Real-time statistics and analytics
- **Responsive Design**: Mobile-friendly interface
- **Performance Optimizations**: Lazy loading, caching, debouncing

## Getting Started

### Prerequisites
- Modern web browser with ES6 support
- Python 3.x (for development server) or any HTTP server

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd frontend-framework/example
```

2. Start development server:
```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .

# Or using PHP
php -S localhost:8000
```

3. Open your browser to `http://localhost:8000`

## Project Structure

```
example/
├── index.html              # Main HTML file
├── styles.css              # Application styles
├── mock-api.js             # Mock API for demonstration
├── package.json            # Project configuration
├── README.md               # This file
└── src/
    ├── main.js             # Application entry point
    ├── components/
    │   └── index.js        # Component definitions
    └── services/
        └── todo-service.js # API service layer
```

## Code Examples

### Component Definition

```javascript
// Simple function component
const Greeting = (props) => {
  return DotJS.createElement('h1', {}, `Hello, ${props.name}!`);
};

// Object component with lifecycle
DotJS.components.register('counter', {
  initialState: { count: 0 },
  
  mounted() {
    console.log('Counter mounted');
  },
  
  render(props, state) {
    return DotJS.createElement('div', {},
      DotJS.createElement('span', {}, `Count: ${state.count}`),
      DotJS.createElement('button', {
        onClick: () => this.increment()
      }, 'Increment')
    );
  },
  
  increment() {
    DotJS.components.setState(this, {
      count: this.state.count + 1
    });
  }
});
```

### State Management

```javascript
// Set state
DotJS.state.set('todos', []);

// Subscribe to changes
DotJS.state.subscribe('todos', (newTodos, oldTodos) => {
  console.log('Todos updated:', newTodos.length);
});

// Computed properties
DotJS.state.computed('completedCount', ['todos'], (todos) => {
  return todos.filter(todo => todo.completed).length;
});

// Reactive object
const reactive = DotJS.state.reactive({
  user: { name: 'John' },
  settings: { theme: 'dark' }
});
```

### Event Handling

```javascript
// Delegated events
DotJS.events.on('.todo-item', 'click', (e) => {
  console.log('Todo clicked:', e.target);
});

// Form handling
DotJS.events.handleForm('.todo-form', (data, e, form) => {
  console.log('Form submitted:', data);
});

// Custom events
DotJS.events.trigger('.notification', 'todo:created', {
  id: 123,
  title: 'New Todo'
});
```

### HTTP Requests

```javascript
// GET request
const todos = await DotJS.http.get('/api/todos');

// POST with data
const newTodo = await DotJS.http.post('/api/todos', {
  title: 'Learn DotJS',
  completed: false
});

// Request with caching
const stats = await DotJS.http.get('/api/stats', {
  cache: true,
  cacheTimeout: 60000
});
```

### Routing

```javascript
// Define routes
DotJS.router.addRoutes({
  '/': renderHome,
  '/todos/:id': renderTodoDetail,
  '/category/:name': renderCategory,
  '*': render404
});

// Navigate programmatically
DotJS.router.navigate('/todos/123');

// Navigation guards
DotJS.router.beforeEach((to, from) => {
  console.log(`Navigating to ${to}`);
});
```

## Features in Detail

### State Management
- **Reactive Updates**: UI automatically updates when state changes
- **Computed Properties**: Derived state that updates automatically
- **Subscriptions**: Listen to specific state changes
- **Proxy Objects**: Reactive objects with natural syntax

### Component System
- **Function Components**: Simple, stateless components
- **Object Components**: Components with lifecycle methods and local state
- **Props & State**: Component properties and internal state
- **Lifecycle Methods**: mounted, beforeDestroy, etc.

### Event System
- **Event Delegation**: Efficient event handling for dynamic content
- **Custom Events**: Trigger and listen for custom application events
- **Debouncing/Throttling**: Built-in performance optimizations
- **Form Handling**: Simplified form submission handling

### HTTP Client
- **Promise-based**: Modern async/await support
- **Interceptors**: Request/response middleware
- **Caching**: Automatic response caching
- **File Upload**: Built-in file upload support

### Performance Features
- **Virtual DOM**: Efficient DOM updates
- **Event Delegation**: Reduced memory usage
- **Lazy Loading**: Load components on demand
- **Caching**: HTTP response caching
- **Debouncing**: Input debouncing for search

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## API Documentation

### State API
- `state.set(key, value)` - Set state value
- `state.get(key)` - Get state value
- `state.subscribe(key, callback)` - Subscribe to changes
- `state.computed(key, deps, fn)` - Create computed property

### Component API
- `components.register(name, definition)` - Register component
- `components.create(name, props)` - Create instance
- `components.render(instance, container)` - Render component

### Router API
- `router.navigate(path)` - Navigate to path
- `router.addRoute(path, handler)` - Add route
- `router.beforeEach(hook)` - Add navigation guard

### Events API
- `events.on(selector, event, handler)` - Add event listener
- `events.trigger(element, event, data)` - Trigger custom event
- `events.debounce(fn, delay)` - Create debounced function

### HTTP API
- `http.get/post/put/delete(url, data, options)` - HTTP methods
- `http.setBaseURL(url)` - Set base URL
- `http.addRequestInterceptor(fn)` - Add request interceptor

## Contributing

Feel free to:
- Add new features to the example
- Improve the UI/UX
- Add more components
- Enhance performance
- Write tests

## License

MIT License - see the main project for details.
