import { ref } from "vue";

import { useAppStore } from "@/stores/app";

export function useCopy() {
  const appStore = useAppStore();
  const copied = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  async function copy(text: string, label?: string): Promise<boolean> {
    if (!text) return false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } else {
        return false;
      }

      copied.value = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        copied.value = false;
      }, 1500);

      appStore.notify(label ? `已复制${label}` : "已复制到剪贴板", "success");
      return true;
    } catch {
      appStore.notify("复制失败，请手动复制", "error");
      return false;
    }
  }

  return { copy, copied };
}
