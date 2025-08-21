import { 
  createApp, h, hFragment,
  initializeGlobalState, getGlobalState, setGlobalKey, createStore,
  createRouter, routerView,
  httpGet, httpPost, delegate,
  defineComponent, defineFormComponent
} from '../../framework/runtime/dist/frontend-framework.js';
import { httpDelete, httpPut } from '../../framework/runtime/src/http.js';

initializeGlobalState({ theme: 'light', sharedCount: 0, todos: [], httpData: null });

const mockDB = { todos: [{ id: 1, text: 'Initial item'}] };
async function apiListTodos() { return { status: 200, data: mockDB.todos.slice() }; }
async function apiAddTodo(text) { const t = { id: Date.now(), text }; mockDB.todos.push(t); return { status: 201, data: t }; }

if (!getGlobalState().todos.length) {
  apiListTodos().then(res => setGlobalKey('todos', res.data));
}

const Button = defineComponent((props, children) => {
  const { onClick, variant = 'default', ...otherProps } = props;
  const classes = ['btn'];
  if (variant === 'primary') classes.push('btn-primary');
  if (variant === 'danger') classes.push('btn-danger');
  
  return h('button', {
    class: classes,
    on: { click: onClick },
    ...otherProps
  }, children);
});

const Card = defineComponent((props, children) => {
  const { title, ...otherProps } = props;
  
  const content = [];
  if (title) {
    content.push(h('h3', { class: 'card-title' }, [title]));
  }
  content.push(...children);
  
  return h('div', {
    class: 'card',
    ...otherProps
  }, content);
});

const TodoForm = defineFormComponent({
  fields: [
    { name: 'text', placeholder: 'New todo item...', required: true }
  ],
  onSubmit: async (data, e) => {
    if (!data.text?.trim()) return;
    const res = await apiAddTodo(data.text.trim());
    setGlobalKey('todos', [...getGlobalState().todos, res.data]);
    e.target.reset();
  }
});

function Nav(router) {
  const Link = (to, label) => h('a', { href: '#'+to, on: { click: navigate(router,to) } }, [label]);
  return h('nav', { style: { padding: '10px', background: '#f5f5f5' } }, [
    Link('/', 'Home'),
    Link('/todos', 'Todos'),
    Link('/user/42', 'User 42'),
    Link('/http', 'HTTP'),
    Link('/performance', 'Performance'),
    Link('/settings', 'Settings')
  ]);
}

function navigate(router, to) { return (e) => { router.push(to); }; }

const routes = [
  { path: '/', view: () => Card({ title: 'Welcome' }, [
      h('p', {}, ['Shared Count: ', String(getGlobalState().sharedCount)]),
      Button({ 
        onClick: () => setGlobalKey('sharedCount', getGlobalState().sharedCount + 1),
        variant: 'primary'
      }, ['Increment Shared'])
  ])},
  { path: '/todos', view: () => TodosView() },
  { path: '/http', view: () => HttpView() },
  { path: '/performance', view: () => PerformanceView() },
  { path: '/user/:id', view: ({ params }) => Card({ title: 'User Page' }, [
      h('p', {}, ['User ID: ', params.id]),
      h('p', {}, ['This demonstrates URL parameter extraction.'])
  ])},
  { path: '/settings', view: () => SettingsView() },
  { path: '*', view: () => Card({ title: 'Page Not Found' }, [
      h('p', {}, ['The requested page could not be found.'])
  ])}
];

const router = createRouter(routes, { mode: 'hash' });
router.start();

function TodosView() {
  const g = getGlobalState();
  return Card({ title: 'Todos' }, [
    TodoForm(),
    h('ul', { id: 'todo-list' }, g.todos.map(t => h('li', { 'data-id': t.id }, [
      t.text,' ',
      Button({ 
        onClick: () => {
          setGlobalKey('todos', g.todos.filter(todo => todo.id !== t.id));
        },
        variant: 'danger',
        'data-action': 'remove-todo',
        'data-id': t.id
      }, ['×'])
    ])))
  ]);
}

