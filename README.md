# DotJS Frontend Framework

A lightweight, modern frontend framework for building dynamic user interfaces with JavaScript. Built from scratch without external dependencies, DotJS provides all the essential tools for creating interactive web applications.

## 🚀 Features

- **🔄 Reactive State Management** - Automatic UI updates with computed properties
- **🛣️ Client-Side Routing** - SPA navigation with parameterized routes
- **🧩 Component Architecture** - Reusable components with lifecycle methods
- **⚡ Event System** - Efficient event delegation and custom events
- **🌐 HTTP Client** - Promise-based requests with interceptors and caching
- **📱 Virtual DOM** - Efficient DOM manipulation and updates
- **🎯 Performance Optimized** - Lazy loading, caching, and optimizations
- **📦 Zero Dependencies** - Pure JavaScript implementation

## 📁 Project Structure

```
frontend-framework/
├── framework/           # Core DotJS framework
│   ├── src/            # Framework source code
│   ├── dist/           # Built framework files
│   ├── README.md       # Framework documentation
│   └── package.json    # Framework package config
├── example/            # Complete todo app example
│   ├── src/           # Example application code
│   ├── index.html     # Example HTML entry point
│   ├── styles.css     # Example application styles
│   └── README.md      # Example documentation
└── README.md          # This file
```

## 🏗️ Framework Architecture

DotJS is built with six core modules:

### 1. State Manager (`state.js`)
- Reactive state with automatic UI updates
- Computed properties that update automatically
- Subscription system for state changes
- Proxy-based reactive objects

### 2. Router (`router.js`)
- Client-side routing with history management
- Parameterized routes (`/users/:id`)
- Navigation guards (beforeEach, afterEach)
- Query parameter parsing

### 3. Event Manager (`events.js`)
- Event delegation for efficient handling
- Custom event system
- Debouncing and throttling utilities
- Form handling helpers

### 4. DOM Manager (`dom.js`)
- Virtual DOM implementation
- Efficient DOM manipulation
- List rendering with keys
- Animation utilities

### 5. Component Manager (`components.js`)
- Reusable component architecture
- Lifecycle methods (mounted, beforeDestroy)
- Props and state management
- Higher-order components and mixins

### 6. HTTP Client (`http.js`)
- Promise-based HTTP requests
- Request/response interceptors
- Automatic caching system
- File upload/download support

## 🚀 Quick Start

### 1. Framework Setup

```javascript
import DotJS from './framework/src/index.js';

// Create application
const app = DotJS.createApp({
  routes: {
    '/': () => renderHome(),
    '/users/:id': (route) => renderUser(route.params.id)
  }
});

// Mount to DOM
app.mount('#app');
```

### 2. State Management

```javascript
// Set reactive state
DotJS.state.set('count', 0);
DotJS.state.set('user', { name: 'John', email: 'john@example.com' });

// Subscribe to changes
DotJS.state.subscribe('count', (newValue, oldValue) => {
  console.log(`Count: ${oldValue} → ${newValue}`);
});

// Computed properties
DotJS.state.computed('doubleCount', ['count'], (count) => count * 2);
```

### 3. Component Creation

```javascript
// Register component
DotJS.components.register('user-card', {
  defaultProps: { theme: 'light' },
  
  render(props) {
    return DotJS.createElement('div', {
      className: `user-card ${props.theme}`
    },
      DotJS.createElement('h3', {}, props.user.name),
      DotJS.createElement('p', {}, props.user.email)
    );
  }
});

// Use component
const userCard = DotJS.components.create('user-card', {
  user: { name: 'Jane', email: 'jane@example.com' },
  theme: 'dark'
});
DotJS.components.render(userCard, container);
```

### 4. Event Handling

```javascript
// Delegated events
DotJS.events.on('.button', 'click', (e) => {
  console.log('Button clicked!');
});

// Form handling
DotJS.events.handleForm('.contact-form', (data, e, form) => {
  console.log('Form data:', data);
});

// Custom events
DotJS.events.trigger('.notification', 'user:login', { userId: 123 });
```

### 5. HTTP Requests

```javascript
// Configure base URL
DotJS.http.setBaseURL('https://api.example.com');

// Make requests
const users = await DotJS.http.get('/users');
const newUser = await DotJS.http.post('/users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// With caching
const stats = await DotJS.http.get('/stats', {
  cache: true,
  cacheTimeout: 60000
});
```

## 📖 Documentation

- **[Framework Documentation](framework/README.md)** - Complete API reference and guides
- **[Example Application](example/README.md)** - Todo app demonstrating all features

## 🎯 Example Application

The included todo application demonstrates all framework features:

- ✅ Complete CRUD operations
- 🔍 Search and filtering
- 📊 Real-time statistics
- 🎨 Responsive design
- ⚡ Performance optimizations
- 🔄 State management
- 🛣️ Multiple routes
- 📱 Mobile-friendly

