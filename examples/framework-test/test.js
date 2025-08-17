import { createApp, h, getGlobalState, setGlobalKey } from '../../framework/runtime/dist/frontend-framework.js';

// Initialize shared counter if not exists
if (getGlobalState().sharedCount == null) {
    setGlobalKey('sharedCount', 0);
}

setGlobalKey('theme', 'light');

const containerA = document.createElement('div');
const containerB = document.createElement('div');
document.body.appendChild(containerA);
document.body.appendChild(containerB);

// Counter App A - shows both local and shared state
createApp({
    state: { local: 0 },
    useGlobal: true,
    selectGlobal: (glob) => ({ sharedCount: glob.sharedCount }),
    reducers: {
        incLocal: (state) => ({ ...state, local: state.local + 1 }),
    },
    view: (local, emit, global) =>
        h('div', { style: { border: '2px solid blue', padding: '10px', margin: '5px' } }, [
            console.log('Counter A re-rendered'),
            h('b', {}, ['Counter A']),
            h('p', {}, [`Local: ${local.local}`]),
            h('p', {}, [`Shared: ${global.sharedCount}`]),
            h('button', { on: { click: () => emit('incLocal') } }, ['Local +1']),
            h('button', { on: { click: () => setGlobalKey('sharedCount', global.sharedCount + 1) } }, ['Shared +1']),
            h('button', { on: { click: () => {
                const current = getGlobalState().theme;
                setGlobalKey('theme', current === 'light' ? 'dark' : 'light');
                console.log('Theme changed, but counters should NOT re-render');
            }}}, ['Toggle Theme'])
        ])
}).mount(containerA)

// Counter App B - shows both local and shared state  
createApp({
    state: { local: 100 },
    useGlobal: true,
    selectGlobal: (glob) => ({ sharedCount: glob.sharedCount }),
    reducers: {
        incLocal: (state) => ({ ...state, local: state.local + 10 }),
    },
    view: (local, emit, global) =>
        h('div', { style: { border: '2px solid red', padding: '10px', margin: '5px' } }, [
            console.log('Counter B re-rendered'),
            h('b', {}, ['Counter B']),
            h('p', {}, [`Local: ${local.local}`]),
            h('p', {}, [`Shared: ${global.sharedCount}`]),
            h('button', { on: { click: () => emit('incLocal') } }, ['Local +10']),
            h('button', { on: { click: () => setGlobalKey('sharedCount', global.sharedCount + 5) } }, ['Shared +5']),
        ])
}).mount(containerB)