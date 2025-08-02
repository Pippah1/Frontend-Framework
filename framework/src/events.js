/**
 * Event Management Module
 * Handles event delegation and custom event system
 */

export class EventManager {
  constructor() {
    this.delegates = new Map();
    this.customListeners = new Map();
    this.isInitialized = false;
  }

  /**
   * Initialize the event manager
   */
  init() {
    if (this.isInitialized) return;
    
    // Set up global event delegation
    document.addEventListener('click', this.handleGlobalEvent.bind(this, 'click'));
    document.addEventListener('input', this.handleGlobalEvent.bind(this, 'input'));
    document.addEventListener('change', this.handleGlobalEvent.bind(this, 'change'));
    document.addEventListener('submit', this.handleGlobalEvent.bind(this, 'submit'));
    document.addEventListener('keydown', this.handleGlobalEvent.bind(this, 'keydown'));
    document.addEventListener('keyup', this.handleGlobalEvent.bind(this, 'keyup'));
    document.addEventListener('mouseover', this.handleGlobalEvent.bind(this, 'mouseover'));
    document.addEventListener('mouseout', this.handleGlobalEvent.bind(this, 'mouseout'));
    
    this.isInitialized = true;
  }

  /**
   * Register an event listener with delegation
   */
  on(selector, event, handler, options = {}) {
    const key = `${event}:${selector}`;
    
    if (!this.delegates.has(key)) {
      this.delegates.set(key, new Set());
    }
    
    const wrappedHandler = (e) => {
      if (options.preventDefault) {
        e.preventDefault();
      }
      
      if (options.stopPropagation) {
        e.stopPropagation();
      }
      
      try {
        handler(e);
      } catch (error) {
        console.error('Error in event handler:', error);
      }
    };
    
    this.delegates.get(key).add(wrappedHandler);
    
    // Return function to remove listener
    return () => {
      const handlers = this.delegates.get(key);
      if (handlers) {
        handlers.delete(wrappedHandler);
        if (handlers.size === 0) {
          this.delegates.delete(key);
        }
      }
    };
  }

  /**
   * Remove event listeners for a selector
   */
  off(selector, event) {
    const key = event ? `${event}:${selector}` : selector;
    
    if (event) {
      this.delegates.delete(key);
    } else {
      // Remove all events for the selector
      const keysToDelete = [];
      for (const delegateKey of this.delegates.keys()) {
        if (delegateKey.endsWith(`:${selector}`)) {
          keysToDelete.push(delegateKey);
        }
      }
      keysToDelete.forEach(key => this.delegates.delete(key));
    }
    
    return this;
  }

  /**
   * Trigger a custom event
   */
  trigger(element, eventName, data = {}) {
    const event = new CustomEvent(eventName, {
      detail: data,
      bubbles: true,
      cancelable: true
    });
    
    if (typeof element === 'string') {
      const el = document.querySelector(element);
      if (el) {
        el.dispatchEvent(event);
      }
    } else if (element instanceof Element) {
      element.dispatchEvent(event);
    }
    
    return this;
  }

  /**
   * Listen for custom events
   */
  listen(eventName, handler) {
    if (!this.customListeners.has(eventName)) {
      this.customListeners.set(eventName, new Set());
    }
    
    this.customListeners.get(eventName).add(handler);
    
    // Add document listener for this custom event
    document.addEventListener(eventName, handler);
    
    // Return unsubscribe function
    return () => {
      const listeners = this.customListeners.get(eventName);
      if (listeners) {
        listeners.delete(handler);
        if (listeners.size === 0) {
          this.customListeners.delete(eventName);
        }
      }
      document.removeEventListener(eventName, handler);
    };
  }

  /**
   * Handle global delegated events
   */
  handleGlobalEvent(eventType, event) {
    let target = event.target;
    
    // Traverse up the DOM tree to find matching selectors
    while (target && target !== document) {
      for (const [key, handlers] of this.delegates) {
        const [delegateEvent, selector] = key.split(':');
        
        if (delegateEvent === eventType && target.matches && target.matches(selector)) {
          handlers.forEach(handler => handler(event));
        }
      }
      target = target.parentElement;
    }
  }

  /**
   * Create a throttled event handler
   */
  throttle(handler, delay = 100) {
    let timeoutId;
    let lastExecTime = 0;
    
    return function(...args) {
      const currentTime = Date.now();
      
      if (currentTime - lastExecTime > delay) {
        handler.apply(this, args);
        lastExecTime = currentTime;
      } else {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          handler.apply(this, args);
          lastExecTime = Date.now();
        }, delay - (currentTime - lastExecTime));
      }
    };
  }

  /**
   * Create a debounced event handler
   */
  debounce(handler, delay = 300) {
    let timeoutId;
    
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handler.apply(this, args);
      }, delay);
    };
  }

  /**
   * Add event listener directly to an element
   */
  addListener(element, eventType, handler, options = {}) {
    const wrappedHandler = (e) => {
      if (options.preventDefault) {
        e.preventDefault();
      }
      
      if (options.stopPropagation) {
        e.stopPropagation();
      }
      
      if (options.once) {
        element.removeEventListener(eventType, wrappedHandler);
      }
      
      try {
        handler(e);
      } catch (error) {
        console.error('Error in direct event handler:', error);
      }
    };
    
    element.addEventListener(eventType, wrappedHandler, options);
    
    return () => {
      element.removeEventListener(eventType, wrappedHandler);
    };
  }

  /**
   * Create event handler for form submissions
   */
  handleForm(selector, handler, options = {}) {
    return this.on(selector, 'submit', (e) => {
      e.preventDefault();
      
      const form = e.target;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      
      handler(data, e, form);
    }, options);
  }

  /**
   * Create event handler for input changes
   */
  handleInput(selector, handler, options = {}) {
    const debouncedHandler = options.debounce 
      ? this.debounce(handler, options.debounce)
      : handler;
    
    return this.on(selector, 'input', (e) => {
      const value = e.target.value;
      const name = e.target.name;
      
      debouncedHandler(value, name, e);
    }, options);
  }

  /**
   * Cleanup all event listeners
   */
  cleanup() {
    this.delegates.clear();
    
    this.customListeners.forEach((listeners, eventName) => {
      listeners.forEach(handler => {
        document.removeEventListener(eventName, handler);
      });
    });
    
    this.customListeners.clear();
  }
}
