/**
 * PowerI 产品层：Tauri IPC 桥与剪贴板辅助。
 *
 * poweri 页面运行在远程 iframe（dev server / 已安装 npm 包）里，无法直接调用
 * Tauri IPC（__TAURI_INTERNALS__ 只注入本地 shell 页面）。因此：
 *   1. 先探测 window.__TAURI_INTERNALS__ / window.__TAURI__（本地页面场景）
 *   2. 否则通过 postMessage 桥（poweri → shell → invoke → 回传）转发
 *   3. 都不存在（纯浏览器）返回 null
 * 桥协议与 desktop/src-tauri/shell/main.ts 的 message 监听器对应。
 */

let bridgeListenerInstalled = false;
let bridgeSeq = 0;
const bridgePending = new Map<
  number,
  { resolve: (v: unknown) => void; reject: (e: Error) => void }
>();

function installBridgeListener(): void {
  if (bridgeListenerInstalled) return;
  bridgeListenerInstalled = true;
  window.addEventListener("message", (event) => {
    const data = event.data as
      | { source?: string; type?: string; id?: number; ok?: boolean; result?: unknown; error?: string }
      | null;
    if (!data || data.source !== "poweri-shell" || data.type !== "invoke-result") return;
    const pending = bridgePending.get(data.id ?? -1);
    if (!pending) return;
    bridgePending.delete(data.id!);
    if (data.ok) pending.resolve(data.result);
    else pending.reject(new Error(data.error ?? "invoke failed"));
  });
}

/**
 * 调用 Tauri 命令。
 * - 返回命令结果（成功）
 * - reject：IPC 存在但调用失败（命令不存在/被拒/桥超时）
 * - 返回 null：纯浏览器环境（无 IPC 无桥）
 *
 * `timeoutMs` 只约束 postMessage 桥（直接 IPC 无桥超时）。命令可能要下载/安装
 * 时（`upgrade_poweri`）必须显式给足余量，否则桥超时会误报失败——Rust 侧此时仍
 * 在正常干活。可调命令清单见壳侧 BRIDGE_COMMANDS。
 */
export async function tauriInvoke<T = unknown>(
  cmd: string,
  args?: unknown,
  timeoutMs = 3000,
): Promise<T | null> {
  const internals = (window as unknown as { __TAURI_INTERNALS__?: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } }).__TAURI_INTERNALS__;
  const globalTauri = (window as unknown as { __TAURI__?: { core?: { invoke: (cmd: string, args?: unknown) => Promise<unknown> }; invoke?: (cmd: string, args?: unknown) => Promise<unknown> } }).__TAURI__;
  const directInvoke = internals?.invoke ?? globalTauri?.core?.invoke ?? globalTauri?.invoke;
  if (typeof directInvoke === "function") {
    return (await directInvoke(cmd, args)) as T;
  }
  // postMessage 桥（poweri 在 iframe 内 → shell 转发）
  if (window.parent && window.parent !== window) {
    installBridgeListener();
    const id = ++bridgeSeq;
    return new Promise<T | null>((resolve, reject) => {
      const timer = setTimeout(() => {
        bridgePending.delete(id);
        reject(new Error("IPC bridge timeout"));
      }, timeoutMs);
      bridgePending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v as T);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      window.parent.postMessage({ source: "poweri", type: "invoke", id, cmd, args }, "*");
    });
  }
  return null;
}

/**
 * 复制文本到剪贴板
 *
 * 优先级：
 * 1. Tauri 原生剪贴板插件（plugin:clipboard-manager|write_text）——WKWebView 里
 *    navigator.clipboard 权限不可靠，原生剪贴板 100% 可靠
 * 2. navigator.clipboard.writeText（浏览器）
 * 3. execCommand('copy') 旧 API 兜底（失败时抛错，调用方可见）
 */
export async function copyToClipboard(text: string): Promise<void> {
  // 1. Tauri 原生剪贴板插件（直接 IPC 或 postMessage 桥）
  try {
    const result = await tauriInvoke("plugin:clipboard-manager|write_text", { text });
    if (result !== null) return;
  } catch (e) {
    console.warn("clipboard plugin invoke failed:", e);
  }

  // 2. 浏览器 clipboard API
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch (e) {
    console.warn("navigator.clipboard.writeText failed:", e);
  }

  // 3. execCommand('copy') 旧 API 兜底
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
  if (!ok) {
    throw new Error("execCommand('copy') 返回 false，剪贴板不可用");
  }
}
