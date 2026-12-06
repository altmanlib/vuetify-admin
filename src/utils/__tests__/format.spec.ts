import { describe, expect, it } from "vitest";

import { formatCurrency, formatDateTime, formatFileSize, formatNumber, formatPercent } from "../format";

describe("format utils", () => {
  it("formats numbers, currency, and percentages", () => {
    expect(formatNumber(12480)).toBe("12,480");
    expect(formatNumber(null)).toBe("-");
    expect(formatCurrency(482900)).toBe("¥ 482,900");
    expect(formatCurrency(undefined)).toBe("-");
    expect(formatPercent(12.345)).toBe("12.3%");
    expect(formatPercent(99.8, 2)).toBe("99.80%");
  });

  it("formats dates and file sizes", () => {
    const date = new Date(2026, 10, 5, 9, 8, 7);
    expect(formatDateTime(date)).toBe("2026-11-05 09:08:07");
    expect(formatDateTime(date, false)).toBe("2026-11-05");
    expect(formatDateTime("invalid")).toBe("-");

    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatFileSize(-1)).toBe("-");
  });
});
