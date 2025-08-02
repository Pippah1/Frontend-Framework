/**
 * HTTP Client Module
 * Handles HTTP requests and API communication
 */

export class HTTPClient {
  constructor() {
    this.baseURL = '';
    this.defaultHeaders = {
      'Content-Type': 'application/json'
    };
    this.interceptors = {
      request: [],
      response: []
    };
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes default
  }

  /**
   * Set base URL for all requests
   */
  setBaseURL(url) {
    this.baseURL = url.replace(/\/$/, '');
    return this;
  }

  /**
   * Set default headers
   */
  setHeaders(headers) {
    Object.assign(this.defaultHeaders, headers);
    return this;
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor) {
    this.interceptors.request.push(interceptor);
    return this;
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor) {
    this.interceptors.response.push(interceptor);
    return this;
  }

  /**
   * Make a GET request
   */
  async get(url, options = {}) {
    return this.request('GET', url, null, options);
  }

  /**
   * Make a POST request
   */
  async post(url, data = null, options = {}) {
    return this.request('POST', url, data, options);
  }

  /**
   * Make a PUT request
   */
  async put(url, data = null, options = {}) {
    return this.request('PUT', url, data, options);
  }

  /**
   * Make a PATCH request
   */
  async patch(url, data = null, options = {}) {
    return this.request('PATCH', url, data, options);
  }

  /**
   * Make a DELETE request
   */
  async delete(url, options = {}) {
    return this.request('DELETE', url, null, options);
  }

  /**
   * Make a generic HTTP request
   */
  async request(method, url, data = null, options = {}) {
    const fullURL = this.buildURL(url);
    const cacheKey = `${method}:${fullURL}`;
    
    // Check cache for GET requests
    if (method === 'GET' && options.cache !== false) {
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }
    }
    
    let config = {
      method,
      headers: { ...this.defaultHeaders, ...options.headers },
      ...options
    };
    
    // Add request body
    if (data !== null) {
      if (config.headers['Content-Type'] === 'application/json') {
        config.body = JSON.stringify(data);
      } else if (data instanceof FormData) {
        config.body = data;
        // Remove Content-Type header to let browser set it with boundary
        delete config.headers['Content-Type'];
      } else {
        config.body = data;
      }
    }
    
    // Apply request interceptors
    for (const interceptor of this.interceptors.request) {
      config = await interceptor(config);
    }
    
    try {
      const response = await fetch(fullURL, config);
      
      let result = {
        data: null,
        status: response.status,
        statusText: response.statusText,
        headers: this.parseHeaders(response.headers),
        url: fullURL
      };
      
      // Parse response body
      const contentType = response.headers.get('content-type');
      if (contentType) {
        if (contentType.includes('application/json')) {
          result.data = await response.json();
        } else if (contentType.includes('text/')) {
          result.data = await response.text();
        } else {
          result.data = await response.blob();
        }
      }
      
      // Apply response interceptors
      for (const interceptor of this.interceptors.response) {
        result = await interceptor(result, response);
      }
      
      if (!response.ok) {
        throw new HTTPError(result.data || result.statusText, result.status, result);
      }
      
      // Cache successful GET requests
      if (method === 'GET' && options.cache !== false && response.ok) {
        this.setCache(cacheKey, result, options.cacheTimeout);
      }
      
      return result;
      
    } catch (error) {
      if (error instanceof HTTPError) {
        throw error;
      }
      
      throw new HTTPError(error.message, 0, { error });
    }
  }

  /**
   * Upload files
   */
  async upload(url, files, options = {}) {
    const formData = new FormData();
    
    if (Array.isArray(files)) {
      files.forEach((file, index) => {
        formData.append(`file${index}`, file);
      });
    } else if (files instanceof File) {
      formData.append('file', files);
    } else if (typeof files === 'object') {
      Object.entries(files).forEach(([key, file]) => {
        formData.append(key, file);
      });
    }
    
    // Add additional data
    if (options.data) {
      Object.entries(options.data).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }
    
    return this.post(url, formData, {
      ...options,
      headers: {
        ...options.headers
        // Don't set Content-Type, let browser handle it
      }
    });
  }

  /**
   * Download files
   */
  async download(url, filename, options = {}) {
    const response = await this.request('GET', url, null, {
      ...options,
      cache: false
    });
    
    if (response.data instanceof Blob) {
      const blob = response.data;
      const downloadURL = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      link.href = downloadURL;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(downloadURL);
    }
    
    return response;
  }

  /**
   * Make concurrent requests
   */
  async all(requests) {
    const promises = requests.map(request => {
      if (typeof request === 'string') {
        return this.get(request);
      } else if (Array.isArray(request)) {
        const [method, url, data, options] = request;
        return this.request(method, url, data, options);
      } else {
        const { method = 'GET', url, data, ...options } = request;
        return this.request(method, url, data, options);
      }
    });
    
    return Promise.all(promises);
  }

  /**
   * Create a request with automatic retry
   */
  async retry(requestFn, maxRetries = 3, delay = 1000) {
    let lastError;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries) {
          break;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt)));
      }
    }
    
    throw lastError;
  }

  /**
   * Build full URL
   */
  buildURL(url) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    return `${this.baseURL}${url.startsWith('/') ? url : '/' + url}`;
  }

  /**
   * Parse response headers
   */
  parseHeaders(headers) {
    const parsed = {};
    
    for (const [key, value] of headers.entries()) {
      parsed[key] = value;
    }
    
    return parsed;
  }

  /**
   * Set cache entry
   */
  setCache(key, data, timeout = this.cacheTimeout) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      timeout
    });
  }

  /**
   * Get cache entry
   */
  getFromCache(key) {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    if (Date.now() - entry.timestamp > entry.timeout) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
    return this;
  }

  /**
   * Create an AbortController for cancelling requests
   */
  createCancelToken() {
    return new AbortController();
  }

  /**
   * Create a request queue for managing concurrent requests
   */
  createQueue(concurrency = 5) {
    let running = 0;
    const queue = [];
    
    const processQueue = async () => {
      if (running >= concurrency || queue.length === 0) {
        return;
      }
      
      running++;
      const { requestFn, resolve, reject } = queue.shift();
      
      try {
        const result = await requestFn();
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        running--;
        processQueue();
      }
    };
    
    return {
      add: (requestFn) => {
        return new Promise((resolve, reject) => {
          queue.push({ requestFn, resolve, reject });
          processQueue();
        });
      }
    };
  }
}

/**
 * Custom HTTP Error class
 */
export class HTTPError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = 'HTTPError';
    this.status = status;
    this.response = response;
  }
}
