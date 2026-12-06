import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAppStore } from "@/stores/app";

import { useAsyncAction } from "../useAsyncAction";

describe("useAsyncAction", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("tracks loading state and notifies on success", async () => {
    const appStore = useAppStore();
    const { loading, run } = useAsyncAction(async (name: string) => `hello ${name}`, { successMessage: (res) => `完成: ${res}` });

    expect(loading.value).toBe(false);
    const result = await run("world");
    expect(result).toBe("hello world");
    expect(loading.value).toBe(false);
    expect(appStore.snackbar.show).toBe(true);
    expect(appStore.snackbar.color).toBe("success");
    expect(appStore.snackbar.message).toBe("完成: hello world");
  });

  it("prevents concurrent duplicate invocations", async () => {
    let resolveFn: ((val: string) => void) | undefined;
    const spy = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveFn = resolve;
        }),
    );
    const { run } = useAsyncAction(spy);

    const p1 = run();
    const p2 = run();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(await p2).toBeUndefined();

    resolveFn?.("done");
    expect(await p1).toBe("done");
  });

  it("captures errors and notifies when errorMessage is provided", async () => {
    const appStore = useAppStore();
    const { error, run } = useAsyncAction(
      async () => {
        throw new Error("boom");
      },
      { errorMessage: "请求失败" },
    );

    const result = await run();
    expect(result).toBeUndefined();
    expect(error.value).toBeInstanceOf(Error);
    expect(appStore.snackbar.color).toBe("error");
    expect(appStore.snackbar.message).toBe("请求失败");
  });
});
