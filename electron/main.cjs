const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { GoogleGenAI } = require('@google/genai');

let cachedCards = [];
let cachedCharacters = [];
let cachedSkills = [];

let config = {
  cardsPath: '',
  skillsPath: '',
  geminiApiKey: ''
};

let configPath;

function loadConfig() {
  try {
    configPath = path.join(app.getPath('userData'), 'config.json');
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } else {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    }
  } catch (e) {
    console.error("Failed to load config:", e);
  }
}

function findDefaultPath(fileName, fallbackPath) {
  try {
    const cwd = process.cwd();
    const appPath = app.getAppPath();
    const possiblePaths = [
      path.join(appPath, 'aggregate', fileName),
      path.join(appPath, fileName),
      path.join(cwd, 'aggregate', fileName),
      path.join(cwd, fileName),
      fallbackPath
    ];
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        return p;
      }
    }
  } catch (e) {
    console.error("Error finding default paths:", e);
  }
  return '';
}

function loadDatabase() {
  loadConfig();
  
  const cardsPath = config.cardsPath || findDefaultPath('cards.json', 'C:/Users/ACER/Desktop/aggregate/cards.json');
  const skillsPath = config.skillsPath || findDefaultPath('skills.json', 'C:/Users/ACER/Desktop/aggregate/skills.json');
  
  console.log(`Loading database using cardsPath: ${cardsPath}, skillsPath: ${skillsPath}`);
  
  cachedCards = [];
  cachedSkills = [];
  cachedCharacters = [];
  const charSet = new Set();

  if (cardsPath && fs.existsSync(cardsPath)) {
    try {
      const data = fs.readFileSync(cardsPath, 'utf8');
      const rawCards = JSON.parse(data);
      cachedCards = rawCards.filter(c => c.cardType !== 'skill').map(c => ({
        id: c.passwords && c.passwords.length > 0 ? parseInt(c.passwords[0]) : (c.externalIDs?.dbID || Math.floor(Math.random() * 1000000)),
        name: c.text?.en?.name || 'Unknown',
        desc: c.text?.en?.effect || c.text?.en?.desc || '',
        type: c.cardType,
        card_images: c.images && c.images.length > 0 ? [{
          image_url_small: c.images[0].art || c.images[0].card || 'https://images.ygoprodeck.com/images/cards/86988864.jpg'
        }] : [],
        character: c.character || null
      }));
    } catch (err) {
      console.error("Failed to parse cards JSON:", err);
    }
  } else {
    console.warn("Cards database file not found.");
  }

  if (skillsPath && fs.existsSync(skillsPath)) {
    try {
      const skillsData = fs.readFileSync(skillsPath, 'utf8');
      const rawSkills = JSON.parse(skillsData);
      
      cachedSkills = rawSkills.map((s, idx) => {
        const chars = s.chars ? s.chars.split('\n').map(c => c.replace(/\(.*\)/, '').trim()).filter(c => c) : [];
        chars.forEach(c => charSet.add(c));
        
        return {
          id: 20000000 + idx,
          name: s.name,
          desc: s.desc,
          type: 'skill',
          card_images: [{ image_url_small: 'https://images.ygoprodeck.com/images/cards/86988864.jpg' }],
          characters: chars
        };
      });
    } catch (err) {
      console.error("Failed to parse skills JSON:", err);
    }
  } else {
    console.warn("Skills database file not found.");
  }

  cachedCharacters = Array.from(charSet).sort();
  console.log(`Database loaded: ${cachedCards.length} cards, ${cachedSkills.length} skills, ${cachedCharacters.length} characters.`);
}

const isDev = process.argv.includes('--dev') || !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.setMenuBarVisibility(false);
  win.loadURL('http://localhost:5173');
}

app.whenReady().then(() => {
  loadDatabase();
  createWindow();

  ipcMain.handle('get-all-cards', () => cachedCards);
  ipcMain.handle('get-characters', () => cachedCharacters);
  ipcMain.handle('get-skills-for-character', (event, character) => {
    return cachedSkills.filter(s => s.characters.includes(character));
  });

  ipcMain.handle('get-config', () => config);

  ipcMain.handle('update-config', async (event, newConfig) => {
    config = { ...config, ...newConfig };
    try {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
      loadDatabase();
      return { success: true };
    } catch (e) {
      console.error("Failed to save config:", e);
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('select-local-file', async (event, title) => {
    const result = await dialog.showOpenDialog({
      title: title || 'Select JSON File',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
      properties: ['openFile']
    });
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    return result.filePaths[0];
  });

  ipcMain.handle('reload-database', () => {
    try {
      loadDatabase();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });

  ipcMain.handle('auto-build-deck', async (event, character, skill) => {
    try {
      const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('NO_API_KEY');
      }
      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `You are a Yu-Gi-Oh! Duel Links expert. Build a meta-relevant deck for Character: "${character}" and Skill: "${skill.name}". 
Description of Skill: "${skill.desc}"

Return ONLY a JSON array of exactly 20 card names (Main Deck) and 8 card names (Extra Deck if applicable, otherwise just more main deck cards). 
Do not include any text outside the JSON array.
Example: ["Card 1", "Card 2", ...]`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text;
      const jsonMatch = text.match(/\[.*\]/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return JSON.parse(text);
    } catch (error) {
      console.error('Error auto-building deck:', error);
      throw error;
    }
  });

  ipcMain.handle('analyze-deck', async (event, decklist) => {
    try {
      const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('NO_API_KEY');
      }
      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `You are a Yu-Gi-Oh! Duel Links expert. Analyze the following decklist and suggest exactly 3 meta-aware improvements. Keep your response concise, formatting the 3 improvements as bullet points.\n\nDecklist:\n${decklist.map(c => c.name).join(', ')}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text;
    } catch (error) {
      console.error('Error analyzing deck:', error);
      throw error;
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
