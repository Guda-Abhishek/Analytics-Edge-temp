const { app, BrowserWindow } = require('electron');
const path = require('path');
function createWindow () {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  // load local dev server or built frontend
  win.loadURL('http://localhost:5173').catch(() => {
    win.loadFile(path.join(__dirname, '..', 'frontend', 'index.html'));
  });
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
