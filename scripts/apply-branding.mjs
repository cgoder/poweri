#!/usr/bin/env node
/**
 * PowerI Brand Overlay — idempotently applies PowerI branding on top of a
 * clean upstream agegr/pi-web checkout in `web/`.
 *
 * Usage: node scripts/apply-branding.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const brandingDir = path.join(repoRoot, "branding");
const webDir = path.join(repoRoot, "web");

function copyRecursive(srcDir, dstDir) {
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dst, { recursive: true });
      count += copyRecursive(src, dst);
    } else if (entry.isFile()) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      count += 1;
    }
  }
  return count;
}

function patchFile(relPath, transform) {
  const fullPath = path.join(webDir, relPath);
  const before = fs.readFileSync(fullPath, "utf8");
  const after = transform(before, relPath);
  if (after !== before) {
    fs.writeFileSync(fullPath, after, "utf8");
    return true;
  }
  return false;
}

// 1. Copy static brand assets + poweri-brand.css into web/
const copied = copyRecursive(brandingDir, webDir);

// 2. Import poweri-brand.css at the end of web/app/globals.css
const IMPORT_LINE = '@import "./poweri-brand.css";';
const globalsChanged = patchFile("app/globals.css", (content) => {
  if (content.includes(IMPORT_LINE)) return content;
  return `${content.trimEnd()}\n\n${IMPORT_LINE}\n`;
});

// 3. Patch web/package.json package name → @poweri/poweri-web
const pkgChanged = patchFile("package.json", (content) => {
  const pkg = JSON.parse(content);
  if (pkg.name === "@poweri/poweri-web") return content;
  pkg.name = "@poweri/poweri-web";
  return `${JSON.stringify(pkg, null, 2)}\n`;
});

// 4. Patch web/app/layout.tsx metadata brand strings ("Pi Web" → "PowerI")
const layoutChanged = patchFile("app/layout.tsx", (content) => {
  return content
    .replaceAll('title: "Pi Web"', 'title: "PowerI"')
    .replaceAll('applicationName: "Pi Web"', 'applicationName: "PowerI"')
    .replaceAll(
      'description: "Pi Web interface for the pi coding agent"',
      'description: "PowerI interface for the pi coding agent"',
    );
});

// 5. Patch web/components/AppShell.tsx window title ("Pi Web" → "PowerI")
const shellChanged = patchFile("components/AppShell.tsx", (content) => {
  return content
    .replace(
      'const windowTitle = activeCwdName ? `${activeCwdName} - Pi Web` : "Pi Web";',
      'const windowTitle = activeCwdName ? `${activeCwdName} - PowerI` : "PowerI";',
    )
    .replace(
      '<div ref={topBarRef} style={{ flexShrink: 0, background: "var(--bg-panel)" }}>',
      '<div ref={topBarRef} style={{ flexShrink: 0, background: "var(--bg)" }}>',
    );
});

// 6. Patch web/components/ChatWindow.tsx hero brand name & crisp logo intrinsic size
const chatChanged = patchFile("components/ChatWindow.tsx", (content) => {
  return content
    .replace(
      '<Image src="/icons/icon-192.png" width={40} height={40} alt="" priority className="new-session-logo" />',
      '<Image src="/icons/power-bot-brand-default.svg" width={128} height={128} alt="PowerI" priority className="new-session-logo" />',
    )
    .replace(
      '<span className="new-session-brand-name">Pi Web</span>',
      '<span className="new-session-brand-name">PowerI</span>',
    );
});

const patched = [
  globalsChanged && "app/globals.css",
  pkgChanged && "package.json",
  layoutChanged && "app/layout.tsx",
  shellChanged && "components/AppShell.tsx",
  chatChanged && "components/ChatWindow.tsx",
].filter(Boolean);

console.log(
  `[apply-branding] copied ${copied} asset(s); patched ${patched.length} file(s)${patched.length ? `: ${patched.join(", ")}` : " (already up to date)"}`,
);
