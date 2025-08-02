/**
 * Component Management Module
 * Handles reusable component architecture
 */

export class ComponentManager {
  constructor(dotjs) {
    this.dotjs = dotjs;
    this.components = new Map();
    this.instances = new Map();
    this.instanceCounter = 0;
  }

  /**
   * Register a new component
   */
  register(name, definition) {
    if (typeof definition === 'function') {
      // Function component
      this.components.set(name, {
        type: 'function',
        render: definition,
        props: definition.props || [],
        defaultProps: definition.defaultProps || {}
      });
    } else if (typeof definition === 'object') {
      // Object component with lifecycle methods
      this.components.set(name, {
        type: 'object',
        ...definition,
        defaultProps: definition.defaultProps || {}
      });
    } else {
      throw new Error(`Invalid component definition for "${name}"`);
    }
    
    return this;
  }

  /**
   * Create a component instance
   */
  create(name, props = {}) {
    const component = this.components.get(name);
    
    if (!component) {
      throw new Error(`Component "${name}" not found`);
    }
    
    const instanceId = ++this.instanceCounter;
    const mergedProps = { ...component.defaultProps, ...props };
    
    const instance = {
      id: instanceId,
      name,
      component,
      props: mergedProps,
      state: {},
      element: null,
      mounted: false,
      subscriptions: []
    };
    
    this.instances.set(instanceId, instance);
    
    // Initialize component state if provided
    if (component.initialState) {
      if (typeof component.initialState === 'function') {
        instance.state = component.initialState(mergedProps);
      } else {
        instance.state = { ...component.initialState };
      }
    }
    
    return instance;
  }

  /**
   * Render a component instance
   */
  render(instance, container) {
    const { component, props, state } = instance;
    
    let vElement;
    
    if (component.type === 'function') {
      // Function component
      vElement = component.render(props, state);
    } else {
      // Object component
      if (component.render) {
        vElement = component.render.call(instance, props, state);
      } else {
        throw new Error(`Component "${instance.name}" has no render method`);
      }
    }
    
    // Convert to virtual element if it's a string
    if (typeof vElement === 'string') {
      vElement = this.dotjs.dom.createTextNode(vElement);
    }
    
    // Render the virtual element
    const domElement = this.dotjs.dom.render(vElement, container);
    instance.element = domElement;
    
    // Call mounted lifecycle if available
    if (component.mounted && !instance.mounted) {
      component.mounted.call(instance, props, state);
      instance.mounted = true;
    }
    
    return domElement;
  }

  /**
   * Update component props
   */
  updateProps(instance, newProps) {
    const oldProps = instance.props;
    instance.props = { ...instance.component.defaultProps, ...newProps };
    
    // Call props updated lifecycle if available
    if (instance.component.propsUpdated) {
      instance.component.propsUpdated.call(instance, instance.props, oldProps);
    }
    
    // Re-render if element exists
    if (instance.element && instance.element.parentNode) {
      const container = instance.element.parentNode;
      this.dotjs.dom.remove(instance.element);
      this.render(instance, container);
    }
    
    return instance;
  }

  /**
   * Update component state
   */
  setState(instance, updates) {
    const oldState = { ...instance.state };
    
    if (typeof updates === 'function') {
      instance.state = { ...instance.state, ...updates(instance.state) };
    } else {
      instance.state = { ...instance.state, ...updates };
    }
    
    // Call state updated lifecycle if available
    if (instance.component.stateUpdated) {
      instance.component.stateUpdated.call(instance, instance.state, oldState);
    }
    
    // Re-render if element exists
    if (instance.element && instance.element.parentNode) {
      const container = instance.element.parentNode;
      this.dotjs.dom.remove(instance.element);
      this.render(instance, container);
    }
    
    return instance;
  }

  /**
   * Subscribe component to state changes
   */
  subscribeToState(instance, stateKey, callback) {
    const unsubscribe = this.dotjs.state.subscribe(stateKey, (newValue, oldValue) => {
      callback.call(instance, newValue, oldValue);
    });
    
    instance.subscriptions.push(unsubscribe);
    
    return unsubscribe;
  }

