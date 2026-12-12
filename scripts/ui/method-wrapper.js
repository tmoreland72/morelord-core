// Shared registration keeps Morelord prototype patches in the same chain as other modules.
const registrations = new WeakMap();

// Consumers pass their own register callback so libWrapper sees the correct owning module.
export function registerMethodWrapper(moduleId, target, wrapper, type = "WRAPPER", env = globalThis, register = (...args) => env.libWrapper.register(...args)) {
  const parts = target.split(".");
  const method = parts.pop();
  const object = parts.reduce((value, key) => value?.[key], env);
  if (typeof object?.[method] !== "function") return false;
  const keys = registrations.get(object) ?? new Set();
  const key = `${moduleId}:${method}`;
  if (keys.has(key)) return false;
  if (typeof env.libWrapper?.register === "function") {
    register(moduleId, target, wrapper, type);
  } else {
    const original = object[method];
    object[method] = function(...args) { return wrapper.call(this, original.bind(this), ...args); };
  }
  keys.add(key);
  registrations.set(object, keys);
  return true;
}
