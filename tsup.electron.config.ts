import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "tsup";

const DEFAULT_OUT_DIR = "electron/dist";

export default defineConfig((overrideOptions) => {
  const targetOutDir = overrideOptions.outDir ?? DEFAULT_OUT_DIR;
  const includesMain = !overrideOptions.entry
    || (Array.isArray(overrideOptions.entry)
      ? overrideOptions.entry.some((item) => item.endsWith("main.ts"))
      : "main" in overrideOptions.entry);

  return {
    entry: {
      main: "electron/src/main.ts",
      preload: "electron/src/preload.ts",
      "computer-use-mcp": "electron/src/computer-use-mcp.ts",
      "memory-mcp": "electron/src/memory-mcp.ts",
      "project-apps-mcp": "electron/src/project-apps-mcp.ts",
      "cc-import-worker": "electron/src/cc-import-worker.ts",
      "runtime-history-worker": "electron/src/lib/runtime/history-worker.ts",
      "history-worker": "electron/src/lib/history/worker.ts",
      "embedding-worker": "electron/src/lib/history/embedding-worker.ts",
    },
    outDir: DEFAULT_OUT_DIR,
    format: ["cjs"],
    target: "es2020",
    platform: "node",
    // node:sqlite is prefix-only; stripping "node:" turns it into a missing npm package.
    removeNodeProtocol: false,
    splitting: false,
    clean: true,
    external: [
      "electron",
      "node-pty",
      "electron-liquid-glass",
      "@anthropic-ai/claude-agent-sdk",
      "posthog-node",
      "@huggingface/transformers",
      "@trycua/cua-driver",
      "@trycua/cua-driver/electron",
    ],
    // The unpacked Computer Use helper cannot resolve dependencies inside app.asar.
    // Bundle Zod (including its v3/v4 subpaths) alongside the MCP SDK.
    noExternal: ["@modelcontextprotocol/sdk", "zod"],
    treeshake: true,
    onSuccess: async () => {
      if (!includesMain) return;
      const source = path.resolve(__dirname, "shared/lib/fingerprint/modeltrace-bank.json");
      const outRoot = path.isAbsolute(targetOutDir) ? targetOutDir : path.resolve(__dirname, targetOutDir);
      const destination = path.join(outRoot, "modeltrace-bank.json");
      if (fs.existsSync(source)) {
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.copyFileSync(source, destination);
      }
    },
  };
});