function SettingsView() {
  const g = getGlobalState();
  return Card({ title: 'Settings' }, [
    h('p', {}, ['Theme: ', g.theme]),
    Button({ 
      onClick: () => setGlobalKey('theme', g.theme === 'light' ? 'dark' : 'light'),
      variant: 'primary'
    }, ['Toggle Theme'])
  ]);
}

function PerformanceView() {
  let renderCount = 0;
  let updateCount = 0;
  const demoStore = createStore({ value: 0 });
  
  demoStore.subscribe(() => {
    renderCount++;
    updateDisplay();
  });
  
  function updateDisplay() {
    const renderEl = document.getElementById('renderCount');
    const updateEl = document.getElementById('updateCount');
    if (renderEl) renderEl.textContent = renderCount;
    if (updateEl) updateEl.textContent = updateCount;
  }
  
  function runTest() {
    renderCount = 0;
    updateCount = 0;
    const iterations = 1000;
    const startTime = performance.now();
    
    // Reference equality optimization
    const currentState = demoStore.getState();
    for (let i = 0; i < iterations; i++) {
      updateCount++;
      demoStore.setState(currentState);
    }
    
    const endTime = performance.now();
    const optimized = iterations - renderCount;
    const optimizationRate = ((optimized / iterations) * 100).toFixed(1);
    
    const resultEl = document.getElementById('testResult');
    if (resultEl) {
      resultEl.textContent = `✅ ${optimized}/${iterations} updates optimized (${optimizationRate}%) in ${(endTime - startTime).toFixed(1)}ms`;
      resultEl.style.color = '#28a745';
    }
    updateDisplay();
  }
  
  function runShallowTest() {
    renderCount = 0;
    updateCount = 0;
    const iterations = 500;
    const startTime = performance.now();
    
    // Shallow equality optimization
    for (let i = 0; i < iterations; i++) {
      updateCount++;
      demoStore.setState({ value: 0 });
    }
    
    const endTime = performance.now();
    const optimized = iterations - renderCount;
    const optimizationRate = ((optimized / iterations) * 100).toFixed(1);
    
    const resultEl = document.getElementById('testResult');
    if (resultEl) {
      resultEl.textContent = `✅ ${optimized}/${iterations} shallow equality optimizations (${optimizationRate}%) in ${(endTime - startTime).toFixed(1)}ms`;
      resultEl.style.color = '#28a745';
    }
    updateDisplay();
  }
  
  return Card({ title: 'Performance Demo' }, [
    h('p', {}, ['Framework includes shallow equality optimization to prevent unnecessary re-renders.']),
    h('div', { style: { background: '#f8f9fa', padding: '15px', margin: '10px 0', borderRadius: '4px' } }, [
      h('strong', {}, ['Live Stats:']),
      h('p', {}, ['Renders: ', h('span', { id: 'renderCount' }, ['0'])]),
      h('p', {}, ['Updates: ', h('span', { id: 'updateCount' }, ['0'])])
    ]),
    h('div', { style: { marginBottom: '10px' } }, [
      Button({ 
        onClick: runTest,
        variant: 'primary',
        style: { marginRight: '10px' }
      }, ['Test Reference Equality']),
      Button({ 
        onClick: runShallowTest,
        variant: 'primary'
      }, ['Test Shallow Equality'])
    ]),
    h('div', { 
      id: 'testResult',
      style: { 
        padding: '10px', 
        background: '#e9ecef',
      }
    }, ['Click a test button to see optimization results...']),
      h('p', {}, ['• Reference Equality: Same object reference -> 100% optimization']),
      h('p', {}, ['• Shallow Equality: Different objects, identical properties -> 100% optimization'])]);
}

