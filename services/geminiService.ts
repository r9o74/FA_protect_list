import { GoogleGenAI, Type } from "@google/genai";
import { Player } from "../types";

// Note: In a real production app, you should not expose API keys in the client side code directly if possible.
// However, per instructions, we rely on process.env.API_KEY being present.

export const generateProtectionList = async (allPlayers: Player[]): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Create a simplified list for the prompt to save tokens and reduce noise
  const rosterSummary = allPlayers.map(p => ({
    id: p.id,
    name: p.name,
    position: p.position,
    age: p.age,
    number: p.number
  }));

  const prompt = `
    あなたはプロ野球のGM（ゼネラルマネージャー）です。
    以下の選手リストから、チームの将来性と現在の戦力を考慮して、人的補償のプロテクトリストに入れるべき「28名」を選出してください。
    
    選定基準:
    1. 主力選手（エース級、レギュラー野手）は最優先。
    2. 若手の有望株（25歳以下のドラフト上位など）は優先度高。
    3. ベテランで衰えが見える選手や、代替可能な選手はプロテクトから外すことを検討する。
    4. ポジションのバランスを考慮する。
    
    選手データ:
    ${JSON.stringify(rosterSummary)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            protectedPlayerIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of player IDs to protect (Max 28)"
            },
            reasoning: {
              type: Type.STRING,
              description: "Short explanation of the strategy used"
            }
          },
          required: ["protectedPlayerIds"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    if (result.protectedPlayerIds && Array.isArray(result.protectedPlayerIds)) {
      // Ensure we don't exceed 28 even if AI hallucinates
      return result.protectedPlayerIds.slice(0, 28);
    }
    return [];

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback: If API fails, just protect the first 28 players sorted by number (simple fallback)
    return allPlayers.slice(0, 28).map(p => p.id);
  }
};