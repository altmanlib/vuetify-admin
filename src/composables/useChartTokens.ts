import { computed } from "vue";
import { useTheme } from "vuetify";

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveBodyFont(): string {
  if (typeof window === "undefined") return "sans-serif";
  const val = getComputedStyle(document.documentElement).getPropertyValue("--v-font-body").trim();
  return val || "sans-serif";
}

export function useChartTokens() {
  const theme = useTheme();
  const isDark = computed(() => theme.global.current.value.dark);
  const bodyFont = resolveBodyFont();

  const tokens = computed(() => {
    const c = theme.global.current.value.colors;
    const v = theme.global.current.value.variables;
    const primary = String(c.primary);
    const accent = String(c.accent);
    const success = String(c.success);
    const warning = String(c.warning);
    const info = String(c.info);
    const error = String(c.error);
    const surface = String(c.surface);
    const onSurface = String(c["on-surface"]);
    const onSurfaceVariant = String(c["on-surface-variant"]);
    const borderHex = String(v["border-color"] || onSurface);
    const borderOpacity = Number(v["border-opacity"] ?? (isDark.value ? 0.14 : 0.08));

    return {
      primary,
      accent,
      success,
      warning,
      info,
      error,
      surface,
      palette: [primary, accent, success, warning, info, error],
      textColor: onSurfaceVariant,
      tooltipTextColor: onSurface,
      borderColor: hexToRgba(borderHex, borderOpacity),
      splitLineColor: hexToRgba(borderHex, isDark.value ? 0.14 : 0.07),
      tooltipExtraCssText: isDark.value
        ? "border-radius: 10px; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.42); font-variant-numeric: tabular-nums;"
        : "border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08); font-variant-numeric: tabular-nums;",
      barRadius: [5, 5, 0, 0] as [number, number, number, number],
      bodyFont,
    };
  });

  return { isDark, tokens, hexToRgba };
}
