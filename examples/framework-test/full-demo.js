import { 
  createApp, h, hFragment,
  initializeGlobalState, getGlobalState, setGlobalKey,
  createRouter, routerView,
  httpGet, httpPost, delegate
} from '../../framework/runtime/dist/frontend-framework.js';

initializeGlobalState({ theme: 'light', sharedCount: 0, todos: [] });

const mockDB = { todos: [{ id: 1, text: 'Initial item'}] };
async function apiListTodos() { return { status: 200, data: mockDB.todos.slice() }; }
async function apiAddTodo(text) { const t = { id: Date.now(), text }; mockDB.todos.push(t); return { status: 201, data: t }; }

if (!getGlobalState().todos.length) {
  apiListTodos().then(res => setGlobalKey('todos', res.data));
}

const Button = (label, onClick, extra = {}) => h('button', { class: ['btn'], on: { click: onClick }, ...extra }, [label]);
const Card = (children) => h('div', { class: 'card' }, children);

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
  { path: '/', view: () => Card([
      h('h2', {}, ['Welcome']),
      h('p', {}, ['Shared Count: ', String(getGlobalState().sharedCount)]),
      Button('Increment Shared', () => setGlobalKey('sharedCount', getGlobalState().sharedCount + 1))
  ])},
  { path: '/todos', view: () => TodosView() },
  { path: '/user/:id', view: ({ params }) => Card([
      h('h2', {}, ['User Page']),
      h('p', {}, ['User ID: ', params.id])
  ])},
  { path: '/settings', view: () => SettingsView() },
  { path: '*', view: () => h('h2', {}, ['Not found']) }
];

const router = createRouter(routes, { mode: 'hash' });
router.start();

function TodosView() {
  const g = getGlobalState();
  return Card([
    h('h3', {}, ['Todos']),
    h('form', { on: { submit: onAddTodo } }, [
      h('input', { name: 'text', placeholder: 'New todo' }),
      Button('Add', () => {}, { type: 'submit' })
    ]),
    h('ul', { id: 'todo-list' }, g.todos.map(t => h('li', { 'data-id': t.id }, [
      t.text,' ',
      h('button', { 'data-action': 'remove-todo', 'data-id': t.id }, ['x'])
    ])))
  ]);
}

async function onAddTodo(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const text = fd.get('text');
  if (!text) return;
  const res = await apiAddTodo(text);
  setGlobalKey('todos', [...getGlobalState().todos, res.data]);
  e.target.reset();
}

function SettingsView() {
  const g = getGlobalState();
  return Card([
    h('h3', {}, ['Settings']),
    h('p', {}, ['Theme: ', g.theme]),
    Button('Toggle Theme', () => setGlobalKey('theme', g.theme === 'light' ? 'dark' : 'light')),
  ]);
}

createApp({
  state: { localClicks: 0 },
  useGlobal: true,
  selectGlobal: g => ({ sharedCount: g.sharedCount, theme: g.theme }),
  reducers: {
    incLocal: s => ({ ...s, localClicks: s.localClicks + 1 })
  },
  view: routerView(router, (route, local, emit, global) => h('div', { style: { padding: '10px', background: global.theme === 'dark' ? '#222' : '#fff', color: global.theme === 'dark' ? '#eee' : '#111' } }, [
    Nav(router),
    h('div', {}, [
      h('p', {}, [`Local Clicks: ${local.localClicks}`]),
      Button('Local +1', () => emit('incLocal')),
      Button('Shared +10', () => setGlobalKey('sharedCount', global.sharedCount + 10))
    ]),
    h('hr'),
    hFragment([ route.route.view(route) ])
  ]))
}).mount(document.getElementById('app'));

delegate(document.getElementById('app'), 'click', 'button[data-action="remove-todo"]', (e, target) => {
  e.preventDefault();
  const id = Number(target.dataset.id);
  setGlobalKey('todos', getGlobalState().todos.filter(t => t.id !== id));
});
