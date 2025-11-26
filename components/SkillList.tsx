import React from 'react';
import { Skill, AttributeName, Attributes } from '../types';

interface SkillListProps {
    skills: Skill[];
    attributes: Attributes;
    proficiencyBonus: number;
    onToggleProficiency: (skillName: string) => void;
}

const SkillList: React.FC<SkillListProps> = ({ skills, attributes, proficiencyBonus, onToggleProficiency }) => {
    
    return (
        <div className="bg-dnd-slate border border-dnd-gold/30 rounded-lg p-4 h-full overflow-y-auto custom-scrollbar">
            <h3 className="text-dnd-gold font-bold uppercase mb-4 text-sm border-b border-dnd-gold/30 pb-2">Perícias</h3>
            <div className="space-y-2">
                {skills.map((skill) => {
                    const attr = attributes[skill.attribute];
                    const total = attr.modifier + (skill.proficient ? proficiencyBonus : 0);
                    
                    return (
                        <div key={skill.name} className="flex items-center text-sm group hover:bg-white/5 rounded px-1 py-1 transition-colors">
                            <button 
                                onClick={() => onToggleProficiency(skill.name)}
                                className={`w-3 h-3 rounded-full border border-gray-400 mr-2 flex-shrink-0 flex items-center justify-center transition-colors ${skill.proficient ? 'bg-dnd-gold border-dnd-gold' : 'hover:border-dnd-gold'}`}
                            >
                                {skill.proficient && <div className="w-1.5 h-1.5 bg-dnd-dark rounded-full" />}
                            </button>
                            <span className="w-6 text-right font-mono text-gray-300 font-bold mr-3">
                                {total >= 0 ? `+${total}` : total}
                            </span>
                            <span className="flex-1 text-gray-200 group-hover:text-white">{skill.name}</span>
                            <span className="text-[10px] text-gray-500 uppercase w-8 text-right">{skill.attribute.substring(0, 3)}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SkillList;