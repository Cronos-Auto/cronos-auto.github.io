// Cross-platform port handling for `next dev`/`next start` (Windows-safe).
// dotenv-cli already loaded APP_PORT from the root .env.
import { spawn } from "node:child_process";

const mode = process.argv[2]; // "dev" or "start"
const port = process.env.APP_PORT || "4202";

const child = spawn("next", [mode, "-p", port], {
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => process.exit(code ?? 0));
