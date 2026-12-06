import { describe, expect, it } from "vitest";

import { email, maxLength, minLength, numeric, phone, required, url } from "../rules";

describe("validation rules", () => {
  it("validates required values", () => {
    const rule = required("不能为空");
    expect(rule("abc")).toBe(true);
    expect(rule("   ")).toBe("不能为空");
    expect(rule("")).toBe("不能为空");
    expect(rule([])).toBe("不能为空");
    expect(rule([1])).toBe(true);
    expect(rule(0)).toBe(true);
    expect(rule(null)).toBe("不能为空");
  });

  it("validates email and phone", () => {
    expect(email()("admin@example.com")).toBe(true);
    expect(email()("bad-email")).toBe("邮箱格式不正确");
    expect(email()("")).toBe(true);

    expect(phone()("13800138000")).toBe(true);
    expect(phone()("12345")).toBe("手机号格式不正确");
  });

  it("validates length, url, and numeric", () => {
    expect(minLength(6)("123456")).toBe(true);
    expect(minLength(6)("123")).toBe("长度至少 6 位");
    expect(maxLength(4)("1234")).toBe(true);
    expect(maxLength(4)("12345")).toBe("长度不能超过 4 位");

    expect(url()("https://example.com/path")).toBe(true);
    expect(url()("ftp://example.com")).toBe("请输入有效的链接地址");
    expect(url()("not-a-url")).toBe("请输入有效的链接地址");

    expect(numeric()("42.5")).toBe(true);
    expect(numeric()("abc")).toBe("请输入有效数字");
  });
});
