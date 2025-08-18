import { 
  createApp, h, hFragment,
  initializeGlobalState, getGlobalState, setGlobalKey,
  createRouter, routerView,
  httpGet, httpPost, delegate,
  defineComponent, defineFormComponent
} from '../../framework/runtime/dist/frontend-framework.js';

initializeGlobalState({ theme: 'light', sharedCount: 0, todos: [] });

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
    Link('/settings', 'Settings')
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
  { path: '/todos', view: () => TodosView() },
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

const app = createApp({
  state: { localClicks: 0, currentRoute: router.getRoute() },
  useGlobal: true,
  selectGlobal: g => ({ sharedCount: g.sharedCount, theme: g.theme, todos: g.todos }),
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
  e.preventDefault();
  const id = Number(target.dataset.id);
  setGlobalKey('todos', getGlobalState().todos.filter(t => t.id !== id));
});
