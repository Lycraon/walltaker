import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pruneRoot = path.join(root, ".turbo", "prune");
const turbo = process.platform === "win32"
  ? path.join(root, "node_modules", "@turbo", "windows-64", "bin", "turbo.exe")
  : path.join(root, "node_modules", "turbo", "bin", "turbo");
const targets = JSON.parse(readFileSync(path.join(root, "docker-targets.json"), "utf8"));
const names = process.argv.slice(2);
const workspaceOutput = spawnSync(
  turbo,
  ["ls", "--output=json", "--no-update-notifier"],
  { cwd: root, encoding: "utf8", shell: false },
);
if (workspaceOutput.status !== 0) {
  process.exit(workspaceOutput.status ?? 1);
}
const jsonStart = workspaceOutput.stdout.indexOf("{");
const workspaces = JSON.parse(workspaceOutput.stdout.slice(jsonStart)).packages.items;
const selected = names.length
  ? names.map((name) => name.replaceAll("_", "-"))
  : workspaces.map((workspace) => workspace.path.split(/[\\/]/).pop());

rmSync(pruneRoot, { recursive: true, force: true });
mkdirSync(pruneRoot, { recursive: true });

for (const name of selected) {
  const folder = name === "node-web" ? "web" : name;
  const target = targets[folder];
  const workspace = workspaces.find((item) => item.path.split(/[\\/]/).pop() === folder);
  if (!workspace) {
    throw new Error(`Unknown Docker target: ${name}`);
  }

  const outDir = path.join(pruneRoot, folder);
  const result = spawnSync(
    turbo,
    ["prune", workspace.name, "--docker", `--out-dir=${outDir}`],
    { cwd: root, stdio: "inherit", shell: false },
  );

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function copyInto(source, destination) {
  if (!existsSync(source)) {
    throw new Error(`Missing Docker source: ${path.relative(root, source)}`);
  }
  mkdirSync(path.dirname(destination), { recursive: true });
  cpSync(source, destination, { recursive: true });
}

for (const name of selected) {
  const folder = name === "node-web" ? "web" : name;
  const target = targets[folder];
  const workspace = workspaces.find((item) => item.path.split(/[\\/]/).pop() === folder);
  const full = path.join(pruneRoot, folder, "full");
  copyInto(path.join(full, workspace.path), full);
  copyInto(path.join(pruneRoot, folder, "json", "package-lock.json"), path.join(full, "package-lock.json"));
  for (const file of target?.prune ?? []) {
    copyInto(path.join(root, file), path.join(full, file));
  }
}
