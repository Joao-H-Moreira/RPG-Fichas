import { GoogleGenAI } from "@google/genai";
import { Character, AttributeName } from "../types";

const getAI = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key não encontrada. Configure process.env.API_KEY");
    }
    return new GoogleGenAI({ apiKey });
};

export const generateBackstory = async (char: Character): Promise<string> => {
    try {
        const ai = getAI();
        const prompt = `
        Escreva uma história de origem curta e envolvente (máximo 200 palavras) para um personagem de RPG de mesa D&D 5e com as seguintes características:
        Nome: ${char.name}
        Raça: ${char.race}
        Classe: ${char.class}
        Antecedente: ${char.background}
        Alinhamento: ${char.alignment}
        A história deve ser em português do Brasil e explicar por que eles se tornaram aventureiros.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || "Não foi possível gerar a história.";
    } catch (error) {
        console.error("Erro ao gerar história:", error);
        throw error;
    }
};

export const generatePortrait = async (char: Character): Promise<string> => {
    try {
        const ai = getAI();
        const description = char.appearance || `Um ${char.race} ${char.class} com aparência heróica e pronto para batalha.`;
        
        const prompt = `Um retrato digital estilo pintura a óleo de alta fantasia Dungeons & Dragons de: ${description}. Raça: ${char.race}, Classe: ${char.class}. Iluminação dramática, detalhado, fundo neutro mas atmosférico.`;

        // Using generateContent with gemini-2.5-flash-image or gemini-3-pro-image-preview
        // The prompt says "General Image Generation...: 'gemini-2.5-flash-image'"
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    aspectRatio: "1:1"
                }
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        
        throw new Error("Nenhuma imagem gerada.");
    } catch (error) {
        console.error("Erro ao gerar retrato:", error);
        throw error;
    }
};

export const optimizeStats = async (char: Character): Promise<{ explanation: string, suggestedStats: Record<string, number> } | null> => {
    try {
        const ai = getAI();
        const prompt = `
        Baseado na classe ${char.class} e raça ${char.race} do D&D 5e, sugira uma distribuição otimizada de atributos (Standard Array: 15, 14, 13, 12, 10, 8).
        Retorne APENAS um JSON válido com o formato:
        {
          "explanation": "Uma frase curta explicando o foco (ex: Focando em Força para dano).",
          "suggestedStats": {
            "Força": number,
            "Destreza": number,
            "Constituição": number,
            "Inteligência": number,
            "Sabedoria": number,
            "Carisma": number
          }
        }
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });

        const text = response.text;
        if (!text) return null;
        return JSON.parse(text);
    } catch (error) {
        console.error("Erro ao otimizar status:", error);
        return null;
    }
}