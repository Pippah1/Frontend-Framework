## Element / VDOM
### h(tag, props?, children?)
Element or component call. Returns VNode `{ type:'element', tag, props, children }`.

Example:
```js
h('button', { class: 'primary', on: { click: onClick } }, ['Save'])
```

### hFragment(...nodes)
Fragment (no wrapper element).

Example:
```js
hFragment([
  h('li', {}, ['One']),
  h('li', {}, ['Two'])
])
```

### hString(str)
Explicit text node helper.

## Components
### defineComponent(renderFn)
Wrap render so it can be used as tag.

Example:
```js
const Button = defineComponent(({ variant = 'default', emit }) =>
  h('button', { class: variant, on: { click: () => emit && emit('clicked') } }, ['Click'])
);
```

### defineFormComponent(opts)
Form component generator (collects field values on submit).

Example:
```js
const LoginForm = defineFormComponent({
  fields: [
    { name: 'email', type: 'email', placeholder: 'Email' },
    { name: 'password', type: 'password', placeholder: 'Password' }
  ],
  onSubmit: (data) => console.log('Submit', data)
});

h('div', {}, [ h(LoginForm) ]);
```

## Application
### createApp({ state, view, reducers?, useGlobal?, selectGlobal? })
Creates app (local store + dispatcher + render loop).
- state: initial local state object
- view(localState, emit, globalSlice?): returns root VNode
- reducers: map `actionName -> (state, payload) => newState`
- useGlobal: boolean to subscribe to entire global state
- selectGlobal(globalState) => slice (more efficient, you choose what matters)
Returns: `{ mount, unmount, getState, setState, subscribe }`.

Emit usage inside view / components:
```js
const app = createApp({
  state: { count: 0 },
  reducers: { inc: (s,n=1)=>({ ...s, count: s.count + n }) },
  view: (s, emit) => h('button', { on:{ click: () => emit('inc', 1) } }, ['Count ', String(s.count)])
});
app.mount(document.getElementById('root'));
```

Global slice example:
```js
createApp({
  state: {},
  selectGlobal: g => ({ theme: g.theme }),
  view: (_s, _e, g) => h('div', {}, ['Theme: ', g.theme])
}).mount(document.body);
```

## State (Global + Local Helpers)
### createStore(initialState)
Returns store `{ getState, setState, subscribe }` (shallow change skip).

### getGlobalState()
Current global state.

### setGlobalState(updaterOrValue)
Update global (value or updater fn).

### setGlobalKey(key, value)
Set one key (merges).

### initializeGlobalState(defaults)
Seed missing global keys.

### subscribeGlobal(listener)
Subscribe to all global changes.

### subscribeGlobalKey(key, listener)
Subscribe to one key changes.

### createStore Usage Example
```js
const todos = createStore({ items: [] });
todos.subscribe(state => console.log('Changed', state));
todos.setState(prev => ({ items: prev.items.concat('New') }));
```

## Router
### createRouter(routes, { mode='history', base='' })
- routes: array of route objects `{ path, view, redirect?, onEnter?, onLeave? }`
  - `path` supports static, `:param` segments, or `*` catch-all
  - `redirect` causes automatic navigation
- mode: 'history' | 'hash'
- base: base path (history) or prefix
Returns: `{ start(), push(path), replace(path), getRoute(), subscribe(fn), buildPath(path) }`.
`getRoute()` shape: `{ path, route, params, query }`.

Example:
```js
const router = createRouter([
  { path: '/', view: () => h('h1',{},['Home']) },
  { path: '/user/:id', view: r => h('div',{},['User ', r.params.id]) },
  { path: '*', view: () => h('p',{},['Not found']) }
], { mode: 'hash' });
router.start();
```

### routerView(router, renderFn)
Inject current route into view: `renderFn(route, state, emit, global)`.

Example:
```js
const app = createApp({
  state: {},
  view: routerView(router, (route) => h('main',{}, [ h('pre',{},[JSON.stringify(route.params)]) ]))
});
```

## HTTP
### request(url, options)
Fetch wrapper `{ status, data, headers }`, auto parse, timeout/abort, throws on non-2xx (with `err.status`,`err.data`).

### httpGet(url, { headers, signal, timeout })
### httpPost(url, body, { headers, signal, timeout })
### httpPut(url, body, { headers, signal, timeout })
### httpDelete(url, { headers, signal, timeout })

Example with timeout + abort:
```js
const ctrl = new AbortController();
setTimeout(() => ctrl.abort(), 2000);
try {
  const res = await httpGet('/api/data', { signal: ctrl.signal, timeout: 1500 });
  console.log(res.data);
} catch (e) {
  console.error('Request failed', e.status, e.data);
}
```

## Events
### delegate(root, eventType, selector, handler, { prevent=false, stop=false })
Delegated listener; return false to prevent+stop.

Example:
```js
const off = delegate(listEl, 'click', 'button.remove', (e, btn) => {
  btn.closest('li').remove();
});
```

## Utilities
### withoutNulls(array)
Filter out null/undefined.

## Patterns & Recipes
### Derived Global Slice
```js
createApp({ selectGlobal: g => ({ auth: g.auth }) , state:{}, view: (_s,_e,g)=> h('div',{},['Logged in: ', String(!!g.auth)]) });
```

### Form Instance Override
```js
h(LoginForm, { onSubmit: data => apiLogin(data) });
```

### Navigation
```js
router.push('/user/42?tab=info');
```

### Global + Local
```js
initializeGlobalState({ clicks: 0 });
createApp({
  state:{ local:0 },
  reducers:{ incLocal:s=>({...s,local:s.local+1}), incGlobal:s=>s },
  view:(s,emit)=> h('div',{},[
    h('button',{ on:{click:()=> emit('incLocal')}},['Local ',s.local]),
    h('button',{ on:{click:()=> setGlobalKey('clicks', getGlobalState().clicks+1)}},['Global ', getGlobalState().clicks])
  ])
}).mount(document.body);
```

