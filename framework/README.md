# DotJS Framework

A lightweight, modern frontend framework for building dynamic user interfaces with JavaScript.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Features](#features)
  - [State Management](#state-management)
  - [Routing](#routing)
  - [Event Handling](#event-handling)
  - [DOM Manipulation](#dom-manipulation)
  - [Components](#components)
  - [HTTP Client](#http-client)
- [API Reference](#api-reference)
- [Best Practices](#best-practices)
- [Examples](#examples)

## Overview

DotJS is a modern frontend framework that provides all the essential tools for building interactive web applications. It features reactive state management, declarative component architecture, client-side routing, and a powerful HTTP client - all in a lightweight package with no external dependencies.

### Design Principles

- **Simplicity**: Easy to learn and use
- **Performance**: Lightweight and fast
- **Flexibility**: Extensible and customizable
- **Modern**: Uses latest JavaScript features
- **Reactive**: Automatic UI updates on state changes

## Architecture

DotJS follows a modular architecture with six core modules:

1. **State Manager**: Handles reactive state with automatic UI updates
2. **Router**: Client-side routing with history management
3. **Event Manager**: Event delegation and custom event system
4. **DOM Manager**: Virtual DOM and efficient DOM manipulation
5. **Component Manager**: Reusable component architecture
6. **HTTP Client**: Promise-based HTTP requests with interceptors

## Installation

Since DotJS is a custom framework, you can include it directly in your project:

1. Copy the `src` folder to your project
2. Import the framework in your main JavaScript file:

```javascript
import DotJS from './src/index.js';
```

### Development Setup

For development, you can use the included build configuration:

```bash
# Install development dependencies
npm install

# Build the framework
npm run build

# Development mode with file watching
npm run dev
```

## Getting Started

### Basic Setup

```javascript
import DotJS from './dotjs/src/index.js';

// Create application
const app = DotJS.createApp({
  routes: {
    '/': () => renderHome(),
    '/about': () => renderAbout(),
    '/users/:id': (route) => renderUser(route.params.id)
  }
});

// Mount to DOM
app.mount('#app');

// Initialize state
app.state.set('message', 'Hello, DotJS!');
```

### Creating Your First Component

```javascript
// Register a component
app.component('hello-world', {
  defaultProps: {
    name: 'World'
  },
  
  render(props) {
    return DotJS.createElement('div', {
      className: 'hello-component'
    }, `Hello, ${props.name}!`);
  }
});

// Use the component
const instance = DotJS.components.create('hello-world', { name: 'DotJS' });
DotJS.components.render(instance, document.getElementById('container'));
```

## Features

### State Management

DotJS provides a reactive state management system that automatically updates the UI when state changes.

#### Basic Usage

```javascript
// Set state
DotJS.state.set('count', 0);
DotJS.state.set('user', { name: 'John', email: 'john@example.com' });

// Get state
const count = DotJS.state.get('count');
const user = DotJS.state.get('user');

// Update multiple values
DotJS.state.update({
  count: 1,
  message: 'Updated!'
});
```

#### Reactive Updates

```javascript
// Subscribe to state changes
const unsubscribe = DotJS.state.subscribe('count', (newValue, oldValue) => {
  console.log(`Count changed from ${oldValue} to ${newValue}`);
});

// Computed properties
DotJS.state.computed('doubleCount', ['count'], (count) => count * 2);

// Reactive object
const reactive = DotJS.state.reactive({
  todos: [],
  filter: 'all'
});

reactive.todos.push({ text: 'Learn DotJS', done: false });
```

#### Advanced Features

```javascript
// Subscribe to multiple keys
DotJS.state.subscribeMultiple(['user', 'settings'], (newValue, oldValue, key) => {
  console.log(`${key} changed`);
});

// Wildcard subscription
DotJS.state.subscribe('*', (newValue, oldValue, key) => {
  console.log(`Any state changed: ${key}`);
});
```

### Routing

Client-side routing with automatic history management and parameterized routes.

#### Basic Routing

```javascript
// Add routes
DotJS.router.addRoutes({
  '/': renderHome,
  '/about': renderAbout,
  '/contact': renderContact,
  '/users/:id': renderUser,
  '/posts/:category/:slug': renderPost,
  '*': render404  // Catch-all route
});

// Navigate programmatically
DotJS.router.navigate('/users/123');
DotJS.router.back();
DotJS.router.forward();
DotJS.router.replace('/new-path');
```

#### Route Parameters and Query

```javascript
// Route handler with parameters
function renderUser(route) {
  const userId = route.params.id;
  const sortBy = route.query.sort || 'name';
  
  // Render user page
}

// Get current route info
const currentRoute = DotJS.router.getCurrentRoute();
const params = DotJS.router.getParams();
const query = DotJS.router.getQuery();
```

#### Navigation Guards

```javascript
// Before navigation hook
DotJS.router.beforeEach((to, from) => {
  if (to === '/admin' && !isAuthenticated()) {
    DotJS.router.navigate('/login');
    return false; // Cancel navigation
  }
});

// After navigation hook
DotJS.router.afterEach((to, from) => {
  // Analytics, scroll to top, etc.
  window.scrollTo(0, 0);
});
```

### Event Handling

Powerful event system with delegation and custom events.

#### Event Delegation

```javascript
// Register delegated event listeners
DotJS.events.on('.button', 'click', (e) => {
  console.log('Button clicked:', e.target);
});

DotJS.events.on('form', 'submit', (e) => {
  e.preventDefault();
  // Handle form submission
}, { preventDefault: true });

// Input handling with debouncing
DotJS.events.handleInput('.search', (value, name, e) => {
  performSearch(value);
}, { debounce: 300 });
```

#### Custom Events

```javascript
// Listen for custom events
DotJS.events.listen('user:login', (e) => {
  console.log('User logged in:', e.detail);
});

// Trigger custom events
DotJS.events.trigger('.user-panel', 'user:login', {
  userId: 123,
  username: 'john'
});
```

#### Advanced Event Handling

```javascript
// Throttled scroll handler
const throttledScroll = DotJS.events.throttle(() => {
  // Handle scroll
}, 100);

// Debounced resize handler
const debouncedResize = DotJS.events.debounce(() => {
  // Handle resize
}, 250);

// Form handling
DotJS.events.handleForm('#contact-form', (data, e, form) => {
  console.log('Form data:', data);
  // data = { name: 'John', email: 'john@example.com', ... }
});
```

### DOM Manipulation

Virtual DOM with efficient updates and rich manipulation methods.

#### Creating Elements

```javascript
// Create virtual elements
const button = DotJS.createElement('button', {
  className: 'btn btn-primary',
  onClick: () => console.log('Clicked!'),
  style: { backgroundColor: 'blue' }
}, 'Click Me');

const list = DotJS.createElement('ul', { className: 'todo-list' },
  DotJS.createElement('li', {}, 'Item 1'),
  DotJS.createElement('li', {}, 'Item 2')
);

// Render to DOM
DotJS.render(button, document.getElementById('container'));
```

#### DOM Queries and Manipulation

```javascript
// Find elements
const element = DotJS.dom.find('.my-element');
const elements = DotJS.dom.findAll('.my-elements');

// Manipulate classes
DotJS.dom.addClass('.element', 'active');
DotJS.dom.removeClass('.element', 'hidden');
DotJS.dom.toggleClass('.element', 'selected');

// Set content
DotJS.dom.setContent('.container', 'New content');
DotJS.dom.append('.container', DotJS.createElement('p', {}, 'Appended'));

// Remove elements
DotJS.dom.remove('.to-remove');
```

#### List Rendering

```javascript
// Render arrays efficiently
const todos = [
  { id: 1, text: 'Learn DotJS', done: false },
  { id: 2, text: 'Build an app', done: true }
];

DotJS.dom.renderList(
  todos,
  (todo, index) => DotJS.createElement('li', {
    className: todo.done ? 'done' : 'pending'
  }, todo.text),
  document.getElementById('todo-list'),
  (todo) => todo.id  // Key function for efficient updates
);
```

#### Animations

```javascript
// Animate element properties
DotJS.dom.animate('.modal', [
  { opacity: 0, transform: 'scale(0.8)' },
  { opacity: 1, transform: 'scale(1)' }
], 300, 'ease-out').then(() => {
  console.log('Animation complete');
});
```

### Components

Reusable component architecture with lifecycle methods and state management.

#### Function Components

```javascript
// Simple function component
const Greeting = (props) => {
  return DotJS.createElement('h1', {}, `Hello, ${props.name}!`);
};

// Register component
DotJS.components.register('greeting', Greeting);

// Create and render
const instance = DotJS.components.create('greeting', { name: 'World' });
DotJS.components.render(instance, container);
```

#### Object Components with Lifecycle

```javascript
// Component with lifecycle methods
DotJS.components.register('counter', {
  initialState: { count: 0 },
  
  defaultProps: {
    step: 1
  },
  
  mounted(props, state) {
    console.log('Counter mounted');
  },
  
  render(props, state) {
    return DotJS.createElement('div', { className: 'counter' },
      DotJS.createElement('span', {}, `Count: ${state.count}`),
      DotJS.createElement('button', {
        onClick: () => this.increment()
      }, `+${props.step}`)
    );
  },
  
  increment() {
    DotJS.components.setState(this, {
      count: this.state.count + this.props.step
    });
  },
  
  beforeDestroy() {
    console.log('Counter being destroyed');
  }
});
```

#### Component State and Props

```javascript
// Create component instance
const counter = DotJS.components.create('counter', { step: 2 });

// Update props
DotJS.components.updateProps(counter, { step: 5 });

// Update state
DotJS.components.setState(counter, { count: 10 });

// Subscribe to global state
DotJS.components.subscribeToState(counter, 'theme', function(newTheme) {
  // Update component when theme changes
  this.updateAppearance(newTheme);
});
```

#### Advanced Component Features

```javascript
// Higher-Order Component
const withLogging = DotJS.components.hoc((WrappedComponent) => ({
  ...WrappedComponent,
  mounted(...args) {
    console.log('Component mounted:', this.name);
    if (WrappedComponent.mounted) {
      WrappedComponent.mounted.apply(this, args);
    }
  }
}));

// Apply HOC
const LoggedCounter = withLogging('counter');

// Mixins
const clickableMixin = DotJS.components.mixin({
  handleClick(e) {
    console.log('Clicked:', this.name);
  }
});

// Lazy loading
DotJS.components.lazy('heavy-component', () =>
  import('./components/heavy-component.js')
);
```

### HTTP Client

Promise-based HTTP client with interceptors, caching, and request/response handling.

#### Basic Usage

```javascript
// GET request
const response = await DotJS.http.get('/api/users');
console.log(response.data);

// POST request
const newUser = await DotJS.http.post('/api/users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Other methods
await DotJS.http.put('/api/users/123', userData);
await DotJS.http.patch('/api/users/123', { name: 'Jane' });
await DotJS.http.delete('/api/users/123');
```

#### Configuration

```javascript
// Set base URL
DotJS.http.setBaseURL('https://api.example.com');

// Set default headers
DotJS.http.setHeaders({
  'Authorization': 'Bearer ' + token,
  'X-API-Key': 'your-api-key'
});
```

#### Interceptors

```javascript
// Request interceptor
DotJS.http.addRequestInterceptor(async (config) => {
  // Add auth token
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
DotJS.http.addResponseInterceptor(async (response) => {
  // Log all responses
  console.log('Response:', response.status, response.url);
  
  // Handle token refresh
  if (response.status === 401) {
    await refreshToken();
    // Retry original request
  }
  
  return response;
});
```

#### File Uploads and Downloads

```javascript
// Upload files
const fileInput = document.getElementById('file-input');
const files = fileInput.files;

await DotJS.http.upload('/api/upload', files, {
  data: { userId: 123 }
});

// Download files
await DotJS.http.download('/api/files/report.pdf', 'monthly-report.pdf');
```

#### Advanced Features

```javascript
// Concurrent requests
const [users, posts, comments] = await DotJS.http.all([
  '/api/users',
  ['POST', '/api/posts', { title: 'New Post' }],
  { method: 'GET', url: '/api/comments', cache: true }
]);

// Request with retry
const data = await DotJS.http.retry(
  () => DotJS.http.get('/api/unreliable-endpoint'),
  3,  // max retries
  1000  // delay
);

// Request cancellation
const cancelToken = DotJS.http.createCancelToken();
const request = DotJS.http.get('/api/data', {
  signal: cancelToken.signal
});

// Cancel the request
cancelToken.abort();

// Request queue
const queue = DotJS.http.createQueue(3); // max 3 concurrent requests
const result = await queue.add(() => DotJS.http.get('/api/data'));
```

## API Reference

### DotJS Core

- `DotJS.createApp(config)` - Create application instance
- `DotJS.createElement(tag, props, ...children)` - Create virtual element
- `DotJS.render(element, container)` - Render element to DOM

### State Management

- `state.set(key, value)` - Set state value
- `state.get(key)` - Get state value
- `state.update(object)` - Update multiple values
- `state.subscribe(key, callback)` - Subscribe to changes
- `state.computed(key, deps, fn)` - Create computed property
- `state.reactive(object)` - Create reactive proxy

### Routing

- `router.navigate(path)` - Navigate to path
- `router.addRoute(path, handler)` - Add single route
- `router.beforeEach(hook)` - Add navigation guard
- `router.getCurrentRoute()` - Get current route info

### Events

- `events.on(selector, event, handler)` - Add delegated listener
- `events.trigger(element, event, data)` - Trigger custom event
- `events.throttle(fn, delay)` - Create throttled function
- `events.debounce(fn, delay)` - Create debounced function

### DOM

- `dom.find(selector)` - Find single element
- `dom.findAll(selector)` - Find multiple elements
- `dom.addClass/removeClass/toggleClass()` - Manipulate classes
- `dom.setContent(element, content)` - Set element content
- `dom.animate(element, keyframes, duration)` - Animate element

### Components

- `components.register(name, definition)` - Register component
- `components.create(name, props)` - Create instance
- `components.render(instance, container)` - Render component
- `components.setState(instance, updates)` - Update state

### HTTP

- `http.get/post/put/patch/delete()` - HTTP methods
- `http.setBaseURL(url)` - Set base URL
- `http.addRequestInterceptor(fn)` - Add request interceptor
- `http.upload(url, files)` - Upload files
- `http.all(requests)` - Concurrent requests

## Best Practices

### Component Design

1. **Keep components small and focused** - Each component should have a single responsibility
2. **Use descriptive names** - Component names should clearly indicate their purpose
3. **Minimize state** - Only store what's necessary in component state
4. **Favor composition over inheritance** - Use mixins and HOCs for shared functionality

```javascript
// Good: Small, focused component
DotJS.components.register('user-avatar', {
  defaultProps: { size: 'medium' },
  render(props) {
    return DotJS.createElement('img', {
      className: `avatar avatar-${props.size}`,
      src: props.user.avatar,
      alt: props.user.name
    });
  }
});

// Good: Composition
const UserCard = (props) => [
  DotJS.components.create('user-avatar', { user: props.user }),
  DotJS.createElement('div', { className: 'user-info' },
    DotJS.createElement('h3', {}, props.user.name),
    DotJS.createElement('p', {}, props.user.email)
  )
];
```

### State Management

1. **Centralize global state** - Keep shared state in the global state manager
2. **Use computed properties** - Derive state rather than storing redundant data
3. **Minimize subscriptions** - Only subscribe to state changes when necessary
4. **Structure state logically** - Group related data together

```javascript
// Good: Structured state
DotJS.state.update({
  user: {
    id: 1,
    name: 'John',
    preferences: {
      theme: 'dark',
      language: 'en'
    }
  },
  ui: {
    loading: false,
    activeRoute: '/',
    sidebarOpen: false
  }
});

// Good: Computed property
DotJS.state.computed('isAuthenticated', ['user'], (user) => !!user?.id);
```

### Performance

1. **Use event delegation** - Avoid adding many individual event listeners
2. **Batch DOM updates** - Group multiple changes together
3. **Implement lazy loading** - Load components only when needed
4. **Cache HTTP requests** - Avoid redundant API calls

```javascript
// Good: Event delegation
DotJS.events.on('.todo-item .toggle', 'click', handleToggle);

// Good: Batched updates
DotJS.dom.batch(() => {
  todos.forEach(todo => {
    const item = createTodoItem(todo);
    DotJS.dom.append('.todo-list', item);
  });
});

// Good: Caching
await DotJS.http.get('/api/users', { cache: true, cacheTimeout: 300000 });
```

### Error Handling

1. **Handle async errors** - Always catch promise rejections
2. **Validate props** - Check component props for expected types
3. **Provide fallbacks** - Have default behavior for error states
4. **Log errors appropriately** - Include context for debugging

```javascript
// Good: Error handling
try {
  const users = await DotJS.http.get('/api/users');
  renderUsers(users.data);
} catch (error) {
  console.error('Failed to load users:', error);
  renderError('Unable to load users. Please try again.');
}

// Good: Component validation
const UserList = (props) => {
  if (!Array.isArray(props.users)) {
    console.warn('UserList: users prop must be an array');
    return DotJS.createElement('div', {}, 'No users available');
  }
  
  return DotJS.createElement('ul', {},
    ...props.users.map(user => 
      DotJS.createElement('li', { key: user.id }, user.name)
    )
  );
};
```

## Examples

See the `example` directory for a complete Todo application demonstrating all framework features.

The example includes:
- Component-based architecture
- State management with reactivity
- Client-side routing
- Event handling
- HTTP requests
- Performance optimizations

---

## Contributing

This framework is designed to be educational and extensible. Feel free to:

- Add new features
- Improve performance
- Enhance documentation
- Create additional examples

## License

MIT License - feel free to use in your projects!
