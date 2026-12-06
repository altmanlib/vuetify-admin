import { reactive } from "vue";

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: "primary" | "error" | "warning" | "success";
}

interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  confirmColor: "primary" | "error" | "warning" | "success";
}

const state = reactive<ConfirmState>({ open: false, title: "确认操作", message: "", confirmText: "确认", cancelText: "取消", confirmColor: "primary" });

let resolver: ((result: boolean) => void) | null = null;

export function confirm(options: ConfirmOptions | string): Promise<boolean> {
  const opts: ConfirmOptions = typeof options === "string" ? { message: options } : options;

  if (resolver) {
    resolver(false);
    resolver = null;
  }

  state.title = opts.title || "确认操作";
  state.message = opts.message;
  state.confirmText = opts.confirmText || "确认";
  state.cancelText = opts.cancelText || "取消";
  state.confirmColor = opts.confirmColor || "primary";
  state.open = true;

  return new Promise<boolean>((resolve) => {
    resolver = resolve;
  });
}

export function resolveConfirm(result: boolean) {
  state.open = false;
  if (resolver) {
    const fn = resolver;
    resolver = null;
    fn(result);
  }
}

export function useConfirmState() {
  return { state, resolveConfirm };
}
