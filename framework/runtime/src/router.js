import { makeRouteWatcher } from './route-matchers';

export function createRouter(routes = [], { mode = 'history', base = '' } = {}) {
  const watchers = routes.map(makeRouteWatcher);
  let current = { path: null, route: null, params: {}, query: {} };
  const subs = new Set();

  function buildPath(path) {
    if (mode === 'hash') return `#${base}${path}`;
    return `${base}${path}` || '/';
  }

  function getLocationPath() {
    const full = mode === 'hash'
      ? window.location.hash.slice(1)
      : window.location.pathname + window.location.search;
    if (base && full.startsWith(base)) return full.slice(base.length) || '/';
    return full || '/';
  }

  function stripQuery(p) { const idx = p.indexOf('?'); return idx === -1 ? p : p.slice(0, idx); }

  function match(path) {
    for (const watcher of watchers) {
      if (watcher.checkMatch(stripQuery(path))) {
        const fullPath = path;
        const params = watcher.extractParams(stripQuery(fullPath));
        const query = watcher.extractQuery(fullPath);
        return { watcher, params, query };
      }
    }
    return null;
  }

  function notify() { subs.forEach(fn => { try { fn(getRoute()); } catch(e){ console.error(e); } }); }
  function getRoute() { return { ...current }; }

  function transitionTo(path, replace = false) {
    console.log("HEllllooooo")
    const m = match(path);
    if (!m) return false;
    const { watcher, params, query } = m;
    if (watcher.isRedirect) {
      return push(watcher.route.redirect);
    }
    if (current.route && current.route.onLeave) {
      try { current.route.onLeave(); } catch(e){ console.error('onLeave error', e); }
    }
    current = { path: stripQuery(path), route: watcher.route, params, query };
    if (watcher.route.onEnter) {
      try { watcher.route.onEnter(params, query); } catch(e){ console.error('onEnter error', e); }
    }
    notify();
    const url = buildPath(path);
    if (mode === 'hash') {
      if (replace) window.location.replace(url); else window.location.hash = url.slice(1);
    } else {
      const method = replace ? 'replaceState' : 'pushState';
      window.history[method]({}, '', url);
    }
    console.log("You even trying????")
    history.forward();
    return true;
  }

  function push(path) { return transitionTo(path, false); }
  function replace(path) { return transitionTo(path, true); }
  function handlePop() { transitionTo(getLocationPath(), true); }

  function start() {
    window.addEventListener(mode === 'hash' ? 'hashchange' : 'popstate', handlePop);
    transitionTo(getLocationPath(), true);
    return () => window.removeEventListener(mode === 'hash' ? 'hashchange' : 'popstate', handlePop);
  }

  function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

  return { start, push, replace, getRoute, subscribe, buildPath };
}

export function routerView(router, renderFn) {
  return (state, emit, global) => renderFn(router.getRoute(), state, emit, global);
}
