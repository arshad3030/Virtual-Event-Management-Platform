const cache = new Map();

const get = (key) => cache.get(key);
const set = (key, value, ttlMs) => {
  cache.set(key, value);
  if (ttlMs) {
    setTimeout(() => cache.delete(key), ttlMs);
  }
};
const del = (key) => cache.delete(key);
const clear = () => cache.clear();

module.exports = { get, set, del, clear };
