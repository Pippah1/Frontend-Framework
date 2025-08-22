# Features
## Elements & Fragments
`h` builds nodes; `hFragment` groups.
```js
h('ul', {}, [
  hFragment([
    h('li', {}, ['One']),
    h('li', {}, ['Two'])
  ])
]);
```
Strings auto wrap to text nodes.

## Local State
```js
createApp({
  state:{ value:0 },
  reducers:{ add:(s,n)=>({...s,value:s.value+n}) },
  view:(s,emit)=> h('div',{},[
    h('p',{},['Value ', String(s.value)]),
    h('button',{ on:{click:()=> emit('add',1)} },['+1'])
  ])
}).mount(root);
```

## Global State
```js
initializeGlobalState({ theme:'light', auth:null });
createApp({
  state:{},
  selectGlobal: g => ({ theme: g.theme }),
  view: (_s,_e,g)=> h('span',{},['Theme: ', g.theme])
});
```
Change a key:
```js
setGlobalKey('theme', getGlobalState().theme === 'light' ? 'dark' : 'light');
```

## Standalone Store
```js
const notifications = createStore([]);
notifications.subscribe(list => console.log('Now', list.length));
notifications.setState(prev => prev.concat({ id: Date.now(), text:'Hello' }));
```

## Routing
```js
const router = createRouter([
  { path:'/old', redirect:'/new' },
  { path:'/new', view: () => h('h1',{},['New']) },
  { path:'/user/:id', onEnter: (p)=> console.log('Enter user', p.id), view:(r)=> h('div',{},['User ', r.params.id]) },
  { path:'*', view: () => h('p',{},['404']) }
]);
router.start();
```
Links (hash):
```js
const r = createRouter([...], { mode:'hash' });
const link = path => h('a', { href: r.buildPath(path), on:{ click:e=>{ e.preventDefault(); r.push(path); } } }, [path]);
```

## HTTP
```js
await httpPost('/api/todos', { title:'Test' });
```
Errors:
```js
try { await httpGet('/api/protected'); }
catch(e){ if (e.status === 401) logout(); }
```
Timeout:
```js
await httpGet('/slow', { timeout: 3000 });
```

## Delegation
```js
delegate(listEl, 'click', 'button.remove', (e, btn) => {
  btn.closest('li').remove();
});
```
Prevent+stop:
```js
delegate(formEl, 'click', 'a.cancel', () => false);
```

## Forms
```js
const ContactForm = defineFormComponent({
  fields:[
    { name:'name', placeholder:'Name' },
    { name:'email', type:'email', placeholder:'Email' },
    { tag:'textarea', name:'message', placeholder:'Message' }
  ],
  onSubmit: data => console.log(data)
});
```
Override handler:
```js
h(ContactForm, { onSubmit: d => send(d) });
```

## Fragments vs Wrapper
Use fragments for no extra div.

## Performance
- Keep big lists static.
- Use `selectGlobal`.
- Extract constant subtrees.

## Errors
- Route hooks wrapped.
- HTTP errors: status + data.

## Testing
- Route matching
- Mock fetch
- Serialize VDOM

