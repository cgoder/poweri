import type { Locale } from "@/lib/i18n/types";

export type { Locale };

export const poweriMessages: Record<string, Record<string, string>> = {
  "appUpdate.upgradeTo": {
    "en": "PowerI v{version} is available. Click to upgrade",
    "zh-CN": "PowerI v{version} 可用，点击升级",
    "zh-TW": "PowerI v{version} 可用，點擊升級",
  },
  "appUpdate.upgrading": {
    "en": "Upgrading…",
    "zh-CN": "正在升级…",
    "zh-TW": "正在升級…",
  },
  "appUpdate.upgradeShort": {
    "en": "Update",
    "zh-CN": "升级",
    "zh-TW": "升級",
  },
  "appUpdate.upgradeFailed": {
    "en": "Update failed — click to retry",
    "zh-CN": "升级失败，可重试",
    "zh-TW": "升級失敗，可重試",
  },
  "appUpdate.installed": {
    "en": "v{version} installed (next start)",
    "zh-CN": "已安装 v{version}，下次启动生效",
    "zh-TW": "已安裝 v{version}，下次啟動生效",
  },
  // ---- 设置 → 通用 → 版本与更新（VersionUpdateSection） ----
  "appUpdate.sectionTitle": {
    "en": "Version & Updates",
    "zh-CN": "版本与更新",
    "zh-TW": "版本與更新",
  },
  "appUpdate.upToDate": {
    "en": "Up to date",
    "zh-CN": "已是最新版本",
    "zh-TW": "已是最新版本",
  },
  "appUpdate.checking": {
    "en": "Checking for updates…",
    "zh-CN": "正在检查更新…",
    "zh-TW": "正在檢查更新…",
  },
  "appUpdate.newVersion": {
    "en": "New version {version} available",
    "zh-CN": "发现新版本 {version}",
    "zh-TW": "發現新版本 {version}",
  },
  "appUpdate.checkNow": {
    "en": "Check for updates",
    "zh-CN": "检查更新",
    "zh-TW": "檢查更新",
  },
  "appUpdate.upgradeToVersion": {
    "en": "Upgrade to v{version}",
    "zh-CN": "升级到 {version}",
    "zh-TW": "升級到 {version}",
  },
  "appUpdate.downloading": {
    "en": "Downloading and installing…",
    "zh-CN": "正在下载安装…",
    "zh-TW": "正在下載安裝…",
  },
  "appUpdate.restarting": {
    "en": "Restarting service…",
    "zh-CN": "正在重启服务…",
    "zh-TW": "正在重啟服務…",
  },
  "appUpdate.reloading": {
    "en": "Service ready — reloading page…",
    "zh-CN": "服务已就绪，正在刷新页面…",
    "zh-TW": "服務已就緒，正在刷新頁面…",
  },
  "appUpdate.autoRestartNote": {
    "en": "The service restarts and the page reloads automatically",
    "zh-CN": "升级完成后自动重启服务并刷新页面",
    "zh-TW": "升級完成後自動重啟服務並刷新頁面",
  },
  "appUpdate.browserNoInApp": {
    "en": "In-app upgrade is unavailable in browser mode. To upgrade manually:",
    "zh-CN": "浏览器模式不支持应用内升级。手动升级：",
    "zh-TW": "瀏覽器模式不支援應用內升級。手動升級：",
  },
  "appUpdate.browserTakesEffect": {
    "en": "Takes effect after restarting the service",
    "zh-CN": "升级后重启服务生效",
    "zh-TW": "升級後重啟服務生效",
  },
  "appUpdate.devModeNote": {
    "en": "Dev mode — update checks are disabled",
    "zh-CN": "开发模式，不检查更新",
    "zh-TW": "開發模式，不檢查更新",
  },
  "appUpdate.cannotUpgrade": {
    "en": "This installation cannot be upgraded in-app",
    "zh-CN": "当前安装方式不支持应用内升级",
    "zh-TW": "當前安裝方式不支援應用內升級",
  },
  "appUpdate.lastChecked": {
    "en": "{time} checked",
    "zh-CN": "{time}检查",
    "zh-TW": "{time}檢查",
  },
  "appUpdate.upgradeFailedShort": {
    "en": "Upgrade failed",
    "zh-CN": "升级失败",
    "zh-TW": "升級失敗",
  },
  "appUpdate.copyCommand": {
    "en": "Copy",
    "zh-CN": "复制",
    "zh-TW": "複製",
  },
  "appUpdate.reloadTimeout": {
    "en": "Service restart timed out — reload the page manually",
    "zh-CN": "重启服务超时，请稍后手动刷新页面",
    "zh-TW": "重啟服務超時，請稍後手動刷新頁面",
  },
  "appUpdate.checkFailed": {
    "en": "Update check failed",
    "zh-CN": "检查更新失败",
    "zh-TW": "檢查更新失敗",
  },
};

/**
 * PowerI 多语言翻译辅助函数
 */
export function tp(locale: Locale, key: string, params?: Record<string, string | number>): string {
  const dict = poweriMessages[key];
  if (!dict) return key;
  let text = dict[locale] || dict["en"] || key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}
