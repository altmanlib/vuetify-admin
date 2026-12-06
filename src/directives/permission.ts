import type { Directive } from "vue";

import { useAuthStore } from "@/stores/auth";
import type { PermissionCode } from "@/types/auth";

type PermissionValue = PermissionCode | PermissionCode[];

const ORIGINAL_DISPLAY = Symbol("original-display");

interface HtmlElementWithDisplay extends HTMLElement {
  [ORIGINAL_DISPLAY]?: string;
}

function updateVisibility(el: HtmlElementWithDisplay, value: PermissionValue | undefined, allMode: boolean) {
  if (!value) return;
  if (el[ORIGINAL_DISPLAY] === undefined) {
    el[ORIGINAL_DISPLAY] = el.style.display;
  }
  const auth = useAuthStore();
  const allowed = auth.hasPermission(value, allMode ? "all" : "any");
  el.style.display = allowed ? el[ORIGINAL_DISPLAY] || "" : "none";
}

export const permissionDirective: Directive<HtmlElementWithDisplay, PermissionValue> = {
  mounted(el, binding) {
    updateVisibility(el, binding.value, Boolean(binding.modifiers.all));
  },
  updated(el, binding) {
    updateVisibility(el, binding.value, Boolean(binding.modifiers.all));
  },
};
