/**
 * Router Module
 * Handles client-side routing and navigation
 */

export class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.beforeEachHooks = [];
    this.afterEachHooks = [];
    this.isInitialized = false;
  }

  /**
   * Initialize the router
   */
  init() {
    if (this.isInitialized) return;
    
    window.addEventListener('popstate', this.handlePopState.bind(this));
    window.addEventListener('DOMContentLoaded', () => {
      this.navigate(window.location.pathname, false);
    });
    
    this.isInitialized = true;
  }

  /**
   * Add routes to the router
   */
  addRoutes(routes) {
    Object.entries(routes).forEach(([path, handler]) => {
      this.addRoute(path, handler);
    });
    return this;
  }

  /**
   * Add a single route
   */
  addRoute(path, handler) {
    const routePattern = this.pathToRegex(path);
    this.routes.set(path, {
      pattern: routePattern,
      handler,
      params: this.extractParamNames(path)
    });
    return this;
  }

  /**
   * Navigate to a specific path
   */
  navigate(path, pushState = true) {
    // Run before hooks
    const shouldContinue = this.runBeforeHooks(path);
    if (!shouldContinue) return false;

    if (pushState) {
      history.pushState(null, '', path);
    }

    const route = this.matchRoute(path);
    
    if (route) {
      this.currentRoute = {
        path,
        params: route.params,
        query: this.parseQuery(window.location.search)
      };
      
      try {
        route.handler(this.currentRoute);
      } catch (error) {
        console.error('Error executing route handler:', error);
      }
    } else {
      this.handleNotFound(path);
    }

    // Run after hooks
    this.runAfterHooks(path);
    
    return true;
  }

  /**
   * Go back in history
   */
  back() {
    history.back();
  }

  /**
   * Go forward in history
   */
  forward() {
    history.forward();
  }

  /**
   * Replace current route
   */
  replace(path) {
    history.replaceState(null, '', path);
    this.navigate(path, false);
  }

  /**
   * Add a before navigation hook
   */
  beforeEach(hook) {
    this.beforeEachHooks.push(hook);
    return this;
  }

  /**
   * Add an after navigation hook
   */
  afterEach(hook) {
    this.afterEachHooks.push(hook);
    return this;
  }

  /**
   * Get current route information
   */
  getCurrentRoute() {
    return this.currentRoute;
  }

  /**
   * Get route parameters
   */
  getParams() {
    return this.currentRoute ? this.currentRoute.params : {};
  }

  /**
   * Get query parameters
   */
  getQuery() {
    return this.currentRoute ? this.currentRoute.query : {};
  }

  /**
   * Handle browser back/forward button
   */
  handlePopState(event) {
    this.navigate(window.location.pathname, false);
  }

  /**
   * Convert path pattern to regex
   */
  pathToRegex(path) {
    const pattern = path
      .replace(/\//g, '\\/')
      .replace(/:\w+/g, '([^/]+)')
      .replace(/\*/g, '(.*)');
    
    return new RegExp(`^${pattern}$`);
  }

  /**
   * Extract parameter names from path
   */
  extractParamNames(path) {
    const matches = path.match(/:(\w+)/g);
    return matches ? matches.map(match => match.slice(1)) : [];
  }

  /**
   * Match current path against routes
   */
  matchRoute(path) {
    for (const [routePath, route] of this.routes) {
      const match = path.match(route.pattern);
      
      if (match) {
        const params = {};
        route.params.forEach((paramName, index) => {
          params[paramName] = match[index + 1];
        });
        
        return {
          ...route,
          params
        };
      }
    }
    
    return null;
  }

  /**
   * Parse query string
   */
  parseQuery(queryString) {
    const params = {};
    const searchParams = new URLSearchParams(queryString);
    
    for (const [key, value] of searchParams) {
      params[key] = value;
    }
    
    return params;
  }

  /**
   * Run before navigation hooks
   */
  runBeforeHooks(path) {
    for (const hook of this.beforeEachHooks) {
      try {
        const result = hook(path, this.currentRoute);
        if (result === false) {
          return false;
        }
      } catch (error) {
        console.error('Error in before navigation hook:', error);
        return false;
      }
    }
    return true;
  }

  /**
   * Run after navigation hooks
   */
  runAfterHooks(path) {
    this.afterEachHooks.forEach(hook => {
      try {
        hook(path, this.currentRoute);
      } catch (error) {
        console.error('Error in after navigation hook:', error);
      }
    });
  }

  /**
   * Handle 404 - route not found
   */
  handleNotFound(path) {
    const notFoundHandler = this.routes.get('*') || this.routes.get('404');
    
    if (notFoundHandler) {
      this.currentRoute = { path, params: {}, query: this.parseQuery(window.location.search) };
      notFoundHandler.handler(this.currentRoute);
    } else {
      console.warn(`No route found for path: ${path}`);
    }
  }

  /**
   * Generate URL with parameters
   */
  generateUrl(routePath, params = {}) {
    let url = routePath;
    
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, value);
    });
    
    return url;
  }

  /**
   * Check if current route matches pattern
   */
  isActive(pattern) {
    if (!this.currentRoute) return false;
    
    if (typeof pattern === 'string') {
      return this.currentRoute.path === pattern;
    }
    
    if (pattern instanceof RegExp) {
      return pattern.test(this.currentRoute.path);
    }
    
    return false;
  }
}
