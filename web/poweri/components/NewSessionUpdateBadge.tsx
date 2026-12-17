"use client";

import { useI18n } from "@/hooks/useI18n";
import { tp } from "@/poweri/lib/i18n";
import { useAppUpdate } from "@/poweri/hooks/useAppUpdate";

/**
 * 新会话首页版本号旁的更新标识。
 *
 * 有新版时显示「↑ vX」按钮；点击调用与 设置 → 通用 →「版本与更新」相同的
 * upgrade() 状态机（安装 → 重启服务 → 轮询就绪 → 自动刷新页面）。升级中
 * 显示进度文案，失败后点击可重新检查再试。仅壳模式且支持应用内升级时渲染
 * （纯浏览器/dev 无应用内升级）。
 */
export function NewSessionUpdateBadge() {
  const { locale } = useI18n();
  const { state, check, upgrade } = useAppUpdate();

  if (state.mode !== "shell" || !state.canUpgrade || !state.latest) return null;

  const latest = state.latest;
  const busy = state.phase === "installing" || state.phase === "restarting" || state.phase === "reloading";
  const failed = state.phase === "error";

  const label = failed
    ? tp(locale, "appUpdate.upgradeFailed")
    : state.phase === "installing"
      ? tp(locale, "appUpdate.downloading")
      : state.phase === "restarting"
        ? tp(locale, "appUpdate.restarting")
        : state.phase === "reloading"
          ? tp(locale, "appUpdate.reloading")
          : tp(locale, "appUpdate.upgradeTo", { version: latest });

  const handleClick = () => {
    if (busy) return;
    if (failed) {
      // 升级失败后回到空闲态（check_update 命中缓存会带回 latest），再点一次即可重试
      void check(false);
      return;
    }
    void upgrade();
  };

  return (
    <button
      type="button"
      className="new-session-update"
      onClick={handleClick}
      disabled={busy}
      title={failed && state.message ? state.message : label}
      aria-label={label}
      aria-live="polite"
    >
      {busy || failed ? (
        <span>{label}</span>
      ) : (
        <>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
          <span>v{latest}</span>
        </>
      )}
    </button>
  );
}
