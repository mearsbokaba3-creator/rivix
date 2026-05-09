import { GoogleGenAI, Type } from "@google/genai";
import { WorldEvent, MarketItem, MarketTrend } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateWorldEvent = async (currentMood: string): Promise<Partial<WorldEvent>> => {
  const prompt = `Generate a safe, child-friendly world event for a virtual economy game called "Kid Market World".
  The current world mood is: ${currentMood}.
  Return an event that affects the prices of items like Wood, Crystals, Food, or Artifacts.
  Types: boom, shortage, festival, discovery, disaster (safe version).
  
  Return as JSON.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["boom", "shortage", "festival", "discovery", "disaster"] },
          affectedItems: { type: Type.ARRAY, items: { type: Type.STRING } },
          priceModifier: { type: Type.NUMBER, description: "A multiplier between 0.5 and 2.0" }
        },
        required: ["title", "description", "type", "affectedItems", "priceModifier"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateMarketUpdates = async (items: MarketItem[], event: Partial<WorldEvent>): Promise<MarketItem[]> => {
  const prompt = `Update the market prices for child-friendly game items based on a world event: "${event.title} - ${event.description}".
  Current items: ${JSON.stringify(items.map(i => ({ id: i.itemId, name: i.name, price: i.currentPrice })))}.
  Modifier for affected items: ${event.priceModifier}.
  
  For each item, adjust the price slightly based on supply/demand and then apply the event modifier if the item is in ${JSON.stringify(event.affectedItems)}.
  
  Return as JSON list of updated items with new currentPrice, demandLevel, supplyLevel, and priceTrend.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            itemId: { type: Type.STRING },
            currentPrice: { type: Type.INTEGER },
            demandLevel: { type: Type.INTEGER },
            supplyLevel: { type: Type.INTEGER },
            priceTrend: { type: Type.STRING, enum: ["up", "down", "stable"] }
          },
          required: ["itemId", "currentPrice", "demandLevel", "supplyLevel", "priceTrend"]
        }
      }
    }
  });

  const updates = JSON.parse(response.text);
  return items.map(item => {
    const update = updates.find((u: any) => u.itemId === item.itemId);
    if (update) {
      return { ...item, ...update, updatedAt: Date.now() };
    }
    return item;
  });
};
