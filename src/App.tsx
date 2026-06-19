import { useState, useEffect } from 'react';
import { fetchAllCards } from './services/localdb';
import type { CardData } from './services/localdb';
import DeckBuilder from './components/DeckBuilder';
import { SetupScreen } from './components/SetupScreen';
import { SettingsModal } from './components/SettingsModal';
import { Settings } from 'lucide-react';

function App() {
  const [allCards, setAllCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSetupRequired, setIsSetupRequired] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const triggerReload = () => setReloadTrigger(prev => prev + 1);

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      try {
        // @ts-expect-error window.electronAPI is defined in preload.cjs
        const config = await window.electronAPI.getConfig();
        if (!active) return;

        if (!config || !config.cardsPath || !config.skillsPath || !config.geminiApiKey) {
          setIsSetupRequired(true);
          setLoading(false);
          return;
        }

        const cards = await fetchAllCards();
        if (!active) return;

        if (cards && cards.length > 0) {
          setAllCards(cards);
          setIsSetupRequired(false);
        } else {
          setIsSetupRequired(true);
        }
      } catch (e) {
        console.error('Failed to load card database:', e);
        if (active) setIsSetupRequired(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();

    return () => {
      active = false;
    };
  }, [reloadTrigger]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-cyber-bg text-cyber-yellow">
        <div className="text-xl font-bold tracking-[0.3em] uppercase animate-pulse flex items-center gap-4">
          <div className="w-8 h-8 border-4 border-cyber-yellow border-t-transparent rounded-none animate-spin" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}></div>
          [ SYS_INIT::DUEL_ENGINE ]
        </div>
      </div>
    );
  }

  if (isSetupRequired) {
    return <SetupScreen onSetupComplete={triggerReload} />;
  }

  return (
    <div className="h-screen bg-transparent text-cyber-cyan selection:bg-cyber-pink/30 overflow-hidden font-sans flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between z-10 border-b-2 border-cyber-border bg-cyber-panel relative">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-cyber-yellow flex items-center justify-center border-l-4 border-cyber-pink" style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)' }}>
            <span className="text-black font-black text-xl leading-none select-none font-mono">V2</span>
          </div>
          <h1 className="text-2xl font-black tracking-[0.2em] text-cyber-yellow select-none uppercase">
            Duel // Engine
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full bg-cyber-pink opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 bg-cyber-pink"></span>
            </span>
            <div className="text-sm text-cyber-cyan font-mono font-bold tracking-widest hidden sm:block">
              SYS.DB_ONLINE [ {allCards.length.toLocaleString()} REC ]
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="text-cyber-cyan hover:text-white hover:bg-cyber-cyan/20 p-2 border border-cyber-cyan/30 transition-all font-mono flex items-center gap-2 text-xs"
            title="System Settings"
          >
            <Settings className="w-4 h-4" /> [ SETTINGS ]
          </button>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-yellow via-cyber-pink to-cyber-cyan"></div>
      </header>
      <main className="p-6 flex-1 h-[calc(100vh-76px)] flex flex-col overflow-hidden">
        <DeckBuilder allCards={allCards} />
      </main>

      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        onSave={triggerReload} 
      />
    </div>
  );
}

export default App;
