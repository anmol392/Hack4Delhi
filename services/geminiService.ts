
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Ward, MitigationPlan } from "../types";

// Utility for base64 decoding (TTS)
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Utility for decoding raw PCM (TTS)
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

export const getMitigationPlan = async (ward: Ward): Promise<MitigationPlan> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, professional environmental mitigation plan for Delhi's ${ward.name} ward. 
                Current AQI: ${ward.aqi} (${ward.status}). 
                Primary Source: ${ward.primarySource}.
                Structure the output as a JSON with summary, steps (array of 3-4 items), and priority (High, Medium, Low).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            steps: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            priority: { 
              type: Type.STRING,
              description: "Priority of the plan: High, Medium, or Low"
            }
          },
          required: ["summary", "steps", "priority"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return {
      summary: data.summary || "Awaiting detailed analysis...",
      steps: data.steps || ["Implement dust control measures", "Enhance public transport usage"],
      priority: (data.priority as 'High' | 'Medium' | 'Low') || 'Medium'
    };
  } catch (error) {
    return {
      summary: "Local analysis recommends immediate reduction in vehicular traffic.",
      steps: ["Enforce odd-even rules", "Halt construction"],
      priority: 'High'
    };
  }
};

export const analyzeAtmosphereImage = async (base64Image: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      // Corrected: multi-part input must be wrapped in a 'parts' object
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          { text: "Analyze the sky and air quality in this Delhi-based image. Identify smog, dust, or smoke. Provide a 'Visual Toxicity Report'." },
        ],
      },
    });
    return response.text || "Unable to analyze image profile.";
  } catch (error) {
    console.error("Vision Error:", error);
    return "Intelligence node timeout. Please try again.";
  }
};

export const getLiveGovUpdates = async (): Promise<{ text: string; sources: any[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: "What are the latest air quality restrictions (GRAP stages) and pollution news in Delhi today?",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return {
      text: response.text || "Standard protocols active.",
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
    };
  } catch (error) {
    return { text: "Standard GRAP 3 protocols remain active.", sources: [] };
  }
};

export const getNearbySafeZones = async (lat: number, lng: number): Promise<{ text: string; sources: any[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Find 3 nearby parks, smog towers, or clean air hubs in Delhi for someone at this location. Suggest where they can go for cleaner air.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude: lat, longitude: lng }
          }
        }
      },
    });
    return {
      text: response.text || "Searching for safe havens...",
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
    };
  } catch (error) {
    console.error("Maps Error:", error);
    return { text: "Locating nearest parks manually...", sources: [] };
  }
};

export const playAudioBrief = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this environmental report: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    // Extracting audio bytes from the response parts
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioCtx, 24000);
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.start();
    }
  } catch (error) {
    console.error("TTS Playback Error:", error);
  }
};
