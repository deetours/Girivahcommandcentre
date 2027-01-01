const { spawnSync } = require("node:child_process");
const path = require("node:path");

const args = process.argv.slice(2);
const nextBin = path.join(__dirname, "node_modules", "next", "dist", "bin", "next");
const fixPath = path.join(__dirname, "exfat-fix.cjs").replace(/\\/g, "/");

const env = { ...process.env };
if (process.platform === "win32") {
  const existing = env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ` : "";
  env.NODE_OPTIONS = `${existing}--require "${fixPath}"`;
}

const result = spawnSync(process.execPath, [nextBin, ...args], {
  stdio: "inherit",
  env,
});

process.exit(result.status ?? 1);
