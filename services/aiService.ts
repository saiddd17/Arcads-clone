
import { GoogleGenAI } from "@google/genai";
import { AIActor, AspectRatio, GenerationStatus, ActorCustomization } from "../types";

export class AIService {
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  static async optimizeScript(script: string, actor: AIActor, tone: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `You are an expert social media copywriter. Optimize the following script for an AI Actor video.
      Actor Name: ${actor.name}
      Actor Vibe: ${actor.vibe}
      Target Tone: ${tone}
      Script: ${script}
      
      Requirements:
      - Keep it natural and punchy.
      - Hook within first 3 seconds.
      - Maximum 60 seconds duration.
      - Return ONLY the optimized text.`,
    });
    return response.text || script;
  }

  static async customizeActor(actor: AIActor, config: ActorCustomization): Promise<string> {
    const ai = this.getAI();
    
    // Extract base64 from current thumbnail if it's already a data URL, 
    // otherwise we might need to fetch it (for mock picsum photos this is tricky in-browser without proxy)
    // For this MVP, if it's a remote URL we'll use a descriptive prompt to generate a NEW high quality version.
    
    const prompt = `Modify this AI actor named ${actor.name}. 
      Facial Features: ${config.facialFeatures || 'Keep original'}
      Clothing: ${config.clothing || 'Keep original'}
      Background: ${config.background || 'Keep original'}
      Maintain the same person's identity but apply these style changes. 
      High-end cinematic quality, realistic lighting.`;

    const contents: any = { parts: [{ text: prompt }] };

    // If it's an uploaded image (data URL), we send it to the model for editing
    if (actor.thumbnail.startsWith('data:')) {
      const base64Data = actor.thumbnail.split(',')[1];
      const mimeType = actor.thumbnail.split(';')[0].split(':')[1];
      contents.parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: contents,
      config: {
        imageConfig: { aspectRatio: "1:1" }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return actor.thumbnail;
  }

  static async generatePreviewFrame(actor: AIActor, script: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          { text: `A high-quality realistic cinematic headshot of an AI actor named ${actor.name} with a ${actor.vibe} vibe, looking into the camera. Background is a modern studio.` }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return actor.thumbnail;
  }

  static async generateVideo(
    actor: AIActor, 
    script: string, 
    ratio: AspectRatio, 
    onStatusChange: (status: GenerationStatus, progress: number, message: string) => void
  ): Promise<string | null> {
    try {
      const ai = this.getAI();
      onStatusChange(GenerationStatus.RENDERING_VIDEO, 20, "Initiating Veo 3.1 Video Engine...");
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `High-fidelity video of ${actor.name} speaking the following script clearly into the camera: "${script}". Professional lighting, lip-syncing, emotional range suitable for the script.`,
        image: actor.thumbnail.startsWith('data:') ? {
          imageBytes: actor.thumbnail.split(',')[1],
          mimeType: actor.thumbnail.split(';')[0].split(':')[1]
        } : undefined,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: ratio === '9:16' ? '9:16' : (ratio === '1:1' ? '1:1' : '16:9')
        }
      });

      let progress = 30;
      while (!operation.done) {
        progress = Math.min(95, progress + 5);
        onStatusChange(GenerationStatus.RENDERING_VIDEO, progress, "Our AI Actors are practicing their lines...");
        await new Promise(resolve => setTimeout(resolve, 8000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Video generation failed");

      onStatusChange(GenerationStatus.RENDERING_VIDEO, 98, "Finalizing rendering and burning captions...");
      const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const blob = await videoResponse.blob();
      return URL.createObjectURL(blob);
    } catch (error: any) {
      console.error("Video Generation Error:", error);
      if (error.message?.includes("Requested entity was not found")) {
        throw new Error("API_KEY_ERROR");
      }
      return null;
    }
  }
}
