import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || "http://localhost:5174",
  timeout: 8000
});

export class HttpClient {
  constructor(client = api, ttl = 30000) {
    this.client = client;
    this.ttl = ttl;
    this.cache = new Map();
    this.cacheVersion = 0;
  }

  async get(url, config = {}) {
    if (config.signal?.aborted) {
      throw new axios.CanceledError("Request canceled");
    }

    const key = this.client.getUri({
      url,
      params: config.params
    });

    const cached = this.cache.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      return cached.response;
    }

    this.cache.delete(key);

    const version = this.cacheVersion;
    const response = await this.client.get(url, config);

    if (version === this.cacheVersion && !config.signal?.aborted) {
      this.cache.set(key, {
        response,
        expiresAt: Date.now() + this.ttl
      });
    }

    return response;
  }

  async post(url, data, config = {}) {
    const response = await this.client.post(url, data, config);

    this.clearCache();

    return response;
  }

  async patch(url, data, config = {}) {
    const response = await this.client.patch(url, data, config);

    this.clearCache();

    return response;
  }

  clearCache() {
    this.cache.clear();
    this.cacheVersion++;
  }
}