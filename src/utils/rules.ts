export type ValidationRule = (value: unknown) => true | string;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^1[3-9]\d{9}$/;

export function required(message = "此项为必填项"): ValidationRule {
  return (value) => {
    if (typeof value === "string") return Boolean(value.trim()) || message;
    if (Array.isArray(value)) return value.length > 0 || message;
    return (value !== null && value !== undefined && value !== "") || message;
  };
}

export function email(message = "邮箱格式不正确"): ValidationRule {
  return (value) => {
    if (!value) return true;
    return EMAIL_RE.test(String(value).trim()) || message;
  };
}

export function phone(message = "手机号格式不正确"): ValidationRule {
  return (value) => {
    if (!value) return true;
    return PHONE_RE.test(String(value).trim()) || message;
  };
}

export function minLength(min: number, message?: string): ValidationRule {
  return (value) => {
    if (!value) return true;
    return String(value).length >= min || (message ?? `长度至少 ${min} 位`);
  };
}

export function maxLength(max: number, message?: string): ValidationRule {
  return (value) => {
    if (!value) return true;
    return String(value).length <= max || (message ?? `长度不能超过 ${max} 位`);
  };
}

export function url(message = "请输入有效的链接地址"): ValidationRule {
  return (value) => {
    if (!value) return true;
    try {
      const parsed = new URL(String(value).trim());
      return ["http:", "https:"].includes(parsed.protocol) || message;
    } catch {
      return message;
    }
  };
}

export function numeric(message = "请输入有效数字"): ValidationRule {
  return (value) => {
    if (value === null || value === undefined || value === "") return true;
    return (!Number.isNaN(Number(value)) && Number.isFinite(Number(value))) || message;
  };
}
