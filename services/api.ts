
const BASE_URL = 'https://sa.gefco.sa/api';
const ADMIN_BASE_URL = 'https://sa.gefco.sa/api/admin';

export const api = {
  getToken: () => localStorage.getItem('token'),
  
  getHeaders: (isMultipart = false) => {
    const headers: Record<string, string> = {};
    if (!isMultipart) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  },

  async handleResponse(response: Response) {
    if (!response.ok) {
      let message = `Error ${response.status}: ${response.statusText}`;
      try {
        // Try to parse JSON error message first
        const data = await response.json();
        message = data.message || data.error || message;
      } catch {
        try {
          // Fallback to raw text if not JSON
          const text = await response.text();
          if (text) message = text;
        } catch {}
      }
      throw new Error(message);
    }
    return response.json();
  },

  async post(path: string, body: any, isMultipart = false) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: this.getHeaders(isMultipart),
      body: isMultipart ? body : JSON.stringify(body),
    });
    return this.handleResponse(response);
  },

  async delete(path: string) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  },

  async get(path: string, isExternal = false) {
    const response = await fetch(isExternal ? path : `${BASE_URL}${path}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  },

  async adminPost(path: string, body: any) {
    const response = await fetch(`${ADMIN_BASE_URL}${path}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });
    return this.handleResponse(response);
  }
};
