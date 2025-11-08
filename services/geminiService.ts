import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AspectRatio } from './types';

export const generateScript = async (apiKey: string, topic: string): Promise<string> => {
  try {
    if (!apiKey) throw new Error("API key is required.");
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro', // Good for creative writing
        contents: `Based on the following topic, write a short film script in VIETNAMESE with clear scene divisions (e.g., INT. SPACESHIP - DAY), character names in capitals, and brief action descriptions and dialogue. Keep it concise. Topic: "${topic}"`,
        config: {
            systemInstruction: "You are a professional screenwriter.",
        }
    });

    return response.text;
  } catch (error) {
    console.error("Error generating script:", error);
    throw error;
  }
};

export const analyzeAndExtractProjectData = async (apiKey: string, script: string): Promise<{ analysis: any; projectData: any }> => {
    try {
        if (!apiKey) throw new Error("API key is required.");
        const ai = new GoogleGenAI({ apiKey });

        const prompt = `Analyze the following film script written in Vietnamese.
1.  Provide a score for the script out of 10 for: plot, character development, and dialogue.
2.  Provide constructive suggestions for improvement in Vietnamese.
3.  Extract detailed character profiles. For each main character, provide a name, a concise visual description in Vietnamese, and a prompt in English suitable for an AI image generator.
4.  Extract the key settings described in the script in Vietnamese.
5.  Summarize the overall art style suggested by the script's mood and setting in Vietnamese.
6.  Break down the script into a list of scenes. For each scene, provide a short name in Vietnamese, a draft prompt for a static image in English, and a draft prompt for a video sequence in English.

Script to analyze:
---
${script}
---

Return the entire analysis as a single JSON object.`;

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                analysis: {
                    type: Type.OBJECT,
                    properties: {
                        scores: {
                            type: Type.OBJECT,
                            properties: {
                                plot: { type: Type.NUMBER, description: "Score for the plot out of 10." },
                                characterDevelopment: { type: Type.NUMBER, description: "Score for character development out of 10." },
                                dialogue: { type: Type.NUMBER, description: "Score for the dialogue out of 10." },
                            },
                        },
                        suggestions: { type: Type.STRING, description: "Constructive suggestions for improving the script." },
                    },
                },
                projectData: {
                    type: Type.OBJECT,
                    properties: {
                        characters: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    prompt: { type: Type.STRING },
                                },
                            },
                        },
                        scenes: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    draftImagePrompt: { type: Type.STRING },
                                    draftVideoPrompt: { type: Type.STRING },
                                },
                            },
                        },
                        artStyle: { type: Type.STRING },
                        keySettings: { type: Type.STRING },
                    },
                },
            },
        };
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });
        
        const jsonStr = response.text.trim();
        const data = JSON.parse(jsonStr);
        return data;

    } catch (error) {
        console.error("Error analyzing script:", error);
        throw error;
    }
};


export const generateImage = async (apiKey: string, prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  try {
    if (!apiKey) throw new Error("API key is required.");
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

export const generateVideo = async (apiKey: string, prompt: string, aspectRatio: AspectRatio, onStatusUpdate: (status: string) => void): Promise<string> => {
  try {
    if (!apiKey) throw new Error("API key is required.");
    
    // Create a new instance right before the call to use the latest key
    const ai = new GoogleGenAI({ apiKey });

    onStatusUpdate("Bắt đầu tạo video...");
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio as '16:9' | '9:16', // VEO has limited aspect ratios
      }
    });

    onStatusUpdate("Đang xử lý, việc này có thể mất vài phút...");
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      onStatusUpdate("Kiểm tra tiến độ...");
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    onStatusUpdate("Hoàn tất! Đang tải video...");
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
        throw new Error("Video generation completed but no download link was found.");
    }
    
    // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
    const videoResponse = await fetch(`${downloadLink}&key=${apiKey}`);
    if (!videoResponse.ok) {
        throw new Error(`Failed to fetch video: ${videoResponse.statusText}`);
    }
    
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);

  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
};