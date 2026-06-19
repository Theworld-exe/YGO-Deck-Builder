import React, { useState, useEffect } from 'react';
import { Database, Key, FolderOpen, AlertTriangle, HelpCircle } from 'lucide-react';

interface Props {
  onSetupComplete: () => void;
}

export const SetupScreen: React.FC<Props> = ({ onSetupComplete }) => {
  const [cardsPath, setCardsPath] = useState('');
  const [skillsPath, setSkillsPath] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [showGuide, setShowGuide] = useState(true);

  useEffect(() => {
    // Attempt to load existing settings to pre-fill
    const fetchExisting = async () => {
      try {
        // @ts-expect-error window.electronAPI is defined in preload.cjs
        const config = await window.electronAPI.getConfig();
        if (config) {
          setCardsPath(config.cardsPath || '');
          setSkillsPath(config.skillsPath || '');
          setGeminiApiKey(config.geminiApiKey || '');
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchExisting();
  }, []);

  const handleBrowseCards = async () => {
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const path = await window.electronAPI.selectLocalFile('Select cards.json');
      if (path) setCardsPath(path);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBrowseSkills = async () => {
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const path = await window.electronAPI.selectLocalFile('Select skills.json');
      if (path) setSkillsPath(path);
    } catch (e) {
      console.error(e);
    }
  };

  const handleInitialize = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cardsPath.trim()) {
      setStatusMessage('[ ERR::MISSING_CARDS_DATABASE_PATH ]');
      return;
    }
    if (!skillsPath.trim()) {
      setStatusMessage('[ ERR::MISSING_SKILLS_DATABASE_PATH ]');
      return;
    }
    if (!geminiApiKey.trim()) {
      setStatusMessage('[ ERR::MISSING_GEMINI_API_KEY ]');
      return;
    }

    setStatusMessage('[ INITIALIZING_CORE_ENGINES... ]');

    try {
      const configUpdate = {
        cardsPath: cardsPath.trim(),
        skillsPath: skillsPath.trim(),
        geminiApiKey: geminiApiKey.trim()
      };

      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const updateResult = await window.electronAPI.updateConfig(configUpdate);
      if (updateResult.success) {
        // Double check cards loaded
        // @ts-expect-error window.electronAPI is defined in preload.cjs
        const cards = await window.electronAPI.getAllCards();
        if (cards && cards.length > 0) {
          setStatusMessage('[ INITIALIZATION_SUCCESSFUL ]');
          setTimeout(() => {
            onSetupComplete();
          }, 800);
        } else {
          setStatusMessage('[ ERR::FAILED_TO_LOAD_DATABASE_RECORDS ]');
        }
      } else {
        setStatusMessage(`[ ERR::${updateResult.error || 'SAVE_FAILED'} ]`);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setStatusMessage(`[ ERR::${errorMsg} ]`);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-cyber-cyan flex flex-col items-center justify-center p-6 selection:bg-cyber-pink/30 font-sans relative overflow-hidden uppercase tracking-widest">
      
      {/* Background cyberpunk lines & grid grid-size */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(0, 240, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.05) 1px, transparent 1px)',
        backgroundSize: '30px 30px'
      }}></div>

      <div className="w-full max-w-3xl z-10 flex flex-col gap-6">
        
        {/* Logo / Header */}
        <div className="flex flex-col items-center text-center gap-2 mb-4">
          <div className="w-16 h-16 bg-cyber-yellow flex items-center justify-center border-l-4 border-cyber-pink text-black font-black text-3xl font-mono relative shadow-[0_0_20px_rgba(252,238,10,0.2)]" style={{ clipPath: 'polygon(0 0, calc(100% - 15px) 0, 100% 15px, 100% 100%, 0 100%)' }}>
            V2
          </div>
          <h1 className="text-3xl font-black tracking-[0.3em] text-cyber-yellow uppercase">
            DUEL // ENGINE_INIT
          </h1>
          <p className="text-[10px] font-mono tracking-widest text-cyber-cyan/50 mt-1">
            System initialization protocol required before workspace load
          </p>
        </div>

        {/* Setup Console */}
        <div className="cyber-panel p-8 bg-cyber-panel/85 border-cyber-yellow/40 shadow-[0_0_40px_rgba(252,238,10,0.15)] relative">
          
          <div className="flex items-center gap-3 text-cyber-yellow border-b border-cyber-yellow/20 pb-4 mb-6">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
            <h2 className="text-sm font-black font-mono tracking-[0.2em] uppercase">
              [ CONFIGURATION_REQUIRED ]
            </h2>
          </div>

          <form onSubmit={handleInitialize} className="space-y-6">
            
            {/* Cards DB file selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-cyber-cyan font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                <Database size={12} /> cards.json Location
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={cardsPath}
                  onChange={e => setCardsPath(e.target.value)}
                  className="cyber-input text-xs !py-3 flex-1 bg-cyber-dark text-cyber-cyan border-cyber-cyan/30"
                  placeholder="Select absolute path to cards.json"
                />
                <button
                  type="button"
                  onClick={handleBrowseCards}
                  className="cyber-btn !bg-cyber-cyan/15 hover:!bg-cyber-cyan !text-cyber-cyan hover:!text-black border border-cyber-cyan/30 !px-4 !py-3 flex items-center gap-2"
                >
                  <FolderOpen size={16} /> <span className="font-mono text-xs uppercase font-bold">[ BROWSE ]</span>
                </button>
              </div>
            </div>

            {/* Skills DB file selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-cyber-cyan font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                <Database size={12} /> skills.json Location
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={skillsPath}
                  onChange={e => setSkillsPath(e.target.value)}
                  className="cyber-input text-xs !py-3 flex-1 bg-cyber-dark text-cyber-cyan border-cyber-cyan/30"
                  placeholder="Select absolute path to skills.json"
                />
                <button
                  type="button"
                  onClick={handleBrowseSkills}
                  className="cyber-btn !bg-cyber-cyan/15 hover:!bg-cyber-cyan !text-cyber-cyan hover:!text-black border border-cyber-cyan/30 !px-4 !py-3 flex items-center gap-2"
                >
                  <FolderOpen size={16} /> <span className="font-mono text-xs uppercase font-bold">[ BROWSE ]</span>
                </button>
              </div>
            </div>

            {/* Gemini API Key input */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-cyber-pink font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                <Key size={12} /> Gemini API Key
              </label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={e => setGeminiApiKey(e.target.value)}
                className="cyber-input text-xs !py-3 bg-cyber-dark text-cyber-pink border-cyber-pink/30 focus:border-cyber-pink focus:bg-cyber-pink/10"
                placeholder="Enter your Gemini API key (AIzaSy...)"
              />
              <span className="text-[9px] text-cyber-pink/50 font-mono italic">
                A valid Google Gemini API Key is required to authorize the deck analyzer and auto-build engine.
              </span>
            </div>

            {/* Setup Guidance Info Accordion */}
            <div className="pt-2 border-t border-cyber-border">
              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="text-cyber-cyan hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <HelpCircle size={14} />
                {showGuide ? '[ HIDE_SOURCING_GUIDE ]' : '[ SHOW_SOURCING_GUIDE ]'}
              </button>
              
              {showGuide && (
                <div className="mt-4 bg-cyber-cyan/5 border border-cyber-cyan/20 p-5 font-mono text-[11px] leading-relaxed text-cyber-cyan/80 space-y-4">
                  <div className="font-black text-cyber-yellow border-b border-cyber-cyan/10 pb-1 uppercase tracking-widest">{">"} DATABASE_SOURCING_GUIDE</div>
                  <div className="space-y-3">
                    <p>
                      This desktop app requires structured database logs (<code className="text-white bg-black/45 px-1 font-bold">cards.json</code> and <code className="text-white bg-black/45 px-1 font-bold">skills.json</code>) to serve card descriptions, images, character bindings, and banlist indicators.
                    </p>
                    <p>
                      <strong>How to obtain database files:</strong>
                    </p>
                    <ul className="list-decimal pl-5 space-y-2">
                      <li>
                        <strong>Github Release Bundle:</strong> You can download the pre-compiled database files from our repository release section or clone the repository to copy them directly from the directory structures.
                      </li>
                      <li>
                        <strong>Relative Paths Check:</strong> The system automatically searches for files in <code className="text-white bg-black/45 px-1">./aggregate/</code> or in the app's installation folder first. If they exist there, simply click Browse to bind their locations.
                      </li>
                    </ul>
                    <p className="border-t border-cyber-cyan/10 pt-3">
                      <strong>How to obtain Gemini API Key:</strong>
                    </p>
                    <p>
                      Generate a free Developer API Key from the <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-cyber-yellow underline hover:text-white font-bold">Google AI Studio Console</a> and paste it into the field above to initialize.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Save status & submission */}
            <div className="flex justify-between items-center pt-4 border-t border-cyber-border">
              <div className="text-xs font-mono font-bold text-cyber-yellow uppercase">
                {statusMessage}
              </div>
              <button
                type="submit"
                className="cyber-btn !bg-cyber-yellow hover:!bg-cyber-cyan !px-8 !py-3 text-sm"
              >
                [ INITIALIZE_DUEL_ENGINE ]
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
