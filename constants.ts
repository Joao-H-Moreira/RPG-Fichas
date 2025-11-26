import { AttributeName, Character, Skill } from './types';

export const INITIAL_ATTRIBUTES = {
  [AttributeName.STR]: { value: 10, modifier: 0, saveProficiency: false },
  [AttributeName.DEX]: { value: 10, modifier: 0, saveProficiency: false },
  [AttributeName.CON]: { value: 10, modifier: 0, saveProficiency: false },
  [AttributeName.INT]: { value: 10, modifier: 0, saveProficiency: false },
  [AttributeName.WIS]: { value: 10, modifier: 0, saveProficiency: false },
  [AttributeName.CHA]: { value: 10, modifier: 0, saveProficiency: false },
};

export const DEFAULT_SKILLS: Skill[] = [
  { name: 'Acrobacia', attribute: AttributeName.DEX, proficient: false, expertise: false },
  { name: 'Arcanismo', attribute: AttributeName.INT, proficient: false, expertise: false },
  { name: 'Atletismo', attribute: AttributeName.STR, proficient: false, expertise: false },
  { name: 'Atuação', attribute: AttributeName.CHA, proficient: false, expertise: false },
  { name: 'Enganação', attribute: AttributeName.CHA, proficient: false, expertise: false },
  { name: 'Furtividade', attribute: AttributeName.DEX, proficient: false, expertise: false },
  { name: 'História', attribute: AttributeName.INT, proficient: false, expertise: false },
  { name: 'Intimidação', attribute: AttributeName.CHA, proficient: false, expertise: false },
  { name: 'Intuição', attribute: AttributeName.WIS, proficient: false, expertise: false },
  { name: 'Investigação', attribute: AttributeName.INT, proficient: false, expertise: false },
  { name: 'Lidar com Animais', attribute: AttributeName.WIS, proficient: false, expertise: false },
  { name: 'Medicina', attribute: AttributeName.WIS, proficient: false, expertise: false },
  { name: 'Natureza', attribute: AttributeName.INT, proficient: false, expertise: false },
  { name: 'Percepção', attribute: AttributeName.WIS, proficient: false, expertise: false },
  { name: 'Persuasão', attribute: AttributeName.CHA, proficient: false, expertise: false },
  { name: 'Prestidigitação', attribute: AttributeName.DEX, proficient: false, expertise: false },
  { name: 'Religião', attribute: AttributeName.INT, proficient: false, expertise: false },
  { name: 'Sobrevivência', attribute: AttributeName.WIS, proficient: false, expertise: false },
];

export const INITIAL_CHARACTER: Character = {
  name: 'Aventureiro Desconhecido',
  class: 'Guerreiro',
  level: 1,
  race: 'Humano',
  background: 'Soldado',
  alignment: 'Neutro',
  xp: 0,
  attributes: INITIAL_ATTRIBUTES,
  skills: DEFAULT_SKILLS,
  hp: { current: 12, max: 12, temp: 0 },
  ac: 10,
  initiative: 0,
  speed: 9, // Meters (30ft)
  proficiencyBonus: 2,
  backstory: '',
  appearance: '',
  inventory: '- Espada Longa\n- Cota de Malha\n- Mochila de Aventureiro',
  features: '- Retomar o Fôlego\n- Estilo de Luta',
};
