/**
 * DOM Manipulation Module
 * Handles DOM creation, manipulation, and reactive updates
 */

export class DOMManager {
  constructor() {
    this.root = null;
    this.vdom = new Map();
    this.elementCounter = 0;
  }

  /**
   * Set the root element for the application
   */
  setRoot(element) {
    this.root = element;
    return this;
  }

  /**
   * Create a virtual DOM element
   */
  createElement(tag, props = {}, ...children) {
    const element = {
      id: ++this.elementCounter,
      tag,
      props: { ...props },
      children: children.flat(),
      ref: null
    };

    return element;
  }

  /**
   * Render a virtual element to the DOM
   */
  render(vElement, container = this.root) {
    if (!container) {
      throw new Error('No container specified for rendering');
    }

    if (typeof vElement === 'string' || typeof vElement === 'number') {
      const textNode = document.createTextNode(vElement);
      container.appendChild(textNode);
      return textNode;
    }

    if (Array.isArray(vElement)) {
      return vElement.map(child => this.render(child, container));
    }

    if (!vElement || !vElement.tag) {
      return null;
    }

    const domElement = this.createDOMElement(vElement);
    container.appendChild(domElement);
    
    return domElement;
  }

  /**
   * Create actual DOM element from virtual element
   */
  createDOMElement(vElement) {
    const { tag, props, children } = vElement;
    const element = document.createElement(tag);
    
    // Set element reference
    vElement.ref = element;
    
    // Apply properties and attributes
    this.applyProps(element, props);
    
    // Render children
    children.forEach(child => {
      this.render(child, element);
    });
    
    return element;
  }

  /**
   * Apply properties to DOM element
   */
  applyProps(element, props) {
    Object.entries(props).forEach(([key, value]) => {
      if (key.startsWith('on') && typeof value === 'function') {
        // Event listener
        const eventType = key.slice(2).toLowerCase();
        element.addEventListener(eventType, value);
      } else if (key === 'style' && typeof value === 'object') {
        // Style object
        Object.assign(element.style, value);
      } else if (key === 'className') {
        // Class name
        element.className = value;
      } else if (key === 'innerHTML') {
        // Inner HTML
        element.innerHTML = value;
      } else if (key === 'textContent') {
        // Text content
        element.textContent = value;
      } else if (key in element || key.startsWith('data-') || key.startsWith('aria-')) {
        // DOM property or data/aria attribute
        if (key.startsWith('data-') || key.startsWith('aria-')) {
          element.setAttribute(key, value);
        } else {
          element[key] = value;
        }
      } else {
        // Regular attribute
        element.setAttribute(key, value);
      }
    });
  }

  /**
   * Update an element's properties
   */
  updateElement(element, newProps) {
    if (!element) return;
    
    // Remove old properties
    Array.from(element.attributes).forEach(attr => {
      if (!newProps.hasOwnProperty(attr.name) && 
          !attr.name.startsWith('data-') && 
          !attr.name.startsWith('aria-')) {
        element.removeAttribute(attr.name);
      }
    });
    
    // Apply new properties
    this.applyProps(element, newProps);
    
    return element;
  }

  /**
   * Create a text node
   */
  createTextNode(text) {
    return {
      id: ++this.elementCounter,
      tag: '#text',
      props: {},
      children: [],
      text,
      ref: null
    };
  }

  /**
   * Find element by selector
   */
  find(selector, context = document) {
    return context.querySelector(selector);
  }

  /**
   * Find all elements by selector
   */
  findAll(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }

  /**
   * Add CSS class to element
   */
  addClass(element, className) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element) {
      element.classList.add(className);
    }
    
    return this;
  }

  /**
   * Remove CSS class from element
   */
  removeClass(element, className) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element) {
      element.classList.remove(className);
    }
    
    return this;
  }

  /**
   * Toggle CSS class on element
   */
  toggleClass(element, className) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element) {
      element.classList.toggle(className);
    }
    
    return this;
  }

  /**
   * Set element content
   */
  setContent(element, content) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element) {
      if (typeof content === 'string') {
        element.innerHTML = content;
      } else {
        element.innerHTML = '';
        this.render(content, element);
      }
    }
    
    return this;
  }

  /**
   * Append content to element
   */
  append(element, content) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element) {
      this.render(content, element);
    }
    
    return this;
  }

  /**
   * Remove element from DOM
   */
  remove(element) {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
    
    return this;
  }

  /**
   * Create a document fragment
   */
  createFragment(children = []) {
    const fragment = document.createDocumentFragment();
    
    children.forEach(child => {
      this.render(child, fragment);
    });
    
    return fragment;
  }

  /**
   * Batch DOM updates for performance
   */
  batch(updateFn) {
    const fragment = document.createDocumentFragment();
    const originalParent = this.root.parentNode;
    const nextSibling = this.root.nextSibling;
    
    // Move root to fragment
    fragment.appendChild(this.root);
    
    // Perform updates
    updateFn();
    
    // Move back to original position
    originalParent.insertBefore(this.root, nextSibling);
    
    return this;
  }

  /**
   * Create an observable element that updates with state
   */
  observable(vElement, state, dependencies = []) {
    const element = this.createDOMElement(vElement);
    
    // Subscribe to state changes
    dependencies.forEach(dep => {
      state.subscribe(dep, () => {
        this.updateObservableElement(element, vElement, state);
      });
    });
    
    return element;
  }

  /**
   * Update an observable element
   */
  updateObservableElement(element, vElement, state) {
    // Re-evaluate any dynamic properties
    const newProps = {};
    
    Object.entries(vElement.props).forEach(([key, value]) => {
      if (typeof value === 'function') {
        newProps[key] = value(state.getState());
      } else {
        newProps[key] = value;
      }
    });
    
    this.updateElement(element, newProps);
  }

  /**
   * Create a list renderer for arrays
   */
  renderList(items, renderItem, container, keyFn = (item, index) => index) {
    if (!container) {
      throw new Error('Container required for list rendering');
    }
    
    // Clear existing content
    container.innerHTML = '';
    
    if (!Array.isArray(items)) {
      return;
    }
    
    const fragment = document.createDocumentFragment();
    
    items.forEach((item, index) => {
      const key = keyFn(item, index);
      const itemElement = renderItem(item, index, key);
      
      if (itemElement) {
        this.render(itemElement, fragment);
      }
    });
    
    container.appendChild(fragment);
    
    return container;
  }

  /**
   * Animate element properties
   */
  animate(element, properties, duration = 300, easing = 'ease') {
    if (typeof element === 'string') {
      element = this.find(element);
    }
    
    if (!element) return Promise.reject(new Error('Element not found'));
    
    return new Promise(resolve => {
      const animation = element.animate(properties, {
        duration,
        easing,
        fill: 'forwards'
      });
      
      animation.addEventListener('finish', resolve);
    });
  }
}
