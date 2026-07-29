import { spawn } from "node:child_process";

if (process.argv.includes("--help")) {
  console.log("Starts the Aarudhra Smart Store API and React client together.");
  console.log("Server: npm run dev --prefix server");
  console.log("Client: npm run dev --prefix client");
  process.exit(0);
}

const processes = [
  spawn("npm run dev --prefix server", { stdio: "inherit", shell: true }),
  spawn("npm run dev --prefix client", { stdio: "inherit", shell: true })
];

function stopAll(code = 0) {
  for (const child of processes) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));

for (const child of processes) {
  child.on("exit", (code) => {
    if (code && code !== 0) stopAll(code);
  });
}