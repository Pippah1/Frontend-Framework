import { destroyDOM } from "./destroy-dom";
import { Dispatcher } from "./dispatcher";
import { mountDOM } from "./mount-dom";
import { createStore } from "./state";

export function createApp({ state, view, reducers = {} }) {
    let parentEl = null;
    let vdom = null;

    const store = createStore(state);
    const dispatcher = new Dispatcher();
    const actionUnsubscribes = [];

    // Re-render on any state change
    const unsubscribeRender = store.subscribe(() => {
        if (parentEl) renderApp();
    });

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

    function renderApp() {
        if (vdom) {
            destroyDOM(vdom);
        }
        vdom = view(store.getState(), emit);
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
        },
        getState() { return store.getState(); },
        setState(updater) { store.setState(updater); },
        subscribe(listener) { return store.subscribe(listener); },
    }
}