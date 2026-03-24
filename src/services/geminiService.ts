import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface CoachingAnalysis {
  transcript: { speaker: string; text: string; timestamp: string }[];
  sentimentData: { time: string; engagement: number }[];
  coachingCard: {
    pros: string[];
    cons: string[];
  };
  summary: string;
}

export async function analyzeSalesCall(audioBase64: string, mimeType: string): Promise<CoachingAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        inlineData: {
          data: audioBase64,
          mimeType: mimeType,
        },
      },
      "Analyze this sales call audio. Provide a diarized transcript (Speaker A vs Speaker B), a sentiment/engagement score (0-100) for every 10% segment of the call to plot a graph, a coaching card with 3 things done well and 3 missed opportunities, and a brief overall summary.",
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: {
            type: Type.ARRAY,
            description: "Diarized transcript of the call.",
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: { type: Type.STRING, description: "Speaker name, e.g., 'Sales Rep' or 'Prospect'" },
                text: { type: Type.STRING, description: "What the speaker said" },
                timestamp: { type: Type.STRING, description: "Approximate timestamp, e.g., '00:15'" },
              },
              required: ["speaker", "text", "timestamp"],
            },
          },
          sentimentData: {
            type: Type.ARRAY,
            description: "Engagement/sentiment score over time.",
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING, description: "Time segment, e.g., '10%', '20%', etc." },
                engagement: { type: Type.NUMBER, description: "Score from 0 to 100" },
              },
              required: ["time", "engagement"],
            },
          },
          coachingCard: {
            type: Type.OBJECT,
            description: "Coaching feedback.",
            properties: {
              pros: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 things the salesperson did well",
              },
              cons: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 missed opportunities or areas for improvement",
              },
            },
            required: ["pros", "cons"],
          },
          summary: {
            type: Type.STRING,
            description: "A brief 1-2 sentence summary of the call outcome.",
          },
        },
        required: ["transcript", "sentimentData", "coachingCard", "summary"],
      },
    },
  });

  const text = response.text || "{}";
  return JSON.parse(text) as CoachingAnalysis;
}

export async function transcribeLiveAudio(audioBase64: string, mimeType: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        inlineData: {
          data: audioBase64,
          mimeType: mimeType,
        },
      },
      "Transcribe this audio snippet accurately.",
    ],
  });

  return response.text || "";
}