  /**
   * Destroy component instance
   */
  destroy(instance) {
    // Call beforeDestroy lifecycle if available
    if (instance.component.beforeDestroy) {
      instance.component.beforeDestroy.call(instance);
    }
    
    // Unsubscribe from all state changes
    instance.subscriptions.forEach(unsubscribe => unsubscribe());
    instance.subscriptions = [];
    
    // Remove from DOM
    if (instance.element) {
      this.dotjs.dom.remove(instance.element);
    }
    
    // Remove instance
    this.instances.delete(instance.id);
    
    return this;
  }

  /**
   * Get component instance by ID
   */
  getInstance(instanceId) {
    return this.instances.get(instanceId);
  }

  /**
   * Get all instances of a component
   */
  getInstances(componentName) {
    const instances = [];
    
    for (const instance of this.instances.values()) {
      if (instance.name === componentName) {
        instances.push(instance);
      }
    }
    
    return instances;
  }

  /**
   * Create a higher-order component
   */
  hoc(enhancer) {
    return (componentName) => {
      const originalComponent = this.components.get(componentName);
      
      if (!originalComponent) {
        throw new Error(`Component "${componentName}" not found`);
      }
      
      const enhancedComponent = enhancer(originalComponent);
      const hocName = `${componentName}HOC`;
      
      this.register(hocName, enhancedComponent);
      
      return hocName;
    };
  }

  /**
   * Create a mixin for component functionality
   */
  mixin(mixinDef) {
    return (componentDef) => {
      const mixed = { ...componentDef };
      
      // Merge methods
      Object.keys(mixinDef).forEach(key => {
        if (typeof mixinDef[key] === 'function' && key !== 'render') {
          if (mixed[key]) {
            // Chain methods
            const originalMethod = mixed[key];
            mixed[key] = function(...args) {
              mixinDef[key].apply(this, args);
              return originalMethod.apply(this, args);
            };
          } else {
            mixed[key] = mixinDef[key];
          }
        } else if (key === 'initialState') {
          // Merge initial state
          mixed.initialState = { ...mixinDef.initialState, ...mixed.initialState };
        } else if (key === 'defaultProps') {
          // Merge default props
          mixed.defaultProps = { ...mixinDef.defaultProps, ...mixed.defaultProps };
        }
      });
      
      return mixed;
    };
  }

  /**
   * Create a lazy-loaded component
   */
  lazy(name, loader) {
    this.register(name, {
      type: 'lazy',
      loader,
      loaded: false,
      component: null,
      render: (props, state) => {
        if (!this.components.get(name).loaded) {
          // Show loading state
          return this.dotjs.dom.createElement('div', { 
            className: 'component-loading' 
          }, 'Loading...');
        }
        
        const actualComponent = this.components.get(name).component;
        if (actualComponent.type === 'function') {
          return actualComponent.render(props, state);
        } else {
          return actualComponent.render.call(this, props, state);
        }
      }
    });
    
    // Load component asynchronously
    loader().then(componentDef => {
      const lazyComponent = this.components.get(name);
      lazyComponent.component = componentDef;
      lazyComponent.loaded = true;
      
      // Re-render all instances
      this.getInstances(name).forEach(instance => {
        if (instance.element && instance.element.parentNode) {
          const container = instance.element.parentNode;
          this.dotjs.dom.remove(instance.element);
          this.render(instance, container);
        }
      });
    });
    
    return this;
  }

  /**
   * Create a portal component
   */
  portal(instance, targetSelector) {
    const target = document.querySelector(targetSelector);
    
    if (!target) {
      throw new Error(`Portal target "${targetSelector}" not found`);
    }
    
    return this.render(instance, target);
  }

  /**
   * Batch component updates
   */
  batchUpdate(updateFn) {
    // Disable automatic re-rendering temporarily
    const originalRender = this.render;
    const updates = [];
    
    this.render = (instance, container) => {
      updates.push({ instance, container });
      return instance.element;
    };
    
    updateFn();
    
    // Restore render and process updates
    this.render = originalRender;
    
    updates.forEach(({ instance, container }) => {
      this.render(instance, container);
    });
    
    return this;
  }
}
