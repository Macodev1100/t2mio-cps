/**
 * Descarga chromedriver alineado con Chrome y lo coloca en node_modules.
 */
const fs = require("fs");
const path = require("path");
const https = require("https");
const { execFileSync } = require("child_process");

const VERSION = process.env.CHROMEDRIVER_VERSION || "148.0.7778.179";
const ZIP_URL = `https://storage.googleapis.com/chrome-for-testing-public/${VERSION}/win64/chromedriver-win64.zip`;
const TARGET_DIR = path.join(__dirname, "..", "node_modules", "chromedriver", "lib", "chromedriver");
const TARGET_EXE = path.join(TARGET_DIR, "chromedriver.exe");

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (res) => {
        if (res.statusCode === 302 || res.statusCode === 301) {
          file.close();
          fs.unlinkSync(dest);
          return download(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          reject(new Error(`Download failed: ${res.statusCode}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => file.close(resolve));
      })
      .on("error", reject);
  });
}

function extractWithPowerShell(zipPath, destDir) {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  const ps = `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`;
  execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
}

async function main() {
  const force =
    process.env.CHROMEDRIVER_FORCE_DOWNLOAD === "true" ||
    process.argv.includes("--force");

  if (fs.existsSync(TARGET_EXE) && !force) {
    console.log("chromedriver.exe already present:", TARGET_EXE);
    return;
  }

  fs.mkdirSync(TARGET_DIR, { recursive: true });
  const zipPath = path.resolve(TARGET_DIR, "chromedriver-win64.zip");
  const extractDir = path.resolve(TARGET_DIR, "_extract");

  console.log("Downloading ChromeDriver", VERSION);
  await download(ZIP_URL, zipPath);
  extractWithPowerShell(zipPath, extractDir);

  const nestedExe = path.join(extractDir, "chromedriver-win64", "chromedriver.exe");
  if (!fs.existsSync(nestedExe)) {
    throw new Error(`chromedriver.exe not found after extract: ${nestedExe}`);
  }

  fs.copyFileSync(nestedExe, TARGET_EXE);
  fs.rmSync(zipPath, { force: true });
  fs.rmSync(extractDir, { recursive: true, force: true });
  console.log("ChromeDriver ready:", TARGET_EXE);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
