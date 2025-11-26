import React, { useState, useEffect, useCallback } from 'react';
import { Character, AttributeName, Skill } from './types';
import { INITIAL_CHARACTER } from './constants';
import AttributeBox from './components/AttributeBox';
import SkillList from './components/SkillList';
import { generateBackstory, generatePortrait, optimizeStats } from './services/geminiService';
import { 
    Save, 
    RefreshCw, 
    Wand2, 
    Shield, 
    Heart, 
    Zap, 
    Scroll, 
    Backpack, 
    Image as ImageIcon 
} from 'lucide-react';

// Helper to calculate modifier
const calculateModifier = (score: number) => Math.floor((score - 10) / 2);

function App() {
    const [character, setCharacter] = useState<Character>(INITIAL_CHARACTER);
    const [activeTab, setActiveTab] = useState<'details' | 'inventory' | 'backstory'>('details');
    const [isGenerating, setIsGenerating] = useState<string | null>(null); // 'backstory', 'portrait', 'stats'
    const [error, setError] = useState<string | null>(null);

    // Update derived modifiers whenever attributes change
    useEffect(() => {
        setCharacter(prev => {
            const newAttributes = { ...prev.attributes };
            let hasChanges = false;

            (Object.keys(newAttributes) as AttributeName[]).forEach(key => {
                const attr = newAttributes[key];
                const newMod = calculateModifier(attr.value);
                if (newMod !== attr.modifier) {
                    newAttributes[key] = { ...attr, modifier: newMod };
                    hasChanges = true;
                }
            });

            if (!hasChanges) return prev;
            return { ...prev, attributes: newAttributes };
        });
    }, [character.attributes]); // Depend only on attributes object ref structure to avoid deep loop, manual check inside

    const handleAttributeChange = (attrName: AttributeName, newVal: number) => {
        setCharacter(prev => ({
            ...prev,
            attributes: {
                ...prev.attributes,
                [attrName]: {
                    ...prev.attributes[attrName],
                    value: newVal,
                    modifier: calculateModifier(newVal) // Immediate update
                }
            }
        }));
    };

    const toggleSaveProficiency = (attrName: AttributeName) => {
        setCharacter(prev => ({
            ...prev,
            attributes: {
                ...prev.attributes,
                [attrName]: {
                    ...prev.attributes[attrName],
                    saveProficiency: !prev.attributes[attrName].saveProficiency
                }
            }
        }));
    };

    const toggleSkillProficiency = (skillName: string) => {
        setCharacter(prev => ({
            ...prev,
            skills: prev.skills.map(s => 
                s.name === skillName ? { ...s, proficient: !s.proficient } : s
            )
        }));
    };

    const handleBasicInfoChange = (field: keyof Character, value: string | number) => {
        setCharacter(prev => ({ ...prev, [field]: value }));
    };

    // --- AI HANDLERS ---

    const handleGenerateBackstory = async () => {
        if (!process.env.API_KEY) {
            setError("API Key não encontrada.");
            return;
        }
        setIsGenerating('backstory');
        setError(null);
        try {
            const story = await generateBackstory(character);
            setCharacter(prev => ({ ...prev, backstory: story }));
            setActiveTab('backstory');
        } catch (e) {
            setError("Falha ao gerar história.");
        } finally {
            setIsGenerating(null);
        }
    };

    const handleGeneratePortrait = async () => {
        if (!process.env.API_KEY) {
            setError("API Key não encontrada.");
            return;
        }
        setIsGenerating('portrait');
        setError(null);
        try {
            const imgUrl = await generatePortrait(character);
            setCharacter(prev => ({ ...prev, portraitUrl: imgUrl }));
        } catch (e) {
            setError("Falha ao gerar retrato. Tente novamente.");
        } finally {
            setIsGenerating(null);
        }
    };

    const handleOptimizeStats = async () => {
        if (!process.env.API_KEY) {
            setError("API Key não encontrada.");
            return;
        }
        setIsGenerating('stats');
        setError(null);
        try {
            const result = await optimizeStats(character);
            if (result && result.suggestedStats) {
                const newAttrs = { ...character.attributes };
                Object.entries(result.suggestedStats).forEach(([key, val]) => {
                    // Match key string to Enum if possible
                    const validKey = Object.values(AttributeName).find(k => k === key);
                    if (validKey) {
                        newAttrs[validKey] = {
                            ...newAttrs[validKey],
                            value: val,
                            modifier: calculateModifier(val)
                        };
                    }
                });
                setCharacter(prev => ({ ...prev, attributes: newAttrs }));
                alert(`Status atualizados: ${result.explanation}`);
            }
        } catch (e) {
            setError("Falha ao otimizar status.");
        } finally {
            setIsGenerating(null);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8">
            {/* --- HEADER --- */}
            <header className="mb-8 grid grid-cols-1 lg:grid-cols-4 gap-6 bg-dnd-slate p-6 rounded-xl border border-dnd-gold shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-dnd-gold opacity-50"></div>
                
                {/* Portrait Section */}
                <div className="lg:col-span-1 flex flex-col items-center justify-center">
                    <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-dnd-gold shadow-inner bg-dnd-dark overflow-hidden relative group">
                        {character.portraitUrl ? (
                            <img src={character.portraitUrl} alt="Portrait" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-dnd-parchment/20">
                                <ImageIcon size={48} />
                            </div>
                        )}
                        <button 
                            onClick={handleGeneratePortrait}
                            disabled={!!isGenerating}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-col text-dnd-gold cursor-pointer"
                        >
                            <Wand2 className={`mb-1 ${isGenerating === 'portrait' ? 'animate-spin' : ''}`} />
                            <span className="text-xs font-bold">Gerar IA</span>
                        </button>
                    </div>
                </div>

                {/* Info Fields */}
                <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                    <div className="col-span-2 md:col-span-4">
                        <label className="block text-xs text-dnd-gold uppercase tracking-wider mb-1">Nome do Personagem</label>
                        <input 
                            className="w-full bg-dnd-dark border-b border-white/20 text-2xl font-serif text-dnd-parchment px-2 py-1 focus:outline-none focus:border-dnd-gold transition-colors placeholder-white/10"
                            value={character.name}
                            onChange={(e) => handleBasicInfoChange('name', e.target.value)}
                            placeholder="Nome..."
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Classe</label>
                        <input 
                            className="w-full bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-sm"
                            value={character.class}
                            onChange={(e) => handleBasicInfoChange('class', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Raça</label>
                        <input 
                            className="w-full bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-sm"
                            value={character.race}
                            onChange={(e) => handleBasicInfoChange('race', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Antecedente</label>
                        <input 
                            className="w-full bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-sm"
                            value={character.background}
                            onChange={(e) => handleBasicInfoChange('background', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Alinhamento</label>
                        <input 
                            className="w-full bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-sm"
                            value={character.alignment}
                            onChange={(e) => handleBasicInfoChange('alignment', e.target.value)}
                        />
                    </div>
                    <div className="flex items-center space-x-2">
                        <div>
                             <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Nível</label>
                             <input 
                                type="number"
                                className="w-16 bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-center font-bold"
                                value={character.level}
                                onChange={(e) => handleBasicInfoChange('level', parseInt(e.target.value) || 1)}
                             />
                        </div>
                        <div>
                             <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">XP</label>
                             <input 
                                type="number"
                                className="w-20 bg-dnd-dark border-b border-white/10 text-white px-2 py-1 focus:outline-none focus:border-dnd-gold text-center text-sm"
                                value={character.xp}
                                onChange={(e) => handleBasicInfoChange('xp', parseInt(e.target.value) || 0)}
                             />
                        </div>
                    </div>
                </div>
            </header>

            {/* --- ERROR MESSAGE --- */}
            {error && (
                <div className="mb-4 bg-red-900/50 border border-red-500 text-red-200 p-3 rounded-lg flex justify-between items-center animate-pulse">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="text-sm font-bold hover:text-white">X</button>
                </div>
            )}

            {/* --- MAIN GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* LEFT COL: ATTRIBUTES */}
                <div className="md:col-span-2 flex flex-col space-y-4">
                    <div className="flex justify-between items-center mb-2">
                         <h2 className="text-dnd-gold font-bold uppercase text-sm">Atributos</h2>
                         <button 
                            onClick={handleOptimizeStats}
                            disabled={!!isGenerating}
                            className="text-dnd-gold hover:text-white transition-colors p-1"
                            title="Sugerir status com IA"
                         >
                             <Wand2 size={16} className={isGenerating === 'stats' ? 'animate-spin' : ''} />
                         </button>
                    </div>
                    {Object.values(AttributeName).map((attrName) => (
                        <AttributeBox
                            key={attrName}
                            label={attrName}
                            value={character.attributes[attrName].value}
                            modifier={character.attributes[attrName].modifier}
                            saveProficiency={character.attributes[attrName].saveProficiency}
                            proficiencyBonus={character.proficiencyBonus}
                            onChange={(val) => handleAttributeChange(attrName, val)}
                            onToggleSave={() => toggleSaveProficiency(attrName)}
                        />
                    ))}
                    
                    {/* Passive Perception */}
                    <div className="bg-dnd-dark border border-gray-700 rounded p-3 text-center mt-4">
                        <span className="block text-2xl font-bold text-gray-300">
                            {10 + character.attributes[AttributeName.WIS].modifier + (character.skills.find(s => s.name === 'Percepção')?.proficient ? character.proficiencyBonus : 0)}
                        </span>
                        <span className="text-[10px] uppercase text-gray-500">Percepção Passiva</span>
                    </div>
                </div>

                {/* MIDDLE COL: SKILLS & COMBAT */}
                <div className="md:col-span-4 flex flex-col space-y-6">
                    
                    {/* Combat Stats Row */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-dnd-slate border border-dnd-gold rounded-lg p-2 flex flex-col items-center">
                            <Shield className="text-dnd-gold w-5 h-5 mb-1" />
                            <input 
                                type="number" 
                                value={character.ac} 
                                onChange={(e) => handleBasicInfoChange('ac', parseInt(e.target.value))}
                                className="w-full bg-transparent text-center font-bold text-xl text-white focus:outline-none"
                            />
                            <span className="text-[10px] uppercase text-gray-400">Classe de Armadura</span>
                        </div>
                        <div className="bg-dnd-slate border border-dnd-gold rounded-lg p-2 flex flex-col items-center">
                            <Zap className="text-dnd-gold w-5 h-5 mb-1" />
                            <input 
                                type="number" 
                                value={character.initiative} 
                                onChange={(e) => handleBasicInfoChange('initiative', parseInt(e.target.value))}
                                className="w-full bg-transparent text-center font-bold text-xl text-white focus:outline-none"
                            />
                            <span className="text-[10px] uppercase text-gray-400">Iniciativa</span>
                        </div>
                         <div className="bg-dnd-slate border border-dnd-gold rounded-lg p-2 flex flex-col items-center">
                            <div className="text-dnd-gold font-bold text-lg mb-0.5">{character.speed}m</div>
                            <span className="text-[10px] uppercase text-gray-400 mt-auto">Deslocamento</span>
                        </div>
                    </div>

                    {/* HP Box */}
                    <div className="bg-dnd-slate border border-dnd-gold/60 rounded-lg p-4 relative">
                        <div className="flex justify-between items-end border-b border-white/10 pb-2 mb-2">
                             <div className="flex items-center space-x-2">
                                <Heart className="text-red-500 fill-red-500/20" size={20} />
                                <span className="text-sm font-bold uppercase text-gray-300">Pontos de Vida</span>
                             </div>
                             <div className="text-xs text-gray-500">
                                Máximo: 
                                <input 
                                    className="w-10 bg-transparent text-right text-gray-300 focus:outline-none border-b border-gray-600 ml-1"
                                    value={character.hp.max}
                                    onChange={(e) => setCharacter(prev => ({ ...prev, hp: { ...prev.hp, max: parseInt(e.target.value) || 0 } }))}
                                />
                             </div>
                        </div>
                        <input 
                            type="number" 
                            className="w-full bg-transparent text-center text-5xl font-bold text-white focus:outline-none py-4"
                            value={character.hp.current}
                            onChange={(e) => setCharacter(prev => ({ ...prev, hp: { ...prev.hp, current: parseInt(e.target.value) || 0 } }))}
                        />
                         <div className="flex justify-center space-x-2 mt-2">
                            <span className="text-xs text-gray-500 uppercase">Temp HP</span>
                            <input 
                                className="w-12 bg-dnd-dark text-center text-sm border border-gray-700 rounded"
                                value={character.hp.temp}
                                onChange={(e) => setCharacter(prev => ({ ...prev, hp: { ...prev.hp, temp: parseInt(e.target.value) || 0 } }))}
                            />
                        </div>
                    </div>

                    {/* Proficiency Box */}
                    <div className="flex items-center justify-between bg-dnd-slate p-3 rounded-lg border border-gray-700">
                         <span className="text-sm font-bold uppercase text-gray-400">Bônus de Proficiência</span>
                         <span className="text-xl font-bold text-dnd-gold">+{character.proficiencyBonus}</span>
                    </div>

                    {/* Skills List (Scrollable) */}
                    <div className="flex-1 min-h-[300px]">
                         <SkillList 
                            skills={character.skills} 
                            attributes={character.attributes}
                            proficiencyBonus={character.proficiencyBonus}
                            onToggleProficiency={toggleSkillProficiency}
                         />
                    </div>
                </div>

                {/* RIGHT COL: TABS & DETAILS */}
                <div className="md:col-span-6 flex flex-col h-full bg-dnd-slate/50 rounded-xl border border-gray-800 overflow-hidden">
                    <div className="flex border-b border-gray-800 bg-dnd-slate">
                        <button 
                            onClick={() => setActiveTab('details')}
                            className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors ${activeTab === 'details' ? 'text-dnd-gold bg-dnd-dark border-t-2 border-dnd-gold' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            <Scroll size={16} /> <span>Características</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab('inventory')}
                            className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors ${activeTab === 'inventory' ? 'text-dnd-gold bg-dnd-dark border-t-2 border-dnd-gold' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            <Backpack size={16} /> <span>Equipamento</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab('backstory')}
                            className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors ${activeTab === 'backstory' ? 'text-dnd-gold bg-dnd-dark border-t-2 border-dnd-gold' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            <Wand2 size={16} /> <span>História (IA)</span>
                        </button>
                    </div>

                    <div className="p-6 flex-1 overflow-y-auto custom-scrollbar bg-dnd-dark/50">
                        
                        {activeTab === 'details' && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-dnd-gold font-bold uppercase mb-2 text-sm">Características e Traços</h3>
                                    <textarea 
                                        className="w-full h-64 bg-dnd-dark border border-gray-700 rounded p-3 text-gray-300 text-sm focus:outline-none focus:border-dnd-gold resize-none"
                                        value={character.features}
                                        onChange={(e) => handleBasicInfoChange('features', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-dnd-gold font-bold uppercase mb-2 text-sm">Aparência</h3>
                                    <textarea 
                                        className="w-full h-32 bg-dnd-dark border border-gray-700 rounded p-3 text-gray-300 text-sm focus:outline-none focus:border-dnd-gold resize-none"
                                        placeholder="Descreva a aparência física..."
                                        value={character.appearance}
                                        onChange={(e) => handleBasicInfoChange('appearance', e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'inventory' && (
                            <div className="h-full flex flex-col">
                                <h3 className="text-dnd-gold font-bold uppercase mb-2 text-sm">Equipamento e Ouro</h3>
                                <textarea 
                                    className="flex-1 w-full bg-dnd-dark border border-gray-700 rounded p-3 text-gray-300 text-sm focus:outline-none focus:border-dnd-gold resize-none font-mono leading-relaxed"
                                    value={character.inventory}
                                    onChange={(e) => handleBasicInfoChange('inventory', e.target.value)}
                                />
                            </div>
                        )}

                        {activeTab === 'backstory' && (
                            <div className="h-full flex flex-col relative">
                                <div className="flex justify-between items-center mb-4">
                                     <h3 className="text-dnd-gold font-bold uppercase text-sm">História do Personagem</h3>
                                     <button 
                                        onClick={handleGenerateBackstory}
                                        disabled={!!isGenerating}
                                        className="flex items-center space-x-2 bg-dnd-gold/10 hover:bg-dnd-gold/20 text-dnd-gold px-3 py-1 rounded border border-dnd-gold/50 text-xs font-bold transition-all"
                                     >
                                        <Wand2 size={14} className={isGenerating === 'backstory' ? 'animate-spin' : ''} />
                                        <span>{isGenerating === 'backstory' ? 'Escrevendo...' : 'Gerar com IA'}</span>
                                     </button>
                                </div>
                                
                                <textarea 
                                    className="flex-1 w-full bg-dnd-dark border border-gray-700 rounded p-4 text-dnd-parchment text-base leading-relaxed focus:outline-none focus:border-dnd-gold resize-none font-serif italic"
                                    placeholder="A história do seu personagem aparecerá aqui..."
                                    value={character.backstory}
                                    onChange={(e) => handleBasicInfoChange('backstory', e.target.value)}
                                />
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}

export default App;