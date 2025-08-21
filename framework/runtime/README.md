# Frontend Framework Documentation

## Overview

This framework is a lightweight and simple front-end JavaScript framework that is designed to provide:
- Less amount of boilerplate
- Routing with URL
- Simple state management
- HTTP requests
- DOM Manipulation
- Event Handling

## Getting started

You can use the framework by importing them from the dist folder:

```JavaScript
import { 
  createApp, h, hFragment,
  initializeGlobalState, getGlobalState, setGlobalKey, createStore,
  createRouter, routerView,
  httpGet, httpPost, delegate,
  defineComponent, defineFormComponent
} from '../../framework/runtime/dist/frontend-framework.js';
```

A minimal example to get started on a project with a basic counter:

```JavaScript
import { createApp, h } from '../../framework/runtime/dist/frontend-framework.js';

createApp({
    state: { localClicks: 0 },
    reducers: {
        add: (state, amount) => ({
            ...state,
            localClicks: state.localClicks + amount,
        })
    },
    view: (local, emit) =>
        h('div', { style: { padding: '20px' } }, [
            h('h1', {}, [`Count: ${local.localClicks}`]),
            h('button', { on: { click: () => emit('add', 1) } }, ['Add 1'])
        ])
}).mount(document.body);
```

## Core Features

1. Element creation

```JavaScript
    h('div', {}, [
        h('h1', {}, ['Hello World']),
    ]);
```

2. Fragments

```JavaScript
    hFragment(
      h('li', {}, ['Item 1']),
      h('li', {}, ['Item 2']),
    );
```

3. State management

Local state
```JavaScript
    state: { localClicks: 0 }
```

Global state
```JavaScript
    initializeGlobalState({ theme: 'light' });

    setGlobalKey('theme', g.theme === 'light' ? 'dark' : 'light'),
```

createStore
```JavaScript
    const store = createStore({ todos: [] });

    store.subscribe(state => console.log("Updated:", state));
    store.setState({ todos: ['Eat'] });
```

4. Routing

```JavaScript
function Nav(router) {
  const Link = (to, label) => h('a', { href: '#'+to, on: { click: navigate(router,to) } }, [label]);
  return h('nav', {}, [
    Link('/', 'Home'),
    Link('/todos', 'Todos'),
  ]);
}

function navigate(router, to) { return (e) => { e.preventDefault(); router.push(to); }; }

const routes = [
  { path: '/', view: () => Card({ title: 'Welcome' }, [
      h('p', {}, ['Shared Count: ', String(getGlobalState().sharedCount)]),
      Button({ 
        onClick: () => setGlobalKey('sharedCount', getGlobalState().sharedCount + 1),
        variant: 'primary'
      }, ['Increment Shared'])
  ])},
  { path: '*', view: () => Card({ title: 'Page Not Found' }, [
      h('p', {}, ['The requested page could not be found.'])
  ])}
];

const router = createRouter(routes, { mode: 'hash' });
router.start();
```

5. HTTP requests

```JavaScript
async function testGet() {
  try {
    const response = await httpGet('https://jsonplaceholder.typicode.com/posts/1');
    setGlobalKey('httpData', { type: 'GET', data: response.data });
  } catch (error) {
    setGlobalKey('httpData', { type: 'GET Error', data: { message: error.message } });
  }
}
```

6. Event delegation

```JavaScript
    delegate(document.body, 'click', 'button', e => {
      alert(`You clicked: ${e.target.textContent}`);
    });
```

7. Components

```JavaScript
    const Button = defineComponent(({ emit }) =>
      h('button', { on: { click: () => emit('pressed') } }, ['Click Me'])
    );
```

## Best Practices

- Use reusable components
- Define routes in a single place
- Store shared state globally, local state for isolated things
- Prefer event delegation for lists or dynamic elements

## Further Documentation

Additional guides are in `docs/`:

- `quick-start.md` – concise setup & common tasks
- `architecture.md` – design & internals overview
- `api-reference.md` – complete exported API surface
- `features.md` – feature patterns & recipes