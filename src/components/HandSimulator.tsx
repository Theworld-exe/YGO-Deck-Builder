import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dices, Play, RefreshCw, ChevronRight, Activity, Network } from 'lucide-react';
import type { CardData } from '../services/localdb';
import { ComboEngine } from '../engine/ComboEngine';
import type { ComboStep } from '../engine/ComboEngine';

interface Props {
  deck: CardData[];
}

export const HandSimulator: React.FC<Props> = ({ deck }) => {
  const [hand, setHand] = useState<CardData[]>([]);
  const [activeCombo, setActiveCombo] = useState<ComboStep[] | null>(null);
  const [selectedStarter, setSelectedStarter] = useState<string | null>(null);

  const drawHand = () => {
    if (deck.length < 4) return;
    const shuffled = [...deck].sort(() => 0.5 - Math.random());
    setHand(shuffled.slice(0, 4));
    setActiveCombo(null);
    setSelectedStarter(null);
  };

  const playItOut = () => {
    const starter = hand.find(card => ComboEngine.isStarter(card.desc));
    if (starter) {
      setSelectedStarter(starter.name);
      setActiveCombo(ComboEngine.generateCombo(starter.name, starter.desc));
    } else {
      alert("No 1-card starters detected in this hand. [TERMINAL_ERR::NO_START_NODE]");
    }
  };

  return (
    <div className="cyber-panel p-6 bg-cyber-bg/90 border-cyber-cyan/30 mt-8">
      <div className="flex justify-between items-center mb-6 border-b border-cyber-cyan/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyber-cyan/10 text-cyber-cyan">
            <Dices size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-white tracking-tighter uppercase">Hand_Sim_v2.0</h3>
            <div className="text-[10px] font-mono text-cyber-cyan/40">STATUS::SIMULATION_READY</div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={drawHand}
            className="cyber-btn !py-1 !px-3 text-xs flex items-center gap-2 border-cyber-cyan/30 text-cyber-cyan hover:bg-cyber-cyan hover:text-black transition-all"
          >
            <RefreshCw size={14} /> [ DRAW_4 ]
          </button>
          <button 
            onClick={playItOut}
            disabled={hand.length === 0}
            className="cyber-btn !py-1 !px-3 text-xs flex items-center gap-2 !bg-cyber-cyan !text-black border-none"
          >
            <Play size={14} /> [ PLAY_IT_OUT ]
          </button>
        </div>
      </div>

      {hand.length > 0 ? (
        <div className="grid grid-cols-4 gap-4 mb-8">
          {hand.map((card, i) => {
            const isStarter = ComboEngine.isStarter(card.desc);
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={`${card.id}-${i}`}
                className={`relative group border ${isStarter ? 'border-cyber-yellow shadow-[0_0_15px_rgba(252,238,10,0.2)]' : 'border-cyber-border'}`}
              >
                <img src={card.card_images?.[0]?.image_url_small} alt={card.name} className="w-full h-auto" />
                {isStarter && (
                  <div className="absolute -top-2 -left-2 bg-cyber-yellow text-black text-[8px] font-black px-1 py-0.5 z-10">
                    STARTER_NODE
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="h-32 flex items-center justify-center border border-dashed border-cyber-cyan/20 text-cyber-cyan/30 font-mono text-xs">
          [ NO_DATA_STREAM :: INITIATE_DRAW_SEQUENCE ]
        </div>
      )}

      {activeCombo && (
        <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 mb-4 text-cyber-yellow">
            <Network size={16} />
            <span className="text-[10px] font-mono uppercase tracking-widest">Logic_Flow :: {selectedStarter}</span>
          </div>
          
          <div className="relative p-6 bg-black/40 border border-cyber-cyan/10 overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
               <Activity size={40} className="text-cyber-cyan/5 animate-pulse" />
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 justify-between relative z-10">
              {activeCombo.map((step, idx) => (
                <React.Fragment key={step.id}>
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.2 }}
                    className={`flex flex-col items-center p-3 border ${
                      step.type === 'summon' ? 'border-cyber-yellow bg-cyber-yellow/5' :
                      step.type === 'search' ? 'border-cyber-cyan bg-cyber-cyan/5' :
                      'border-cyber-pink bg-cyber-pink/5'
                    } min-w-[120px] text-center relative`}
                  >
                    <div className="text-[8px] font-mono opacity-40 mb-1">NODE_{idx + 1}</div>
                    <div className="text-[10px] font-bold text-white uppercase leading-tight">{step.action}</div>
                  </motion.div>
                  
                  {idx < activeCombo.length - 1 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: idx * 0.2 + 0.1 }}
                    >
                      <ChevronRight className="text-cyber-cyan/30" size={20} />
                    </motion.div>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Background SVG for "Network" vibe */}
            <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" className="text-cyber-cyan" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
