export enum AttributeName {
  STR = 'Força',
  DEX = 'Destreza',
  CON = 'Constituição',
  INT = 'Inteligência',
  WIS = 'Sabedoria',
  CHA = 'Carisma'
}

export interface Attribute {
  value: number;
  modifier: number;
  saveProficiency: boolean;
}

export interface Attributes {
  [AttributeName.STR]: Attribute;
  [AttributeName.DEX]: Attribute;
  [AttributeName.CON]: Attribute;
  [AttributeName.INT]: Attribute;
  [AttributeName.WIS]: Attribute;
  [AttributeName.CHA]: Attribute;
}

export interface Skill {
  name: string;
  attribute: AttributeName;
  proficient: boolean;
  expertise: boolean;
}

export interface Character {
  name: string;
  class: string;
  level: number;
  race: string;
  background: string;
  alignment: string;
  xp: number;
  attributes: Attributes;
  skills: Skill[];
  hp: {
    current: number;
    max: number;
    temp: number;
  };
  ac: number;
  initiative: number;
  speed: number;
  proficiencyBonus: number;
  backstory: string;
  appearance: string;
  portraitUrl?: string; // Base64 or URL
  inventory: string;
  features: string;
}

export interface GenerationRequest {
  type: 'backstory' | 'portrait' | 'optimize';
  character: Character;
}