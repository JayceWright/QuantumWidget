const { app, BrowserWindow, session, globalShortcut, ipcMain, screen } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('use-fake-ui-for-media-stream');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win;
let isInteractive = false;

function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    win = new BrowserWindow({
        width: width,
        height: height,
        x: 0,
        y: 0,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        focusable: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            backgroundThrottling: false
        }
    });

    win.setAlwaysOnTop(true, 'screen-saver', 1);
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

    // Окно теперь всегда на весь экран и неподвижно. 
    // Перетаскивание будет обрабатываться внутри рендерера для самой сферы.
    win.setIgnoreMouseEvents(true, { forward: true });

    globalShortcut.register('Alt+Shift+Q', () => {
        if (win.isVisible()) win.hide();
        else {
            win.show();
            win.setAlwaysOnTop(true, 'screen-saver', 1);
        }
    });

    globalShortcut.register('Alt+Shift+E', () => {
        isInteractive = !isInteractive;
        win.setIgnoreMouseEvents(!isInteractive, { forward: true });
        win.webContents.send('interaction-mode', isInteractive);
        if (isInteractive) win.focus();
    });

    session.defaultSession.setPermissionCheckHandler(() => true);
    session.defaultSession.setPermissionRequestHandler((wc, p, cb) => cb(true));

    win.loadFile('index.html');

    win.on('blur', () => {
        if (win) win.setAlwaysOnTop(true, 'screen-saver', 1);
    });
}

app.whenReady().then(createWindow);

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});