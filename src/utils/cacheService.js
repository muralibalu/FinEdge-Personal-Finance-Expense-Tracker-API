class CacheService {
  constructor() {
    this.store = new Map();
  }

  set(key, value, ttlSec = 60) {
    const expires = Date.now() + ttlSec * 1000;
    this.store.set(key, { value, expires });
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expires) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  clear() {
    this.store.clear();
  }
}

module.exports = new CacheService();
