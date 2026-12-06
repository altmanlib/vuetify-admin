import { isMockEnabled, request } from "@/utils/request";

export type UserRoleLabel = "管理员" | "编辑" | "访客";
export type UserStatus = "active" | "disabled";

export interface UserItem {
  id: number;
  name: string;
  email: string;
  department: string;
  role: UserRoleLabel;
  status: UserStatus;
  createdAt: string;
}

export type UserPayload = Omit<UserItem, "id" | "createdAt">;

let mockUsers: UserItem[] = [
  { id: 1, name: "张明", email: "zhangming@example.com", department: "技术部", role: "管理员", status: "active", createdAt: "2026-01-12" },
  { id: 2, name: "李雪", email: "lixue@example.com", department: "产品部", role: "编辑", status: "active", createdAt: "2026-02-04" },
  { id: 3, name: "王强", email: "wangqiang@example.com", department: "运营部", role: "编辑", status: "active", createdAt: "2026-03-19" },
  { id: 4, name: "陈静", email: "chenjing@example.com", department: "市场部", role: "访客", status: "disabled", createdAt: "2026-04-08" },
  { id: 5, name: "刘洋", email: "liuyang@example.com", department: "技术部", role: "管理员", status: "active", createdAt: "2026-05-22" },
  { id: 6, name: "赵敏", email: "zhaomin@example.com", department: "财务部", role: "访客", status: "active", createdAt: "2026-06-15" },
];

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function listUsersApi(): Promise<UserItem[]> {
  if (isMockEnabled) {
    await delay();
    return mockUsers.map((item) => ({ ...item }));
  }
  return request<UserItem[]>({ url: "/users", method: "GET" });
}

export async function createUserApi(payload: UserPayload): Promise<UserItem> {
  if (isMockEnabled) {
    await delay();
    const nextId = Math.max(0, ...mockUsers.map((u) => u.id)) + 1;
    const created: UserItem = { id: nextId, ...payload, createdAt: new Date().toISOString().slice(0, 10) };
    mockUsers = [created, ...mockUsers];
    return { ...created };
  }
  return request<UserItem>({ url: "/users", method: "POST", data: payload });
}

export async function updateUserApi(id: number, payload: UserPayload): Promise<UserItem> {
  if (isMockEnabled) {
    await delay();
    let updated: UserItem | null = null;
    mockUsers = mockUsers.map((u) => {
      if (u.id === id) {
        updated = { ...u, ...payload };
        return updated;
      }
      return u;
    });
    if (!updated) throw new Error("用户不存在");
    return { ...(updated as UserItem) };
  }
  return request<UserItem>({ url: `/users/${id}`, method: "PUT", data: payload });
}

export async function deleteUserApi(id: number): Promise<void> {
  if (isMockEnabled) {
    await delay();
    mockUsers = mockUsers.filter((u) => u.id !== id);
    return;
  }
  await request<void>({ url: `/users/${id}`, method: "DELETE" });
}
