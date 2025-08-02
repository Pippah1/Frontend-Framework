/**
 * DotJS Framework - Core Module
 * A lightweight frontend framework for building dynamic user interfaces
 */

import { StateManager } from './state.js';
import { Router } from './router.js';
import { EventManager } from './events.js';
import { DOMManager } from './dom.js';
import { ComponentManager } from './components.js';
import { HTTPClient } from './http.js';

class DotJS {
  constructor() {
    this.state = new StateManager();
    this.router = new Router();
    this.events = new EventManager();
    this.dom = new DOMManager();
    this.components = new ComponentManager(this);
    this.http = new HTTPClient();
    
    this.isInitialized = false;
  }

  /**
   * Initialize the framework
   */
  init() {
    if (this.isInitialized) return;
    
    this.router.init();
    this.events.init();
    this.isInitialized = true;
    
    console.log('DotJS Framework initialized');
  }

  /**
   * Create a new application instance
   */
  createApp(config = {}) {
    this.init();
    
    const app = {
      mount: (selector) => {
        const element = document.querySelector(selector);
        if (!element) {
          throw new Error(`Element with selector "${selector}" not found`);
        }
        
        this.dom.setRoot(element);
        
        if (config.routes) {
          this.router.addRoutes(config.routes);
        }
        
        return this;
      },
      
      component: (name, definition) => {
        this.components.register(name, definition);
        return this;
      },
      
      state: this.state,
      router: this.router,
      http: this.http
    };
    
    return app;
  }

  /**
   * Create a reactive element
   */
  createElement(tag, props = {}, ...children) {
    return this.dom.createElement(tag, props, ...children);
  }

  /**
   * Render elements to the DOM
   */
  render(element, container) {
    return this.dom.render(element, container);
  }
}

// Create and export singleton instance
const dotjs = new DotJS();

export default dotjs;
export { dotjs as DotJS };
