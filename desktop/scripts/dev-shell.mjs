#!/usr/bin/env node
"use strict";

// `npm run desktop:dev` — Tauri's beforeDevCommand inside `desktop/`.
// Launches `../web` Next.js dev server (port 9527, PI_WEB_SKIP_VERSION_CHECK=1,
// PI_WEB_FRAME_ANCESTORS allowing the Vite shell iframe) and the desktop shell
// Vite dev server (port 1420) together.

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(new URL(import.meta.url).pathname);

const desktopRoot = path.join(__dirname, "..");
const webRoot = path.resolve(desktopRoot, "..", "web");

const nextBin = require.resolve("next/dist/bin/next", { paths: [webRoot] });
const vitePkg = require.resolve("vite/package.json", { paths: [desktopRoot] });
const viteBin = path.join(
  path.dirname(vitePkg),
  JSON.parse(fs.readFileSync(vitePkg, "utf8")).bin.vite,
);

const children = [];

function run(name, cwd, entry, args, extraEnv = {}) {
  const child = spawn(process.execPath, [entry, ...args], {
    cwd,
    env: { ...process.env, ...extraEnv },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);
  child.on("exit", (code, signal) => {
    console.log(`[dev-shell] ${name} exited (${signal || code})`);
    shutdown();
  });
  children.push(child);
}

function shutdown() {
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGTERM");
    }
  }
  setTimeout(() => process.exit(0), 300);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

run("next dev", webRoot, nextBin, ["dev", "-H", "127.0.0.1", "-p", "9527"], {
  PI_WEB_SKIP_VERSION_CHECK: "1",
  // pi-web 0.22+ sends frame-ancestors 'self' / X-Frame-Options: SAMEORIGIN on
  // pages; the shell embeds it in a cross-origin iframe, so name its origins.
  PI_WEB_FRAME_ANCESTORS:
    "http://localhost:1420,http://127.0.0.1:1420,tauri://localhost,http://tauri.localhost,https://tauri.localhost",
});
run("vite", desktopRoot, viteBin, ["--config", path.join(desktopRoot, "vite.config.ts")]);
