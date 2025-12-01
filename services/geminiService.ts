import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { Banner, Rarity, Character } from '../types';

// Generic fallback if API fails or key missing
export const DEFAULT_BANNER: Banner = {
  id: 'default_banner',
  title: 'Stellar Reunion',
  description: 'The stars align to bring forth ancient heroes.',
  themeColor: 'from-purple-600 to-blue-600',
  featuredFiveStar: {
    id: 'kevin_5',
    name: 'Kevin the Developer',
    rarity: Rarity.FIVE_STAR,
    element: 'Code',
    description: 'Wields the power of TypeScript to banish bugs.',
    isRateUp: true,
  },
  featuredFourStars: [
    { id: 'f1', name: 'Intern', rarity: Rarity.FOUR_STAR, element: 'Coffee', description: 'Runs fast.', isRateUp: true },
    { id: 'f2', name: 'Designer', rarity: Rarity.FOUR_STAR, element: 'Pixel', description: 'Makes things pretty.', isRateUp: true },
    { id: 'f3', name: 'Manager', rarity: Rarity.FOUR_STAR, element: 'Time', description: 'Meetings are eternal.', isRateUp: true },
  ],
  poolThreeStars: [
    { id: 't1', name: 'Old Keyboard', rarity: Rarity.THREE_STAR, element: 'Plastic', description: 'Clicky.', isRateUp: false },
    { id: 't2', name: 'Energy Drink', rarity: Rarity.THREE_STAR, element: 'Liquid', description: 'Tasty.', isRateUp: false },
    { id: 't3', name: 'Mouse', rarity: Rarity.THREE_STAR, element: 'Plastic', description: 'Squeak.', isRateUp: false },
  ]
};

export const generateBanner = async (themePrompt: string): Promise<Banner> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found, returning default banner.");
    return DEFAULT_BANNER;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a fictional gacha game banner based on the theme: "${themePrompt}".
      Include 1 Featured 5-star character, 3 Featured 4-star characters, and 3 Generic 3-star items.
      Be creative with names, elements (e.g. Fire, Ice, Void, Cyber, etc), and descriptions.
      Return a valid JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Banner Title" },
            description: { type: Type.STRING, description: "Short lore text for banner" },
            themeColor: { type: Type.STRING, description: "Tailwind CSS gradient classes (e.g. 'from-red-900 to-orange-600')" },
            featuredFiveStar: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                element: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            },
            featuredFourStars: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  element: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            },
            poolThreeStars: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  element: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            }
          },
          required: ["title", "featuredFiveStar", "featuredFourStars"]
        }
      }
    });

    const data = JSON.parse(response.text);
    
    // Map JSON to our TypeSafe structure
    const banner: Banner = {
      id: `banner_${Date.now()}`,
      title: data.title,
      description: data.description,
      themeColor: data.themeColor || 'from-gray-800 to-gray-900',
      featuredFiveStar: {
        id: `5s_${Date.now()}`,
        name: data.featuredFiveStar.name,
        rarity: Rarity.FIVE_STAR,
        element: data.featuredFiveStar.element,
        description: data.featuredFiveStar.description,
        isRateUp: true
      },
      featuredFourStars: data.featuredFourStars.map((c: any, idx: number) => ({
        id: `4s_${idx}_${Date.now()}`,
        name: c.name,
        rarity: Rarity.FOUR_STAR,
        element: c.element,
        description: c.description,
        isRateUp: true
      })),
      poolThreeStars: data.poolThreeStars?.map((c: any, idx: number) => ({
        id: `3s_${idx}_${Date.now()}`,
        name: c.name,
        rarity: Rarity.THREE_STAR,
        element: c.element,
        description: c.description,
        isRateUp: false
      })) || DEFAULT_BANNER.poolThreeStars
    };

    return banner;

  } catch (error) {
    console.error("Gemini Generation Failed:", error);
    return DEFAULT_BANNER;
  }
};