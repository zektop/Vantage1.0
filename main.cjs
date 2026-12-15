const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
let win; let updateCheckInProgress = false;
autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true; autoUpdater.allowPrerelease = false; autoUpdater.fullChangelog = true;
function send(event,payload={}) { if(win&&!win.isDestroyed()) win.webContents.send('vantage:update-status',{event,version:app.getVersion(),...payload}); }
function createWindow(){ win=new BrowserWindow({width:1440,height:920,minWidth:1050,minHeight:700,show:false,backgroundColor:'#090b10',autoHideMenuBar:true,icon:path.join(__dirname,'icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}}); win.once('ready-to-show',()=>win.show()); win.loadFile(path.join(__dirname,'index.html')); win.on('closed',()=>{win=null;}); }
function configureUpdater(){
 autoUpdater.on('checking-for-update',()=>send('checking'));
 autoUpdater.on('update-available',i=>send('available',{version:i.version}));
 autoUpdater.on('update-not-available',i=>{updateCheckInProgress=false;send('not-available',{version:i.version});});
 autoUpdater.on('download-progress',p=>send('progress',{percent:Math.round(p.percent),transferred:p.transferred,total:p.total,bytesPerSecond:p.bytesPerSecond}));
 autoUpdater.on('update-downloaded',i=>{updateCheckInProgress=false;send('downloaded',{version:i.version});});
 autoUpdater.on('error',e=>{updateCheckInProgress=false;send('error',{message:String(e?.message||e).slice(0,300)});});
}
app.whenReady().then(()=>{configureUpdater();createWindow();if(app.isPackaged)setTimeout(()=>autoUpdater.checkForUpdates().catch(()=>{}),8000);app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});});
ipcMain.handle('vantage:check-updates',async()=>{if(!app.isPackaged)return {ok:false,reason:'dev-mode'};if(updateCheckInProgress)return {ok:true,reason:'already-checking'};updateCheckInProgress=true;try{await autoUpdater.checkForUpdates();return {ok:true};}catch(e){updateCheckInProgress=false;send('error',{message:String(e?.message||e).slice(0,300)});return {ok:false,reason:'check-failed'};}});
ipcMain.handle('vantage:install-update',()=>{if(!app.isPackaged)return false;autoUpdater.quitAndInstall(false,true);return true;});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
