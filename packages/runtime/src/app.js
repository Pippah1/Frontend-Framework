import { destroyDOM } from "./destroy-dom";
import { Dispatcher } from "./dispatcher";
import { mountDOM } from "./mount-dom";
import { createStore, getGlobalState, subscribeGlobal } from "./state";

export function createApp({ state, view, reducers = {}, useGlobal = false, selectGlobal = null }) {
    let parentEl = null;
    let vdom = null;

    const store = createStore(state);
    const dispatcher = new Dispatcher();
    const actionUnsubscribes = [];

    // Re-render on local state change
    const unsubscribeRender = store.subscribe(() => { if (parentEl) renderApp(); });

    let unsubscribeGlobal = null;
    if (useGlobal || typeof selectGlobal === 'function') {
        unsubscribeGlobal = subscribeGlobal(() => { if (parentEl) renderApp(); });
    }

    function emit(eventName, payload) {
        dispatcher.dispatch(eventName, payload);
    }

    for (const actionName in reducers) {
        const reducer = reducers[actionName];
        const unsubscribe = dispatcher.subscribe(actionName, (payload) => {
            const prev = store.getState();
            const next = reducer(prev, payload);
            if (next !== prev) {
                store.setState(next); // triggers render via subscription
            }
        });
        actionUnsubscribes.push(unsubscribe);
    }

    function getGlobalSlice() {
        if (!(useGlobal || typeof selectGlobal === 'function')) return undefined;
        const g = getGlobalState();
        return selectGlobal ? selectGlobal(g) : g;
    }

    function renderApp() {
        if (vdom) {
            destroyDOM(vdom);
        }
        vdom = view(store.getState(), emit, getGlobalSlice());
        mountDOM(vdom, parentEl);
    }

    return {
        mount(_parentEl) {
            parentEl = _parentEl;
            renderApp();
        },
        unmount() {
            if (vdom) destroyDOM(vdom);
            vdom = null;
            actionUnsubscribes.forEach((u) => u());
            unsubscribeRender();
            if (unsubscribeGlobal) unsubscribeGlobal();
        },
        getState() { return store.getState(); },
        setState(updater) { store.setState(updater); },
        subscribe(listener) { return store.subscribe(listener); },
    }
}