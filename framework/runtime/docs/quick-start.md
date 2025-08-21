# Quick Start

Import bundle:
```js
import { createApp, h } from '../framework/runtime/dist/frontend-framework.js';
```

Counter:
```js
createApp({
  state:{ count:0 },
  reducers:{ inc:s=>({...s,count:s.count+1}) },
  view:(s,emit)=> h('button', { on:{ click:()=> emit('inc') } }, ['Count ', String(s.count)])
}).mount(document.getElementById('app'));
```
Global:
```js
initializeGlobalState({ theme:'light' });
setGlobalKey('theme', 'dark');
```
Routing:
```js
const router = createRouter([
  { path:'/', view: () => h('h1',{},['Home']) },
  { path:'/about', view: () => h('h1',{},['About']) }
], { mode:'hash' });
router.start();
```
View hook:
```js
const App = createApp({
  state:{},
  view: routerView(router, (route) => h('main',{},['Path: ', route.path]))
});
```
HTTP:
```js
const res = await httpGet('/api/info');
console.log(res.status, res.data);
```
Form:
```js
const Signup = defineFormComponent({
  fields:[ { name:'email', type:'email' }, { name:'pwd', type:'password' } ],
  onSubmit: d => console.log('Signup', d)
});
```
Delegate:
```js
delegate(document.body, 'click', 'button.track', e => {
  console.log('Tracked', e.target.textContent);
});
```
Use: `h`+`createApp`, add router/global/http/forms/delegation as needed.
