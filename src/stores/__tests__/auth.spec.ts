import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";

import { useAuthStore } from "../auth";

const storage = new Map<string, string>();

Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
    clear: () => storage.clear(),
  },
  configurable: true,
});

describe("useAuthStore RBAC", () => {
  beforeEach(() => {
    storage.clear();
    setActivePinia(createPinia());
  });

  it("logs in with role permissions and supports switching roles", async () => {
    const auth = useAuthStore();
    await auth.login("admin@example.com", "admin123", "admin");

    expect(auth.isAuthenticated).toBe(true);
    expect(auth.hasRole("admin")).toBe(true);
    expect(auth.hasPermission("settings:manage")).toBe(true);
    expect(auth.hasPermission(["user:create", "user:delete"], "all")).toBe(true);

    auth.switchRole("viewer");
    expect(auth.hasRole("viewer")).toBe(true);
    expect(auth.hasPermission("user:read")).toBe(true);
    expect(auth.hasPermission("user:delete")).toBe(false);
    expect(auth.hasPermission(["user:read", "user:delete"], "any")).toBe(true);
    expect(auth.hasPermission(["user:read", "user:delete"], "all")).toBe(false);

    auth.logout();
    expect(auth.isAuthenticated).toBe(false);
    expect(auth.permissions).toEqual([]);
  });
});
