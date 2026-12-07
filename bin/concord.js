#!/usr/bin/env node

const { spawn } = require("child_process");
const { existsSync } = require("fs");
const { join } = require("path");

const projectRoot = __dirname;
const binaryName = process.platform === "win32" ? "concord.exe" : "concord";
const cargoTargetdir = process.env.CARGO_TARGET_DIR || "target";

let releaseBinary;
let debugBinary;
if (process.env.CARGO_TARGET_DIR) {
  releaseBinary = join(process.env.CARGO_TARGET_DIR, "release", binaryName);
  debugBinary = join(process.env.CARGO_TARGET_DIR, "debug", binaryName);
} else {
  releaseBinary = join(
    projectRoot,
    "..",
    cargoTargetdir,
    "release",
    binaryName,
  );
  debugBinary = join(projectRoot, "..", cargoTargetdir, "debug", binaryName);
}

function main() {
  let binaryPath;
  if (existsSync(releaseBinary)) {
    binaryPath = releaseBinary;
  } else if (existsSync(debugBinary)) {
    binaryPath = debugBinary;
  } else {
    console.error("Concord binary not found. Building release version...");
  }

  if (!binaryPath) {
    console.error("Concord binary not found. Building release version...");
    const buildProcess = spawn("cargo", ["build", "--release"], {
      cwd: join(projectRoot, ".."),
      stdio: "inherit",
      shell: true,
    });

    buildProcess.on("close", (code) => {
      if (code !== 0) {
        console.error("Failed to build concord");
        process.exit(1);
      }
      binaryPath = releaseBinary;
      runBinary(binaryPath);
    });
    return;
  }

  runBinary(binaryPath);
}

function runBinary(path) {
  const child = spawn(path, process.argv.slice(2), {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  child.on("close", (code) => process.exit(code));
}

main();
