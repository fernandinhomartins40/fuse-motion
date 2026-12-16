// App do Windows: sobe o servidor local na mesma máquina e abre a janela nele.
import { app, BrowserWindow, screen, shell } from "electron";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

process.env.MOTION_DADOS ??= join(app.getPath("appData"), "fuse-motion");
if (app.isPackaged) {
  process.env.MOTION_EXIGIR_LICENCA = "1";
  process.env.MOTION_RECURSOS = process.resourcesPath;
  // Os agentes rodam `node` (tsc, scripts) e o PC do cliente pode não ter Node: o próprio exe faz esse papel.
  const bin = join(process.env.MOTION_DADOS, "bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "node.cmd"), `@set ELECTRON_RUN_AS_NODE=1\r\n@"${process.execPath}" %*\r\n`);
  process.env.PATH = `${bin};${process.env.PATH ?? ""}`;
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  let janela: BrowserWindow | undefined;
  app.on("second-instance", () => {
    if (janela?.isMinimized()) janela.restore();
    janela?.focus();
  });
  app.whenReady().then(async () => {
    // dist/main.js e dist/servidor.js ficam lado a lado; o caminho em variável não deixa o esbuild juntar os dois.
    await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "servidor.js")).href);
    const tela = screen.getPrimaryDisplay().workAreaSize; // notebook pequeno: a janela nunca passa da tela
    janela = new BrowserWindow({ width: Math.min(1440, tela.width), height: Math.min(960, tela.height), minWidth: 900, minHeight: 560, backgroundColor: "#070809", title: "Fusemotion", autoHideMenuBar: true });
    janela.webContents.setWindowOpenHandler(({ url }) => {
      void shell.openExternal(url);
      return { action: "deny" };
    });
    await janela.loadURL(`http://127.0.0.1:${process.env.PORTA ?? 4778}`);
  });
  app.on("window-all-closed", () => app.quit());
}
