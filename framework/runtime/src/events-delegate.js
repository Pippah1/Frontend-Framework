export function delegate(root, eventType, selector, handler, { prevent = false, stop = false } = {}) {
  function listener(e) {
    const target = e.target.closest(selector);
    if (!target || !root.contains(target)) return;
    if (prevent) e.preventDefault();
    if (stop) e.stopPropagation();
    const res = handler(e, target);
    if (res === false) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
  root.addEventListener(eventType, listener);
  return () => root.removeEventListener(eventType, listener);
}
