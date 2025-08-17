import { createApp, h, getGlobalState, setGlobalKey, initializeGlobalState } from '../../framework/runtime/dist/frontend-framework.js';

initializeGlobalState({ sharedCount: 0 });

createApp({
    state: {},
    useGlobal: true,
    view: (local, emit, global) =>
        h('div', { style: { padding: '20px' } }, [
            h('h1', {}, ['State sharing between pages']),
            h('p', {}, [`Shared Count: ${global.sharedCount}`]),
            h('button', { on: { click: () => setGlobalKey('sharedCount', global.sharedCount + 100) } }, ['Add 100'])
        ])
}).mount(document.body);