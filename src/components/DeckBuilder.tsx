import { useState, useMemo } from 'react';
import type { CardData } from '../services/localdb';
import { fetchAutoBuildDeck } from '../services/localdb';
import { BanlistValidator } from '../engine/banlist';
import { ConsistencyEngine } from '../engine/ConsistencyEngine';
import { SynergyEngine } from '../engine/SynergyEngine';
import { motion } from 'framer-motion';
import { ShieldAlert, Zap, Cpu, Search, Trash2, Save, AlertTriangle, X } from 'lucide-react';
import { db } from '../db/database';
import { CharacterSelector } from './CharacterSelector';
import { SkillValidator } from '../engine/SkillValidator';
import { HandSimulator } from './HandSimulator';

interface Props {
  allCards: CardData[];
}

export default function DeckBuilder({ allCards }: Props) {
  const [deck, setDeck] = useState<CardData[]>([]);
  const [search, setSearch] = useState('');
  const [aiFeedback, setAiFeedback] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAutoBuilding, setIsAutoBuilding] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<CardData | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<string>('');
  const [inspectCard, setInspectCard] = useState<CardData | null>(null);

  const banlistResult = useMemo(() => BanlistValidator.validate(deck), [deck]);
  const consistencyScore = useMemo(() => ConsistencyEngine.calculateConsistencyScore(deck), [deck]);
  const synergySuggestions = useMemo(() => SynergyEngine.getSynergySuggestions(deck, allCards), [deck, allCards]);
  
  const skillValidation = useMemo(() => {
    return SkillValidator.validate(deck, selectedSkill?.desc || '');
  }, [deck, selectedSkill]);

  const pinnedCardNames = useMemo(() => {
    return SkillValidator.getPinnedCards(selectedSkill?.desc || '');
  }, [selectedSkill]);

  const filteredCards = useMemo(() => {
    const s = search.toLowerCase();
    
    // Sort logic: Pinned cards first, then search matches
    let cards = allCards;
    
    if (s) {
      cards = allCards.filter(c => c.name.toLowerCase().includes(s) || c.desc.toLowerCase().includes(s));
    }
    
    // Extract pinned cards from the pool
    const pinned: CardData[] = [];
    const unpinned: CardData[] = [];
    
    if (pinnedCardNames.length > 0) {
      cards.forEach(c => {
        const isMatch = pinnedCardNames.some(name => c.name.toLowerCase().includes(name));
        if (isMatch) pinned.push(c);
        else unpinned.push(c);
      });
      cards = [...pinned, ...unpinned];
    }
    
    return cards.slice(0, 200);
  }, [allCards, search, pinnedCardNames]);

  const addToDeck = (card: CardData) => {
    if (deck.length >= 30) return;
    setDeck([...deck, card]);
  };

  const removeFromDeck = (index: number) => {
    const newDeck = [...deck];
    newDeck.splice(index, 1);
    setDeck(newDeck);
  };

  const clearDeck = () => setDeck([]);

  const handleRightClick = (e: React.MouseEvent, card: CardData) => {
    e.preventDefault();
    setInspectCard(card);
  };

  const saveDeck = async () => {
    if (deck.length === 0) return;
    try {
      await db.decks.add({
        name: `Deck ${new Date().toLocaleTimeString()}`,
        cards: deck
      });
      alert('Deck saved locally!');
    } catch (e) {
      console.error(e);
      alert('Failed to save deck');
    }
  };

  const analyzeDeck = async () => {
    if (deck.length < 20) {
        setAiFeedback("Add at least 20 cards for AI Analysis.");
        return;
    }
    setIsAnalyzing(true);
    setAiFeedback('');
    try {
      // @ts-expect-error window.electronAPI is defined in preload.cjs
      const result = await window.electronAPI.analyzeDeck(deck);
      setAiFeedback(result);
    } catch (err: unknown) {
      console.error(err);
      const errStr = err instanceof Error ? err.message : String(err);
      if (errStr.includes('NO_API_KEY')) {
        setAiFeedback("ERROR: Gemini API Key is missing. Click on [ SETTINGS ] in the top-right header to configure your Gemini API Key.");
      } else {
        setAiFeedback("Analysis failed. Please check your Gemini API key in Settings or your internet connection.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const autoBuild = async () => {
    if (!selectedCharacter || !selectedSkill) {
      setAiFeedback("Select Character and Skill first.");
      return;
    }
    setIsAutoBuilding(true);
    setAiFeedback('');
    try {
      const cardNames = await fetchAutoBuildDeck(selectedCharacter, selectedSkill);
      const newDeck: CardData[] = [];
      
      cardNames.forEach(name => {
        // Fuzzy match: check if name is contained or equals
        const match = allCards.find(c => 
          c.name.toLowerCase() === name.toLowerCase() || 
          c.name.toLowerCase().includes(name.toLowerCase())
        );
        if (match) newDeck.push(match);
      });

      if (newDeck.length > 0) {
        setDeck(newDeck);
        setAiFeedback(`Auto-build complete. Synced ${newDeck.length} cards.`);
      } else {
        setAiFeedback("Auto-build failed to match any cards from database.");
      }
    } catch (err: unknown) {
       console.error(err);
       const errStr = err instanceof Error ? err.message : String(err);
       if (errStr.includes('NO_API_KEY')) {
         setAiFeedback("ERROR: Gemini API Key is missing. Click on [ SETTINGS ] in the top-right header to configure your Gemini API Key.");
       } else {
         setAiFeedback("Auto-build failed. Check connection or your Gemini API Key in Settings.");
       }
    } finally {
      setIsAutoBuilding(false);
    }
  };

  return (
    <div className="flex flex-col h-full font-sans select-none">
      {/* Top Bar: Character Selector */}
      <CharacterSelector onSkillSelect={setSelectedSkill} onCharacterSelect={setSelectedCharacter} />

      <div className="flex flex-1 gap-8 min-h-0">
        {/* Left Sidebar - Card Pool */}
        <div className="w-[30%] flex flex-col cyber-panel bg-cyber-panel/60 overflow-hidden border-cyber-cyan/30">
          <div className="p-4 border-b border-cyber-cyan/20 bg-cyber-cyan/5">
            <div className="relative group">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-cyber-cyan/50 group-focus-within:text-cyber-cyan transition-colors" />
              <input 
                type="text" 
                placeholder="[ SEARCH_DB::FILTER ]" 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="cyber-input pl-10 !bg-cyber-bg/50 !border-cyber-cyan/20 text-cyber-cyan placeholder:text-cyber-cyan/30"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-3 gap-4 overscroll-contain scrollbar-stable">
            {filteredCards.map(card => {
              const isPinned = pinnedCardNames.some(name => card.name.toLowerCase().includes(name));
              return (
                <motion.div 
                  key={card.id} 
                  whileHover={{ scale: 1.08, rotate: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addToDeck(card)}
                  onContextMenu={(e) => handleRightClick(e, card)}
                  className={`cursor-pointer relative group p-1 transition-all ${isPinned ? 'border-2 border-cyber-yellow shadow-[0_0_15px_rgba(252,238,10,0.3)] bg-cyber-yellow/10' : 'border border-cyber-border hover:border-cyber-cyan'}`}
                >
                  <img src={card.card_images[0]?.image_url_small} alt={card.name} className="w-full h-auto shadow-xl" />
                  <div className="absolute inset-0 bg-cyber-cyan/0 group-hover:bg-cyber-cyan/10 transition-colors"></div>
                  {isPinned && <div className="absolute -top-3 -right-3 cyber-badge !bg-cyber-yellow !text-black shadow-lg">SYNERGY_LINK</div>}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Middle - Workspace */}
        <div className="w-[40%] flex flex-col cyber-panel bg-cyber-panel/40 overflow-hidden relative border-cyber-yellow/30">
          <div className="p-4 border-b border-cyber-yellow/20 bg-cyber-yellow/5 flex justify-between items-center">
            <h2 className="text-cyber-yellow font-black flex items-center gap-3 text-sm tracking-[0.2em] uppercase font-mono">
              <div className="w-3 h-3 bg-cyber-yellow animate-pulse"></div>
              DECK_WORKSPACE <span className="text-cyber-yellow/50">[{deck.length}/30]</span>
            </h2>
            <div className="flex gap-2">
              <button onClick={saveDeck} className="text-cyber-cyan hover:text-white hover:bg-cyber-cyan/20 p-2 border border-cyber-cyan/30 transition-all" title="Save Deck">
                <Save className="w-4 h-4" />
              </button>
              <button onClick={clearDeck} className="text-cyber-pink hover:text-white hover:bg-cyber-pink/20 p-2 border border-cyber-pink/30 transition-all" title="Wipe Deck">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-4 gap-4 content-start bg-black/40 overscroll-contain scrollbar-stable">
            {deck.map((card, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                key={`${card.id}-${i}`}
                onClick={() => removeFromDeck(i)}
                onContextMenu={(e) => handleRightClick(e, card)}
                className="cursor-pointer group relative border border-cyber-border hover:border-cyber-pink transition-all"
                title={card.name}
              >
                <img src={card.card_images[0]?.image_url_small} alt={card.name} className="w-full h-auto transition-all group-hover:brightness-50" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-cyber-pink/20">
                  <Trash2 className="text-white w-8 h-8 drop-shadow-[0_0_10px_rgba(255,0,0,1)]" />
                </div>
              </motion.div>
            ))}
            {deck.length === 0 && (
              <div className="col-span-4 flex flex-col items-center justify-center h-64 text-cyber-cyan/20">
                <div className="w-16 h-16 border-2 border-cyber-cyan/10 flex items-center justify-center mb-4 relative" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}>
                  <Search className="w-8 h-8" />
                  <div className="absolute -top-1 -left-1 w-2 h-2 bg-cyber-cyan/20"></div>
                  <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-cyber-cyan/20"></div>
                </div>
                <div className="text-xs uppercase tracking-[0.4em] font-black font-mono">READY_FOR_INPUT</div>
                <div className="text-[10px] mt-2 tracking-widest opacity-50">INITIATE DECK SEQUENCE</div>
              </div>
            )}
          </div>
          
          {/* Industrial Bottom Accent */}
          <div className="h-1 bg-[repeating-linear-gradient(45deg,#fcee0a,#fcee0a_10px,#050505_10px,#050505_20px)] opacity-30"></div>
          
          <HandSimulator deck={deck} />
        </div>

        <div className="w-[30%] flex flex-col gap-8">
          {/* Status Panel */}
          <div className="cyber-panel p-6 bg-cyber-panel/80 border-cyber-pink/30">
            <h3 className="text-cyber-pink font-black mb-6 text-xs tracking-[0.3em] uppercase flex items-center gap-3 font-mono">
              <div className="w-2 h-2 bg-cyber-pink"></div> // DIAGNOSTIC_OUTPUT
            </h3>
            
            {selectedSkill && (
              <div 
                className="mb-6 bg-cyber-pink/5 border-l-4 border-cyber-pink p-4 cursor-help hover:bg-cyber-pink/10 transition-colors"
                onContextMenu={(e) => handleRightClick(e, selectedSkill)}
              >
                <span className="text-cyber-pink/50 text-[10px] uppercase font-black tracking-[0.2em] block mb-2 font-mono">LINK_PROTO_SKILL</span>
                <span className="text-white text-lg font-bold block mb-4 tracking-wider">{selectedSkill.name.toUpperCase()}</span>
                {skillValidation.isValid ? (
                  <span className="text-cyber-cyan text-xs font-black flex items-center gap-3 bg-cyber-cyan/10 w-fit px-3 py-2 cyber-badge">
                    <Zap className="w-4 h-4" /> [ STATUS::STABLE ]
                  </span>
                ) : (
                  <span className="text-cyber-pink text-xs font-black flex items-center gap-3 bg-cyber-pink/10 w-fit px-3 py-2 cyber-badge">
                    <AlertTriangle className="w-4 h-4" /> [ STATUS::ERR_CONDITION ]
                  </span>
                )}
                <div className="mt-3 text-[10px] text-cyber-pink/80 font-mono italic">{skillValidation.message}</div>
              </div>
            )}

            <div className="flex justify-between items-center mb-6 border-b border-cyber-border pb-4">
              <span className="text-cyber-cyan/60 text-[11px] font-bold tracking-[0.2em] font-mono">THROUGHPUT_SCORE</span>
              <span className={`font-mono font-black text-2xl ${consistencyScore > 75 ? 'text-cyber-cyan' : consistencyScore > 50 ? 'text-cyber-yellow' : 'text-cyber-pink'} drop-shadow-[0_0_10px_currentColor]`}>
                {consistencyScore}%
              </span>
            </div>

            <div className="">
              <span className="text-cyber-cyan/60 text-[11px] font-bold tracking-[0.2em] font-mono block mb-3">BANLIST_INTEGRITY</span>
              {banlistResult.isValid ? (
                <span className="text-cyber-cyan text-xs font-black flex items-center gap-3 border border-cyber-cyan/30 px-3 py-2 bg-cyber-cyan/5">
                  <ShieldAlert className="w-4 h-4" /> [ ENGINE_VERIFIED ]
                </span>
              ) : (
                <div className="text-cyber-pink text-xs bg-cyber-pink/5 p-4 border border-cyber-pink/30 leading-relaxed font-mono">
                  {banlistResult.errors.map((e, i) => <div key={i} className="mb-2 last:mb-0 opacity-90">{">"} ERR::{e.toUpperCase()}</div>)}
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col gap-4">
               <button 
                onClick={autoBuild}
                disabled={isAutoBuilding || !selectedCharacter || !selectedSkill}
                className={`cyber-btn w-full !bg-cyber-cyan !text-black flex items-center justify-center gap-3 py-3 ${isAutoBuilding ? 'animate-pulse opacity-70' : ''}`}
              >
                <Cpu className={`w-5 h-5 ${isAutoBuilding ? 'animate-spin' : ''}`} />
                {isAutoBuilding ? '[ SYS_GENERATING... ]' : '[ AUTO_BUILD_DECK ]'}
              </button>

              <button 
                onClick={analyzeDeck}
                disabled={isAnalyzing || deck.length < 20}
                className={`cyber-btn w-full !bg-cyber-bg !text-cyber-cyan border border-cyber-cyan/50 flex items-center justify-center gap-3 py-3 ${isAnalyzing ? 'animate-pulse opacity-70' : ''}`}
              >
                <Zap className={`w-5 h-5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                {isAnalyzing ? '[ SYS_ANALYZING... ]' : '[ AI_DECK_DOCTOR ]'}
              </button>
            </div>

            {aiFeedback && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-cyber-bg border border-cyber-cyan/30 text-[11px] font-mono leading-relaxed overflow-y-auto max-h-48 scrollbar-thin scrollbar-thumb-cyber-cyan"
              >
                <div className="text-cyber-cyan/40 mb-2 border-b border-cyber-cyan/10 pb-1 uppercase tracking-widest">{">"} AI_TERMINAL_OUT</div>
                <div className="text-cyber-cyan whitespace-pre-wrap">{aiFeedback}</div>
              </motion.div>
            )}
          </div>

          {/* Synergy Panel */}
          <div className="cyber-panel p-6 flex-1 flex flex-col min-h-0 border-cyber-cyan/30">
            <h3 className="text-cyber-cyan font-black mb-6 text-xs tracking-[0.3em] uppercase flex items-center gap-3 font-mono">
              <div className="w-2 h-2 bg-cyber-cyan animate-pulse"></div> // SYNERGY_FLOW_DETECT
            </h3>
            <div className="overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-cyber-cyan scrollbar-track-transparent">
              {synergySuggestions.length > 0 ? (
                <div className="grid grid-cols-4 gap-3">
                  {synergySuggestions.map(card => (
                    <motion.div
                      key={card.id}
                      whileHover={{ scale: 1.1, zIndex: 10 }}
                      className="relative group"
                    >
                      <img 
                        src={card.card_images[0]?.image_url_small} 
                        alt={card.name} 
                        onClick={() => addToDeck(card)}
                        onContextMenu={(e) => handleRightClick(e, card)}
                        className="w-full h-auto cursor-pointer border border-cyber-border hover:border-cyber-cyan shadow-lg" 
                        title={card.name}
                      />
                      <div className="absolute inset-0 bg-cyber-cyan/0 group-hover:bg-cyber-cyan/20 transition-all"></div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-cyber-cyan/20 text-[10px] uppercase tracking-[0.4em] font-black font-mono text-center mt-12 py-8 border-2 border-dashed border-cyber-cyan/10">
                  AWAITING_SYNERGY_DATA
                </div>
              )}
            </div>
          </div>

          {/* AI Doctor Panel */}
          <div className="cyber-panel p-6 shrink-0 bg-cyber-pink/5 border-cyber-pink/50">
            <button 
              onClick={analyzeDeck}
              disabled={isAnalyzing}
              className="w-full cyber-btn !bg-cyber-pink !text-white !shadow-[0_0_20px_rgba(255,0,60,0.4)] flex items-center justify-center gap-3 disabled:opacity-50 group overflow-hidden"
            >
              {isAnalyzing ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin"></div>
              ) : (
                <Cpu className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" /> 
              )}
              <span className="font-black font-mono tracking-[0.2em]">{isAnalyzing ? 'SYNTHESIZING...' : 'ACTIVATE AI_DOCTOR'}</span>
            </button>
            
            {aiFeedback && (
              <div className="mt-6 text-[13px] text-cyber-pink font-mono leading-relaxed max-h-40 overflow-y-auto bg-black/60 p-4 border border-cyber-pink/20 scrollbar-thin scrollbar-thumb-cyber-pink">
                <div className="text-[10px] text-cyber-pink/50 mb-2 font-black tracking-widest uppercase">{">>"} DECK_ANALYSIS_REPORT</div>
                {aiFeedback}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Inspect Modal */}
      {inspectCard && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setInspectCard(null)}
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="cyber-panel !bg-cyber-bg max-w-4xl w-full flex flex-col md:flex-row overflow-hidden border-cyber-cyan shadow-[0_0_50px_rgba(0,240,255,0.2)]"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-full md:w-1/3 bg-black/40 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-cyber-cyan/20">
              <img 
                src={inspectCard.card_images[0]?.image_url_small} 
                alt={inspectCard.name} 
                className="w-full max-w-[250px] h-auto shadow-[0_0_30px_rgba(0,0,0,0.8)] border border-cyber-cyan/10"
              />
            </div>
            <div className="flex-1 p-8 flex flex-col min-h-0">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-black text-cyber-yellow tracking-tighter uppercase mb-1">{inspectCard.name}</h2>
                  <div className="flex gap-3">
                    <span className="cyber-badge !bg-cyber-cyan !text-black">{inspectCard.type.toUpperCase()}</span>
                    {inspectCard.archetype && <span className="cyber-badge !bg-cyber-pink !text-white">{inspectCard.archetype.toUpperCase()}</span>}
                  </div>
                </div>
                <button 
                  onClick={() => setInspectCard(null)}
                  className="text-cyber-pink hover:text-white transition-colors"
                  title="Close"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-cyber-cyan scrollbar-track-transparent">
                <div className="text-cyber-cyan/40 text-[10px] font-mono mb-2 tracking-[0.3em] uppercase">[{inspectCard.type === 'skill' ? 'SKILL_PARAM_DATA' : 'CARD_EFFECT_TRANSCRIPT'}]</div>
                <p className="text-white text-sm leading-relaxed font-mono whitespace-pre-wrap bg-cyber-cyan/5 p-4 border border-cyber-cyan/10">
                  {inspectCard.desc}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-cyber-cyan/10 flex justify-between items-center text-[10px] font-mono text-cyber-cyan/40">
                <div>ID::#{inspectCard.id}</div>
                <div className="flex gap-4">
                  <span>STATUS::ACTIVE</span>
                  <span>ENCRYPT::LOCAL_DB</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