### Running the Example

```bash
cd example
python -m http.server 8000
# Open http://localhost:8000
```

## 🏗️ Building the Framework

```bash
cd framework
npm install
npm run build
```

This creates optimized builds in the `dist/` directory:
- `dotjs.js` - ES module version
- `dotjs.min.js` - Minified ES module
- `dotjs.umd.js` - UMD version for browsers
- `dotjs.umd.min.js` - Minified UMD version

## 🔧 Development

### Framework Development

```bash
cd framework
npm run dev  # Watch mode for development
npm run build  # Production build
```

### Example Development

```bash
cd example
npm run dev  # Start development server
```

## 🎯 Key Features Demonstrated

### State Management
```javascript
// Reactive state updates
DotJS.state.set('todos', [...todos, newTodo]);

// Computed properties
DotJS.state.computed('completedCount', ['todos'], (todos) => 
  todos.filter(t => t.completed).length
);
```

### Component Lifecycle
```javascript
DotJS.components.register('todo-list', {
  mounted() {
    console.log('Component mounted');
  },
  
  beforeDestroy() {
    this.cleanup();
  }
});
```

### Routing with Parameters
```javascript
DotJS.router.addRoutes({
  '/todos/:id': (route) => {
    const todoId = route.params.id;
    const sortBy = route.query.sort;
    renderTodoDetail(todoId, sortBy);
  }
});
```

### Performance Optimizations
```javascript
// Debounced search
DotJS.events.handleInput('.search', (value) => {
  performSearch(value);
}, { debounce: 300 });

// Cached requests
await DotJS.http.get('/api/data', { cache: true });

// Lazy component loading
DotJS.components.lazy('heavy-component', () =>
  import('./heavy-component.js')
);
```

## 🌟 Advanced Features

### HTTP Interceptors
```javascript
DotJS.http.addRequestInterceptor(async (config) => {
  config.headers.Authorization = `Bearer ${getToken()}`;
  return config;
});

DotJS.http.addResponseInterceptor(async (response) => {
  if (response.status === 401) {
    await refreshToken();
  }
  return response;
});
```

### Higher-Order Components
```javascript
const withLoading = DotJS.components.hoc((Component) => ({
  ...Component,
  render(props, state) {
    if (state.loading) {
      return DotJS.createElement('div', {}, 'Loading...');
    }
    return Component.render.call(this, props, state);
  }
}));
```

### Custom Events
```javascript
// Listen for events
DotJS.events.listen('todo:created', (e) => {
  showNotification(`Todo "${e.detail.title}" created!`);
});

// Trigger events
DotJS.events.trigger(document, 'todo:created', {
  id: 123,
  title: 'New Todo'
});
```

## 🔒 Browser Compatibility

- **Chrome** 60+
- **Firefox** 55+
- **Safari** 12+
- **Edge** 79+

Modern browsers with ES6+ support required.

## 🤝 Contributing

This framework is designed to be educational and extensible. Contributions welcome:

1. **Add Features** - Enhance the framework capabilities
2. **Improve Performance** - Optimize existing functionality
3. **Write Tests** - Add comprehensive test coverage
4. **Documentation** - Improve guides and examples
5. **Examples** - Create additional demo applications

## 📝 Design Principles

1. **Simplicity** - Easy to learn and understand
2. **Performance** - Lightweight and fast
3. **Flexibility** - Extensible and customizable
4. **Modern** - Uses latest JavaScript features
5. **Educational** - Clear, readable code structure

## 🎓 Learning Objectives

This project demonstrates:

- ✅ **Framework Architecture** - How frontend frameworks are structured
- ✅ **State Management** - Reactive programming concepts
- ✅ **Virtual DOM** - Efficient DOM manipulation techniques
- ✅ **Component Systems** - Reusable UI component patterns
- ✅ **Routing** - Client-side navigation implementation
- ✅ **Event Systems** - Efficient event handling strategies
- ✅ **HTTP Clients** - API communication patterns
- ✅ **Performance** - Optimization techniques and best practices

## 📊 Performance Features

- **Virtual DOM** with efficient diffing
- **Event delegation** for memory efficiency
- **Request caching** with TTL
- **Debounced inputs** for reduced API calls
- **Lazy loading** for code splitting
- **Batch DOM updates** for smooth animations

## 🛠️ Technical Stack

- **Pure JavaScript** (ES6+)
- **No external dependencies**
- **Module-based architecture**
- **Promise-based async operations**
- **Proxy-based reactivity**
- **Custom event system**

## 📄 License

MIT License - Feel free to use this framework for learning, teaching, or building applications.

---

**Happy coding with DotJS! 🎉**
