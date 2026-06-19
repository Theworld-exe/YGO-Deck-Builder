import React, { useState, useEffect } from 'react';
import { X, FolderOpen, Key, Database, HelpCircle } from 'lucide-react';

interface Settings {
  cardsPath: string;
  skillsPath: string;
  geminiApiKey: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose, onSave }) => {
  const [settings, setSettings] = useState<Settings>({
    cardsPath: '',
    skillsPath: '',
    geminiApiKey: ''
  });
  const [loading, setLoading] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    if (isOpen) {
      const load = async () => {
        setLoading(true);
        try {
          // @ts-expect-error window.electronAPI is defined in preload.cjs
          const config = await window.electronAPI.getConfig();
          if (active) {
            setSettings(config);
          }
        } catch (e) {
          console.error('Failed to load configuration:', e);
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };
      load();
    }
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleBrowseCards = async () => {
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const path = await window.electronAPI.selectLocalFile('Select cards.json');
      if (path) {
        setSettings(prev => ({ ...prev, cardsPath: path }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBrowseSkills = async () => {
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const path = await window.electronAPI.selectLocalFile('Select skills.json');
      if (path) {
        setSettings(prev => ({ ...prev, skillsPath: path }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('[ SAVING_CONFIG... ]');
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const res = await window.electronAPI.updateConfig(settings);
      if (res.success) {
        setStatusMessage('[ CONFIG_UPDATED_OK ]');
        setTimeout(() => {
          setStatusMessage('');
          onSave();
          onClose();
        }, 1000);
      } else {
        setStatusMessage(`[ ERR: ${res.error || 'Unknown'} ]`);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setStatusMessage(`[ ERR: ${errorMsg} ]`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="cyber-panel !bg-cyber-bg max-w-2xl w-full flex flex-col border-cyber-yellow shadow-[0_0_50px_rgba(252,238,10,0.15)] relative max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-cyber-yellow/20 bg-cyber-yellow/5 flex justify-between items-center">
          <h2 className="text-xl font-black text-cyber-yellow tracking-[0.2em] flex items-center gap-3 uppercase font-mono">
            <span className="w-2.5 h-2.5 bg-cyber-yellow animate-pulse"></span>
            SYS_CONFIG::PANEL
          </h2>
          <button 
            onClick={onClose}
            className="text-cyber-yellow hover:text-cyber-cyan transition-colors"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-cyber-yellow">
          {loading ? (
            <div className="text-cyber-yellow font-mono text-center py-10 uppercase tracking-widest animate-pulse">
              [ ACCESSING_USER_REGISTRY... ]
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              
              {/* Cards Path Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] text-cyber-cyan font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                  <Database size={12} /> Database Path::[ Cards ]
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={settings.cardsPath}
                    onChange={e => setSettings({ ...settings, cardsPath: e.target.value })}
                    className="cyber-input text-xs !py-3 flex-1 bg-cyber-dark text-cyber-cyan border-cyber-cyan/30"
                    placeholder="c:/path/to/cards.json"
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

              {/* Skills Path Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] text-cyber-cyan font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                  <Database size={12} /> Database Path::[ Skills ]
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={settings.skillsPath}
                    onChange={e => setSettings({ ...settings, skillsPath: e.target.value })}
                    className="cyber-input text-xs !py-3 flex-1 bg-cyber-dark text-cyber-cyan border-cyber-cyan/30"
                    placeholder="c:/path/to/skills.json"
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

              {/* API Key Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] text-cyber-pink font-bold tracking-[0.2em] font-mono flex items-center gap-2 uppercase">
                  <Key size={12} /> Google Gemini::[ API_KEY ]
                </label>
                <input
                  type="password"
                  value={settings.geminiApiKey}
                  onChange={e => setSettings({ ...settings, geminiApiKey: e.target.value })}
                  className="cyber-input text-xs !py-3 bg-cyber-dark text-cyber-pink border-cyber-pink/30 focus:border-cyber-pink focus:bg-cyber-pink/10"
                  placeholder="AIzaSy..."
                />
                <span className="text-[9px] text-cyber-pink/50 font-mono italic">
                  Used for deck analysis and suggestions. Key is stored locally on this machine.
                </span>
              </div>

              {/* Toggle Sourcing Guide */}
              <div className="pt-2 border-t border-cyber-border">
                <button
                  type="button"
                  onClick={() => setShowGuide(!showGuide)}
                  className="text-cyber-cyan hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-2"
                >
                  <HelpCircle size={14} />
                  {showGuide ? '[ HIDE_DATABASE_GUIDE ]' : '[ SHOW_DATABASE_GUIDE ]'}
                </button>
                
                {showGuide && (
                  <div className="mt-4 bg-cyber-cyan/5 border border-cyber-cyan/20 p-4 font-mono text-[11px] leading-relaxed text-cyber-cyan/80 space-y-3">
                    <div className="font-bold text-cyber-yellow border-b border-cyber-cyan/10 pb-1 uppercase tracking-widest">{">"} SOURCING_MANUAL</div>
                    <p>
                      <strong>1. Obtaining DB Files:</strong> This application parses cards and skills using schema-compliant JSON logs. If you do not have files:
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Copy <code className="text-white bg-black/40 px-1 font-bold">cards.json</code> and <code className="text-white bg-black/40 px-1 font-bold">skills.json</code> from the GitHub repository's release/source directory.</li>
                      <li>Or, generate them using structured Duel Links DB exports (YGOPRODeck schema mapping).</li>
                    </ul>
                    <p>
                      <strong>2. Gemini API Key:</strong> Get a free Gemini API key from <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-cyber-yellow underline hover:text-white">Google AI Studio</a>. Paste the key in the field above to enable the AI Deck Doctor and Auto-Builder.
                    </p>
                  </div>
                )}
              </div>

              {/* Status and Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-cyber-border">
                <div className="text-xs font-mono font-bold text-cyber-yellow uppercase">
                  {statusMessage}
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cyber-btn !bg-cyber-dark !text-cyber-border border border-cyber-border hover:!border-cyber-cyan hover:!text-cyber-cyan !px-4"
                  >
                    [ CANCEL ]
                  </button>
                  <button
                    type="submit"
                    className="cyber-btn !px-6"
                  >
                    [ SAVE_CHANGES ]
                  </button>
                </div>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
};
