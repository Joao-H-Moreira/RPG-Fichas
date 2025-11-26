import React from 'react';
import { AttributeName } from '../types';

interface AttributeBoxProps {
    label: AttributeName;
    value: number;
    modifier: number;
    saveProficiency: boolean;
    proficiencyBonus: number;
    onChange: (val: number) => void;
    onToggleSave: () => void;
}

const AttributeBox: React.FC<AttributeBoxProps> = ({ 
    label, 
    value, 
    modifier, 
    saveProficiency, 
    proficiencyBonus, 
    onChange,
    onToggleSave
}) => {
    
    const saveModifier = modifier + (saveProficiency ? proficiencyBonus : 0);
    const displaySign = (n: number) => n >= 0 ? `+${n}` : `${n}`;

    return (
        <div className="bg-dnd-slate border border-dnd-gold rounded-lg p-3 flex flex-col items-center shadow-lg relative group">
            <h3 className="text-dnd-gold font-bold uppercase tracking-wider text-xs mb-1">{label}</h3>
            
            {/* Main Score Input */}
            <input 
                type="number" 
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value) || 0)}
                className="w-12 text-center bg-transparent text-2xl font-bold text-white focus:outline-none focus:ring-1 focus:ring-dnd-gold rounded"
            />
            
            {/* Modifier Bubble */}
            <div className="mt-2 w-10 h-8 flex items-center justify-center bg-dnd-dark border border-white/20 rounded-xl shadow-inner">
                <span className="font-bold text-lg">{displaySign(modifier)}</span>
            </div>

            {/* Saving Throw Toggle - Only visible on hover or if checked to reduce clutter, 
                but for mobile we need it visible or accessible. Let's make it a small row at bottom. */}
            <div className="mt-2 w-full flex items-center justify-between text-[10px] text-gray-400 border-t border-white/10 pt-1">
                <span className="uppercase">Resist.</span>
                <div 
                    onClick={onToggleSave}
                    className="flex items-center space-x-1 cursor-pointer hover:text-white"
                >
                    <span>{displaySign(saveModifier)}</span>
                    <div className={`w-3 h-3 border border-gray-500 rounded-full ${saveProficiency ? 'bg-dnd-gold border-dnd-gold' : ''}`}></div>
                </div>
            </div>
        </div>
    );
};

export default AttributeBox;