function HttpView() {
  const global = getGlobalState();
  
  async function testGet() {
    try {
      const response = await httpGet('https://jsonplaceholder.typicode.com/posts/1');
      setGlobalKey('httpData', { type: 'GET', data: response.data });
    } catch (error) {
      setGlobalKey('httpData', { type: 'GET Error', data: { message: error.message } });
    }
  }
  
  async function testPost() {
    try {
      const response = await httpPost('https://jsonplaceholder.typicode.com/posts', {
        userId: 1,
        title: 'Framework Test',
        body: 'Testing HTTP POST'
      });
      setGlobalKey('httpData', { type: 'POST', data: response.data });
    } catch (error) {
      setGlobalKey('httpData', { type: 'POST Error', data: { message: error.message } });
    }
  }

  async function testDelete() {
    try {
      const response = await httpDelete('https://jsonplaceholder.typicode.com/posts/1');
      setGlobalKey('httpData', { type: 'DELETE', status: response.status, data: response.data });
    } catch (error) {
      setGlobalKey('httpData', { type: 'DELETE Error', data: { message: error.message } });
    }
  }

  async function testPut() {
    try {
      const response = await httpPut('https://jsonplaceholder.typicode.com/posts/1', {
        userId: 1,
        title: 'Put Framework Test',
        body: 'Testing HTTP Put'
      });
      setGlobalKey('httpData', { type: 'PUT', data: response.data });
    } catch (error) {
      setGlobalKey('httpData', { type: 'PUT Error', data: { message: error.message } });
    }
  }

  return Card({ title: 'HTTP demo' }, [
    h('p', {}, ['API calls using httpGet(), httpPost(), httpDelete and httpPut functions.']),
    h('div', {}, [
      Button({ 
        onClick: testGet,
        variant: 'primary',
      }, ['Test GET']),
      Button({ 
        onClick: testPost,
        variant: 'primary'
      }, ['Test POST']),
      Button({
        onClick: testDelete,
        variant: 'primary'
      }, ['Test DELETE']),
      Button({
        onClick: testPut,
        variant: 'primary'
      }, ['Test PUT']),
    ]),
    global.httpData ? h('div', {}, [
      h('h4', {}, [global.httpData.type, ' Response:']),
      h('pre', { 
        style: { 
          background: '#e9ecef', 
          padding: '10px',
          overflow: 'auto',
        }
      }, [JSON.stringify(global.httpData.data, null, 2)])
    ]) : h('p', {}, ['No requests made yet.'])
  ]);
}

const app = createApp({
  state: { localClicks: 0, currentRoute: router.getRoute() },
  useGlobal: true,
  selectGlobal: g => ({ sharedCount: g.sharedCount, theme: g.theme, todos: g.todos, httpData: g.httpData }),
  reducers: {
    incLocal: s => ({ ...s, localClicks: s.localClicks + 1 }),
    updateRoute: (s, route) => ({ ...s, currentRoute: route })
  },
  view: (local, emit, global) => h('div', { style: { padding: '10px', background: global.theme === 'dark' ? '#222' : '#fff', color: global.theme === 'dark' ? '#eee' : '#111' } }, [
    Nav(router),
    h('div', {}, [
      h('p', {}, [`Local Clicks: ${local.localClicks}`]),
      Button({ onClick: () => emit('incLocal') }, ['Local +1']),
      Button({ 
        onClick: () => setGlobalKey('sharedCount', global.sharedCount + 10),
        variant: 'primary'
      }, ['Shared +10'])
    ]),
    h('hr'),
    hFragment([ local.currentRoute.route.view(local.currentRoute) ])
  ])
});

app.mount(document.getElementById('app'));

router.subscribe(() => {
  app.setState(state => ({ ...state, currentRoute: router.getRoute() }));
});

delegate(document.getElementById('app'), 'click', 'button[data-action="remove-todo"]', (e, target) => {
  const id = Number(target.dataset.id);
  setGlobalKey('todos', getGlobalState().todos.filter(t => t.id !== id));
}, { prevent: true });
