const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  analyzeDeck: (decklist) => ipcRenderer.invoke('analyze-deck', decklist),
  getAllCards: () => ipcRenderer.invoke('get-all-cards'),
  getCharacters: () => ipcRenderer.invoke('get-characters'),
  getSkillsForCharacter: (character) => ipcRenderer.invoke('get-skills-for-character', character),
  autoBuildDeck: (character, skill) => ipcRenderer.invoke('auto-build-deck', character, skill),
  getConfig: () => ipcRenderer.invoke('get-config'),
  updateConfig: (config) => ipcRenderer.invoke('update-config', config),
  selectLocalFile: (title) => ipcRenderer.invoke('select-local-file', title),
  reloadDatabase: () => ipcRenderer.invoke('reload-database')
});
