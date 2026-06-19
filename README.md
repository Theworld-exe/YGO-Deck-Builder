# YGO Duel Engine // Deck Builder 🎴✨

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&style=flat-square)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&style=flat-square)](https://react.dev/)
[![Electron](https://img.shields.io/badge/Electron-42.x-47848F?logo=electron&style=flat-square)](https://www.electronjs.org/)
[![License](https://img.shields.io/badge/License-MIT-green.style?style=flat-square)](LICENSE)

A premium, cyberpunk-themed **Yu-Gi-Oh! Duel Links Deck Builder** built using React, TypeScript, TailwindCSS v4, and Electron. It features advanced hypergeometric consistency checks, synergy recommendations, banlist compliance checks, first-turn hand simulations, and an **AI Deck Doctor** powered by **Google Gemini 2.5**.

---

## ⚡ Features

- **Cyberpunk Tactical UI:** Harmonious neon theme, custom animations, custom scrollbars, and high-fidelity overlays.
- **Hypergeometric Draw Engine:** Automatically calculates your opening hand starter probability using hypergeometric distributions.
- **Hand Simulator & Combo flow:** Test draw opening hands (4 cards) and let the engine analyze if you have standard 1-card starters, generating interactive step-by-step combo boards.
- **Smart Synergy Detection:** Scan archetypes in your workspace and suggest cards from the pool that share synergies.
- **Banlist & Skill Validator:** Verifies Duel Links limits (Limited 1, 2, and 3 thresholds) and highlights rules corresponding to selected character skills.
- **AI Deck Doctor & Auto-Build:** Automatically populate decks matching character skills or query Gemini for 3 key tactical upgrades on your current decklist.

---

## 🛠️ Setup & Installation

Follow these steps to run the application locally:

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **NPM** (packaged with Node)

### 2. Clone and Install
```bash
# Clone the repository
git clone https://github.com/your-username/ygo-deck-builder.git
cd ygo-deck-builder

# Install dependencies
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

---

## 📂 Database & API Key Sourcing

When launched for the first time, the application displays an **Initialization Wizard** prompting you to connect the card datasets and configure your API key.

### A. cards.json & skills.json
The Duel Engine requires card dictionary entries and character skill records.
1. **GitHub Releases:** Download the database bundle JSONs from the releases section of this repository.
2. **Relative Paths Check:** Alternatively, place your copies of `cards.json` and `skills.json` inside an `aggregate/` folder in the project root. The app will attempt to locate them automatically.
3. **Browse Manual:** Use the native file picker in the setup wizard to locate the files on your desktop.

### B. Gemini API Key
To authorize the AI Auto-Builder and Deck Doctor:
1. Navigate to [Google AI Studio Console](https://aistudio.google.com/).
2. Create a free API key.
3. Paste it inside the API Key input block on startup, or set the environment variable:
   ```bash
   GEMINI_API_KEY=your_key_here
   ```

---

## 📦 Packaging

To package the application into standalone executables:

```bash
# Package for Windows (.exe)
npm run package:win

# Package for macOS (.dmg)
npm run package:mac

# Package for Linux (.AppImage)
npm run package:linux
```
Bundles will be saved inside the `dist-electron/` folder.

---

## 🤝 Contributing

Contributions are welcome! Please fork this repository, make your modifications in a separate branch, and submit a pull request. Ensure that you run `npm run lint` and `npm run build` to verify code format before submission.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
