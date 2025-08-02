/**
 * State Management Module
 * Handles reactive state management with automatic UI updates
 */

export class StateManager {
  constructor() {
    this.state = {};
    this.listeners = new Map();
    this.computedProperties = new Map();
  }

  /**
   * Set a value in the state
   */
  set(key, value) {
    const oldValue = this.state[key];
    this.state[key] = value;
    
    if (oldValue !== value) {
      this.notify(key, value, oldValue);
      this.updateComputedProperties();
    }
    
    return this;
  }

  /**
   * Get a value from the state
   */
  get(key) {
    return this.state[key];
  }

  /**
   * Get the entire state object
   */
  getState() {
    return { ...this.state };
  }

  /**
   * Update multiple state values at once
   */
  update(updates) {
    const oldState = { ...this.state };
    Object.assign(this.state, updates);
    
    // Notify listeners for changed properties
    Object.keys(updates).forEach(key => {
      if (oldState[key] !== updates[key]) {
        this.notify(key, updates[key], oldState[key]);
      }
    });
    
    this.updateComputedProperties();
    return this;
  }

  /**
   * Subscribe to state changes
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    
    this.listeners.get(key).add(callback);
    
    // Return unsubscribe function
    return () => {
      const keyListeners = this.listeners.get(key);
      if (keyListeners) {
        keyListeners.delete(callback);
        if (keyListeners.size === 0) {
          this.listeners.delete(key);
        }
      }
    };
  }

  /**
   * Subscribe to multiple state keys
   */
  subscribeMultiple(keys, callback) {
    const unsubscribers = keys.map(key => this.subscribe(key, callback));
    
    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }

  /**
   * Create a computed property that automatically updates
   */
  computed(key, dependencies, computeFn) {
    this.computedProperties.set(key, {
      dependencies,
      compute: computeFn
    });
    
    // Initial computation
    this.updateComputedProperty(key);
    
    // Subscribe to dependencies
    dependencies.forEach(dep => {
      this.subscribe(dep, () => {
        this.updateComputedProperty(key);
      });
    });
    
    return this;
  }

  /**
   * Remove a property from state
   */
  remove(key) {
    if (key in this.state) {
      const oldValue = this.state[key];
      delete this.state[key];
      this.notify(key, undefined, oldValue);
    }
    return this;
  }

  /**
   * Clear all state
   */
  clear() {
    const oldState = { ...this.state };
    this.state = {};
    
    Object.keys(oldState).forEach(key => {
      this.notify(key, undefined, oldState[key]);
    });
    
    return this;
  }

  /**
   * Notify listeners of state changes
   */
  notify(key, newValue, oldValue) {
    const keyListeners = this.listeners.get(key);
    if (keyListeners) {
      keyListeners.forEach(callback => {
        try {
          callback(newValue, oldValue, key);
        } catch (error) {
          console.error('Error in state listener:', error);
        }
      });
    }
    
    // Notify wildcard listeners
    const wildcardListeners = this.listeners.get('*');
    if (wildcardListeners) {
      wildcardListeners.forEach(callback => {
        try {
          callback(newValue, oldValue, key);
        } catch (error) {
          console.error('Error in wildcard state listener:', error);
        }
      });
    }
  }

  /**
   * Update a specific computed property
   */
  updateComputedProperty(key) {
    const computed = this.computedProperties.get(key);
    if (computed) {
      const dependencyValues = computed.dependencies.map(dep => this.get(dep));
      const newValue = computed.compute(...dependencyValues);
      this.set(key, newValue);
    }
  }

  /**
   * Update all computed properties
   */
  updateComputedProperties() {
    this.computedProperties.forEach((computed, key) => {
      this.updateComputedProperty(key);
    });
  }

  /**
   * Create a reactive object that automatically updates the UI
   */
  reactive(initialState = {}) {
    Object.assign(this.state, initialState);
    
    return new Proxy(this.state, {
      get: (target, prop) => {
        return this.get(prop);
      },
      set: (target, prop, value) => {
        this.set(prop, value);
        return true;
      },
      deleteProperty: (target, prop) => {
        this.remove(prop);
        return true;
      }
    });
  }
}
