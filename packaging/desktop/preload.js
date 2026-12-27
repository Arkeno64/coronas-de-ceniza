// Puente mínimo entre el juego y Steam. En el juego: if (window.valdmoraSteam) valdmoraSteam.achievement('PRIMERA_VICTORIA')
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('valdmoraSteam', {
  info: () => ipcRenderer.invoke('steam:info'),
  achievement: name => ipcRenderer.invoke('steam:achievement', name),
  clearAchievement: name => ipcRenderer.invoke('steam:clearAchievement', name),
});
contextBridge.exposeInMainWorld('valdmoraDesktop', { platform: process.platform, gpu: () => ipcRenderer.invoke('app:gpu') });
