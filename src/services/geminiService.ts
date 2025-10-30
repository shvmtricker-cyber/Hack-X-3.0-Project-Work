import { GoogleGenAI, Type } from '@google/genai';
import type { Student } from '../types';

// FIX: The API key must be obtained from process.env.API_KEY. This also resolves the 'env' property not existing on 'ImportMeta'.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This will not throw in the target environment, but is good practice
  // FIX: Updated warning to align with the change to process.env.API_KEY.
  console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export async function getAIInsights(students: Student[]): Promise<string> {
    if(!API_KEY) {
        return Promise.reject("API key is not configured.");
    }
    
  // Sanitize data to send only what's necessary, reducing token usage
  const simplifiedStudents = students.map(s => ({
    name: s.name,
    points: s.points,
    level: s.levelInfo.name,
    attendance: { 
        present: s.attendance.present,
        absent: s.attendance.absent,
        total: s.attendance.present + s.attendance.absent
    },
    recentBehaviors: s.behaviorLog.slice(0, 5).map(b => ({ type: b.type, points: b.points, subject: b.subject })),
    badges: s.badges.map(b => b.name),
  }));

  const prompt = `
You are an expert educational assistant AI for a platform called "Geek Room". Analyze the following JSON data for a classroom. The data represents students, their points, level, attendance, and recent behaviors (which may include a subject).

**Your Task:**
Based on the data, provide a concise report for the teacher with the following sections in Markdown format:
1.  **## Top Performers:** Identify 2-3 students who are excelling. Mention their level, points, and key positive behaviors or subjects that contribute to their success. Note if they have high attendance.
2.  **## Needs Attention:** Identify 1-2 students who might be falling behind (low points, low level, or negative behaviors). Be sensitive and constructive in your wording. Mention if their attendance is a potential issue.
3.  **## Classroom Insights:** Briefly comment on any overall class trends. Are there subjects where students are particularly engaged? Is overall attendance strong?
4.  **## Engagement Suggestions:** Provide 2-3 actionable, creative gamified ideas to boost engagement. Link them to specific subjects or to improving attendance.
5.  **## Custom Badge Idea:** Suggest one new, creative badge the teacher could award. Include a fun name, a description, and the criteria for earning it.

**Classroom Data:**
${JSON.stringify(simplifiedStudents, null, 2)}

**Output Format:**
Please provide your response in well-structured Markdown. Use '##' for main headings and bullet points for lists. Be encouraging and professional.
`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to communicate with the AI service.");
  }
}

export async function verifyAttendancePhoto(base64Image: string): Promise<{ verified: boolean; reason: string }> {
  if (!API_KEY) {
    return Promise.reject("API key is not configured.");
  }
  
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image,
    },
  };

  const textPart = {
    text: `You are an AI attendance verifier. Analyze the provided image. Your task is to determine if a student is present for class.
    - Your response MUST be in JSON format.
    - The JSON must have two fields: "verified" (boolean) and "reason" (string).
    - "verified" should be true ONLY IF the image contains BOTH a person's face AND a clear image of a 'Golden Star' badge. The star should be yellow or gold.
    - "reason" should explain the decision. Examples: "Student and Golden Star badge verified.", "Could not find a Golden Star badge.", "No person detected in the image."`
  };
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [textPart, imagePart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verified: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
          },
          required: ['verified', 'reason'],
        },
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result;
  } catch (error) {
    console.error("Error calling Gemini API for image verification:", error);
    throw new Error("Failed to communicate with the AI service for verification.");
  }
}
