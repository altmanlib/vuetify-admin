import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as usersApi from "@/api/users";
import { useAuthStore } from "@/stores/auth";

import { useUserManagement } from "../useUserManagement";

vi.mock("@/composables/useConfirm", () => ({ confirm: vi.fn().mockResolvedValue(true) }));

describe("useUserManagement", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  it("loads users and filters by role", async () => {
    vi.spyOn(usersApi, "listUsersApi").mockResolvedValue([
      { id: 1, name: "张明", email: "a@test.com", department: "技术部", role: "管理员", status: "active", createdAt: "2026-01-01" },
      { id: 2, name: "李雪", email: "b@test.com", department: "产品部", role: "编辑", status: "active", createdAt: "2026-01-02" },
    ]);

    const vm = useUserManagement();
    await vm.fetchUsers();
    expect(vm.filteredUsers.value).toHaveLength(2);

    vm.roleFilter.value = "管理员";
    expect(vm.filteredUsers.value).toHaveLength(1);
    expect(vm.hasActiveFilter.value).toBe(true);

    vm.resetFilters();
    expect(vm.filteredUsers.value).toHaveLength(2);
    expect(vm.hasActiveFilter.value).toBe(false);
  });

  it("creates and updates a user via dialog actions", async () => {
    vi.spyOn(usersApi, "createUserApi").mockResolvedValue({
      id: 99,
      name: "新用户",
      email: "new@test.com",
      department: "技术部",
      role: "编辑",
      status: "active",
      createdAt: "2026-06-01",
    });
    vi.spyOn(usersApi, "updateUserApi").mockResolvedValue({
      id: 99,
      name: "已修改",
      email: "new@test.com",
      department: "技术部",
      role: "管理员",
      status: "disabled",
      createdAt: "2026-06-01",
    });

    const vm = useUserManagement();
    vm.openCreateDialog();
    vm.form.value.name = " 新用户 ";
    vm.form.value.email = " new@test.com ";
    await vm.saveUser();

    expect(vm.dialogOpen.value).toBe(false);
    expect(vm.users.value[0]?.name).toBe("新用户");

    vm.openEditDialog(vm.users.value[0]!);
    vm.form.value.name = "已修改";
    vm.form.value.role = "管理员";
    vm.form.value.status = "disabled";
    await vm.saveUser();

    expect(vm.users.value[0]?.name).toBe("已修改");
    expect(vm.users.value[0]?.status).toBe("disabled");
  });

  it("hides actions column for viewer without update/delete permissions", () => {
    const authStore = useAuthStore();
    authStore.switchRole("viewer");
    const vm = useUserManagement();
    expect(vm.headers.value.some((h) => h.key === "actions")).toBe(false);
  });
});
