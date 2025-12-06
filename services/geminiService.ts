
import { GoogleGenAI, Type } from "@google/genai";
import { ImageAspectRatio, ImageSize } from "../types";

// Helper to get AI instance safely
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

// ---------------------------------------------------------
// Resume & Text Services
// ---------------------------------------------------------

export const enhanceResumeText = async (text: string, context: string): Promise<string> => {
  const ai = getAI();
  const prompt = `You are an expert career coach. Rewrite the following resume ${context} to be more impactful, using action verbs and the STAR method where applicable. Keep it concise.
  
  Text to rewrite:
  "${text}"`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  
  return response.text || text;
};

export const parseResumeFromText = async (text: string): Promise<any> => {
  const ai = getAI();
  
  // Safety: Truncate extremely large inputs to prevent context issues/hallucinations
  const truncatedText = text.length > 50000 ? text.substring(0, 50000) : text;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a resume parsing assistant. Extract the following fields from the raw text into a clean, structured JSON object.
    
    Rules:
    - Return ONLY the JSON.
    - Do not hallucinate information not present in the text.
    - If a field is not found, use an empty string or empty array.
    - For skills, try to categorize them if possible, otherwise put them in skillsTechnical or skillsSoft.
    
    Raw Text:
    ${truncatedText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          email: { type: Type.STRING },
          phone: { type: Type.STRING },
          location: { type: Type.STRING },
          nationality: { type: Type.STRING },
          dob: { type: Type.STRING, description: "Date of Birth" },
          gender: { type: Type.STRING },
          linkedin: { type: Type.STRING },
          maritalStatus: { type: Type.STRING },
          occupation: { type: Type.STRING },
          summary: { type: Type.STRING },
          
          skillsTeaching: { type: Type.STRING },
          skillsTechnical: { type: Type.STRING },
          skillsSoft: { type: Type.STRING },
          skillsLeadership: { type: Type.STRING },
          skills: { type: Type.STRING },

          experiences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                duration: { type: Type.STRING },
                details: { type: Type.STRING },
                supervisor: { type: Type.STRING }
              }
            }
          },
          leadershipRoles: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    position: { type: Type.STRING },
                    institution: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    contributions: { type: Type.STRING }
                }
            }
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                degree: { type: Type.STRING },
                school: { type: Type.STRING },
                fieldOfStudy: { type: Type.STRING },
                year: { type: Type.STRING },
                grade: { type: Type.STRING },
                achievements: { type: Type.STRING }
              }
            }
          },
          certificationsList: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      title: { type: Type.STRING },
                      institution: { type: Type.STRING },
                      date: { type: Type.STRING },
                      description: { type: Type.STRING }
                  }
              }
          },
          achievementsList: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      title: { type: Type.STRING },
                      year: { type: Type.STRING },
                      description: { type: Type.STRING }
                  }
              }
          },
          referees: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      name: { type: Type.STRING },
                      title: { type: Type.STRING },
                      organization: { type: Type.STRING },
                      phone: { type: Type.STRING },
                      email: { type: Type.STRING }
                  }
              }
          },
          awards: { type: Type.STRING }, // Legacy fallback
          certifications: { type: Type.STRING } // Legacy fallback
        }
      }
    }
  });

  try {
    let jsonString = response.text || "{}";
    // Sanitize: Remove markdown code blocks if present
    jsonString = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonString);
  } catch (e) {
    console.error("Failed to parse resume JSON", e);
    return {};
  }
};

// ---------------------------------------------------------
// Strategy (Thinking Model)
// ---------------------------------------------------------

export const generateCareerStrategy = async (userGoal: string, userBackground: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `User Background: ${userBackground}
    User Goal: ${userGoal}
    
    Develop a comprehensive, step-by-step career strategy for this user. 
    Analyze potential gaps, recommend specific skills to acquire, suggest job titles to target, and provide a 12-month timeline.
    Format the output in clear Markdown.`,
    config: {
      thinkingConfig: { thinkingBudget: 32768 } // Max thinking for deep reasoning
    }
  });

  return response.text || "Unable to generate strategy.";
};

// ---------------------------------------------------------
// Image Studio
// ---------------------------------------------------------

export const generateProfessionalHeadshot = async (
  prompt: string, 
  aspectRatio: ImageAspectRatio, 
  size: ImageSize
): Promise<string[]> => {
  const ai = getAI();
  
  // Using gemini-3-pro-image-preview as requested for generation
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: `Professional headshot, studio lighting, 8k resolution. ${prompt}` }]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: size
      }
    }
  });

  const images: string[] = [];
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
      }
    }
  }
  return images;
};

export const editImage = async (base64Image: string, instruction: string): Promise<string | null> => {
  const ai = getAI();
  
  // Using gemini-2.5-flash-image for editing
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1], // Remove header if present
            mimeType: 'image/png' // Assuming png or compatible
          }
        },
        { text: instruction }
      ]
    }
  });

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  return null;
};

// ---------------------------------------------------------
// Chat (Grounding)
// ---------------------------------------------------------

export const createGroundedChat = (systemInstruction: string) => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction,
      tools: [
        { googleSearch: {} },
        { googleMaps: {} }
      ]
    }
  });
};
