const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const net = require("net");

const ROOT = path.resolve(__dirname, "..");
const URL = "http://localhost:3000";

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(port, ms = 12000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (await isPortOpen(port)) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function run() {
  const alreadyRunning = await isPortOpen(3000);
  const serverProc = alreadyRunning
    ? null
    : spawn("node", ["server.js"], {
        cwd: ROOT,
        stdio: "ignore",
        windowsHide: true,
      });

  const ready = await waitForPort(3000);
  if (!ready) throw new Error("Server non raggiungibile su :3000");

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForFunction(() => !!window.game && !!window.GameStore, { timeout: 20000 });

  await page.evaluate(() => {
    window.GameStore.init("human");
    window.game.scene.start("VillageScene");
  });
  await page.waitForTimeout(1300);
  await page.screenshot({ path: "screenshot-village.png", fullPage: true });

  await page.evaluate(() => {
    window.game.scene.start("ForestScene", { stage: 8 });
  });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "screenshot-forest.png", fullPage: true });

  await browser.close();
  if (serverProc) serverProc.kill("SIGTERM");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
