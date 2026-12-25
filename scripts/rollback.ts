/**
 * Automated Rollback Script
 * ---------------------------------------------------------------------------
 * Supports Kubernetes (`--target k8s`), Docker Compose (`--target docker`),
 * or Git release revert (`--target git`) when post-deploy health gates fail.
 */

import { execSync } from "child_process";

const args = process.argv.slice(2);
const targetIdx = args.indexOf("--target");
const dryRun = args.includes("--dry-run");
const target =
  targetIdx !== -1 && args[targetIdx + 1] ? args[targetIdx + 1] : "k8s";

function runStep(cmd: string) {
  console.log(JSON.stringify({ event: "rollback.step", cmd, dryRun }));
  if (!dryRun) {
    execSync(cmd, { stdio: "inherit" });
  }
}

try {
  if (target === "k8s") {
    runStep("kubectl rollout undo deployment/nyayshakti-web");
    runStep(
      "kubectl rollout status deployment/nyayshakti-web --timeout=120s"
    );
  } else if (target === "docker") {
    runStep("docker compose pull app");
    runStep("docker compose up -d --no-deps --scale app=3 app");
  } else if (target === "git") {
    runStep("git revert --no-edit HEAD");
  } else {
    throw new Error(`Unsupported rollback target: ${target}`);
  }

  console.log(JSON.stringify({ ok: true, target, dryRun }));
} catch (err) {
  console.error(
    JSON.stringify({
      ok: false,
      target,
      error: err instanceof Error ? err.message : String(err),
    })
  );
  process.exit(1);
}
