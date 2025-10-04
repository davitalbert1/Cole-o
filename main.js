import { app, BrowserWindow } from "electron";
import { createServer } from "http";
import next from "next";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch";

// Simula __dirname no ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = 3001;

const nextApp = next({ dev: false, dir: __dirname });
const handle = nextApp.getRequestHandler();

async function startNextServer() {
  await nextApp.prepare();

  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      handle(req, res);
    });

    server.listen(port, (err) => {
      if (err) reject(err);
      else {
        console.log(`> Next.js server rodando em http://localhost:${port}`);
        resolve();
      }
    });
  });
}

/**
 * Espera até que o servidor responda OK ou até o timeout
 * @param {string} url URL para checar
 * @param {number} timeout Tempo máximo para esperar em ms (default 10000)
 */
async function waitForServer(url, timeout = 10000) {
  const start = Date.now();

  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return;
      } else {
        console.log(`Resposta do servidor: ${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.log("Erro no fetch:", err.message);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  throw new Error(`Servidor não respondeu em ${timeout}ms`);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadURL(`http://localhost:${port}`);
  win.webContents.openDevTools();
}

app.whenReady().then(async () => {
  try {
    await startNextServer();
    await waitForServer(`http://localhost:${port}`); // Espera o servidor responder
    createWindow();
  } catch (err) {
    console.error("Erro ao iniciar a aplicação:", err);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
