
import { GoogleGenAI, Type } from "@google/genai";
import { SentimentType, AnalysisModel, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function analyzeSentiment(text: string, modelType: AnalysisModel): Promise<AnalysisResult> {
  const modelName = 'gemini-3-flash-preview';
  
  // Custom logic to simulate baseline vs advanced behavior in the prompt
  const systemPrompt = modelType === AnalysisModel.BASELINE
    ? "Act as a fast, interpretable Logistic Regression model using TF-IDF features. Analyze text sentiment strictly based on keywords and frequency. Return results in JSON."
    : "Act as a high-fidelity DistilBERT Transformer model. Analyze sentiment with deep contextual understanding of nuances, sarcasm, and complex sentence structures. Return results in JSON.";

  const response = await ai.models.generateContent({
    model: modelName,
    contents: `Analyze this text for sentiment: "${text}"`,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: {
            type: Type.STRING,
            enum: ['POSITIVE', 'NEGATIVE', 'NEUTRAL'],
            description: "The classification result."
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score between 0 and 1."
          },
          reasoning: {
            type: Type.STRING,
            description: "Short explanation for this classification."
          },
          features: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key words or tokens that influenced the decision."
          }
        },
        required: ["sentiment", "confidence", "reasoning", "features"]
      }
    }
  });

  const parsed = JSON.parse(response.text || '{}');
  
  return {
    id: crypto.randomUUID(),
    text,
    sentiment: parsed.sentiment as SentimentType,
    confidence: parsed.confidence,
    model: modelType,
    timestamp: Date.now(),
    reasoning: parsed.reasoning,
    features: parsed.features
  };
}

export async function batchAnalyze(texts: string[], modelType: AnalysisModel): Promise<AnalysisResult[]> {
  // We'll process them sequentially or in chunks for safety
  const results: AnalysisResult[] = [];
  for (const text of texts) {
    if (text.trim()) {
      const res = await analyzeSentiment(text, modelType);
      results.push(res);
    }
  }
  return results;
}
