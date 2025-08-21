export function httpGet(url, { headers = {}, signal, timeout } = {}) {
  return request(url, { method: 'GET', headers, signal, timeout });
}

export function httpPost(url, body, { headers = {}, signal, timeout } = {}) {
  return request(url, { method: 'POST', body, headers, signal, timeout });
}

export function httpDelete(url, { headers = {}, signal, timeout } = {}) {
  return request(url, { method: 'DELETE', headers, signal, timeout});
}

export function httpPut(url, body, { headers = {}, signal, timeout } = {}) {
  return request(url, { method: 'PUT', body, headers, signal, timeout});
}

export async function request(url, { method = 'GET', body, headers = {}, signal, timeout } = {}) {
  const ctrl = !signal ? new AbortController() : null;
  const finalSignal = signal || (ctrl && ctrl.signal);
  let timer = null;
  if (timeout) {
    timer = setTimeout(() => finalSignal && finalSignal.abort && finalSignal.abort(), timeout);
  }
  const init = { method, headers: { ...headers }, signal: finalSignal };
  if (body != null) {
    if (typeof body === 'object' && !(body instanceof FormData) && !headers['Content-Type']) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    } else {
      init.body = body;
    }
  }
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    let data = null;
    if (contentType.includes('application/json')) {
      data = await res.json();
    } else if (contentType.startsWith('text/')) {
      data = await res.text();
    } else {
      data = await res.arrayBuffer();
    }
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return { status: res.status, data, headers: res.headers };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
