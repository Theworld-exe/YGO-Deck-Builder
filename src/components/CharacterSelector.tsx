import React, { useEffect, useState } from 'react';
import { fetchCharacters, fetchSkillsForCharacter } from '../services/localdb';
import type { CardData } from '../services/localdb';
import { User, Zap } from 'lucide-react';

interface Props {
  onSkillSelect: (skill: CardData | null) => void;
  onCharacterSelect: (character: string) => void;
}

export const CharacterSelector: React.FC<Props> = ({ onSkillSelect, onCharacterSelect }) => {
  const [characters, setCharacters] = useState<string[]>([]);
  const [selectedChar, setSelectedChar] = useState<string>('');
  const [skills, setSkills] = useState<CardData[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState<number | ''>('');

  useEffect(() => {
    fetchCharacters().then(setCharacters);
  }, []);

  useEffect(() => {
    if (selectedChar) {
      fetchSkillsForCharacter(selectedChar).then(setSkills);
      onCharacterSelect(selectedChar);
    }
  }, [selectedChar, onCharacterSelect]);

  const handleCharChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedChar(val);
    onCharacterSelect(val);
    setSkills([]);
    setSelectedSkillId('');
    onSkillSelect(null);
  };

  const handleSkillChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedSkillId(id === '' ? '' : parseInt(id));
    if (id === '') {
      onSkillSelect(null);
    } else {
      const skill = skills.find(s => s.id === parseInt(id));
      onSkillSelect(skill || null);
    }
  };

  return (
    <div className="cyber-panel p-4 mb-4 flex flex-col md:flex-row gap-8 items-center bg-cyber-panel/80">
      <div className="flex items-center gap-4 w-full md:w-auto group">
        <div className="p-3 bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/30 group-hover:bg-cyber-cyan group-hover:text-black transition-all">
          <User size={20} />
        </div>
        <div className="flex flex-col flex-1">
          <span className="text-[11px] font-bold text-cyber-cyan/60 uppercase tracking-[0.2em] mb-1 font-mono">// DUELIST_SELECT</span>
          <select 
            title="Select Duelist"
            className="cyber-input !bg-transparent !border-none !p-0 font-bold text-lg text-cyber-yellow cursor-pointer focus:ring-0"
            value={selectedChar}
            onChange={handleCharChange}
          >
            <option value="" className="bg-cyber-bg text-cyber-cyan">-- NO_ID_DETECTED --</option>
            {characters.map(c => (
              <option key={c} value={c} className="bg-cyber-bg text-cyber-cyan">{c.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {skills.length > 0 && (
        <>
          <div className="hidden md:block w-[2px] h-10 bg-cyber-border"></div>
          <div className="flex items-center gap-4 w-full md:w-auto animate-in fade-in slide-in-from-left-6 group">
            <div className="p-3 bg-cyber-pink/10 text-cyber-pink border border-cyber-pink/30 group-hover:bg-cyber-pink group-hover:text-white transition-all shadow-[0_0_10px_rgba(255,0,60,0.2)]">
              <Zap size={20} />
            </div>
            <div className="flex flex-col flex-1">
              <span className="text-[11px] font-bold text-cyber-pink/60 uppercase tracking-[0.2em] mb-1 font-mono">// SKILL_ID_LINK</span>
              <select 
                title="Active Skill"
                className="cyber-input !bg-transparent !border-none !p-0 font-bold text-lg text-cyber-pink cursor-pointer focus:ring-0"
                value={selectedSkillId}
                onChange={handleSkillChange}
              >
                <option value="" className="bg-cyber-bg text-cyber-pink">-- NO_LINK_ACTIVE --</option>
                {skills.map(s => (
                  <option key={s.id} value={s.id} className="bg-cyber-bg text-cyber-pink">{s.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
