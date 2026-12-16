// App do Windows: sobe o servidor local na mesma máquina e abre a janela nele.
import { app, BrowserWindow, shell } from "electron";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

process.env.MOTION_DADOS ??= join(app.getPath("appData"), "fuseco-motion");

app.whenReady().then(async () => {
  // dist/main.js e dist/servidor.js ficam lado a lado; o caminho em variável não deixa o esbuild juntar os dois.
  await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "servidor.js")).href);
  const janela = new BrowserWindow({ width: 1440, height: 960, backgroundColor: "#04050a", title: "Fuseco Motion", autoHideMenuBar: true });
  janela.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });
  await janela.loadURL(`http://127.0.0.1:${process.env.PORTA ?? 4778}`);
});
app.on("window-all-closed", () => app.quit());
