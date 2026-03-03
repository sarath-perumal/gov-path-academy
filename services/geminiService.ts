
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, StudyPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuizFromPDF = async (base64File: string, mimeType: string, numQuestions: number = 10): Promise<QuizQuestion[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64File,
              mimeType: mimeType
            }
          },
          {
            text: `Generate ${numQuestions} multiple-choice questions based on the uploaded document. Focus on core concepts likely to appear in government competitive exams. Each question must have 4 options and one correct answer index (0-3). Provide a brief explanation for each answer.`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            correctAnswer: { type: Type.INTEGER },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateStudyPlan = async (jobRole: string, durationWeeks: number): Promise<StudyPlan[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a detailed daily study schedule for ${durationWeeks} weeks for a candidate preparing for the ${jobRole} government exam. Focus on key subjects like General Studies, Quantitative Aptitude, Reasoning, and Current Affairs.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.INTEGER },
            topic: { type: Type.STRING },
            duration: { type: Type.STRING },
            tasks: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["day", "topic", "duration", "tasks"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const getJobAlerts = async (): Promise<any> => {
    const today = new Date().toLocaleDateString();
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Today is ${today}. List 12-15 of the absolute latest and most relevant government job notifications currently active in India (this month/week). Focus on high-demand exams: UPSC (IAS/IFS), SSC (CGL/CHSL/MTS), Banking (IBPS PO/Clerk, SBI), Railways (NTPC/Group D), Defense (NDA/CDS/AFCAT), and State level teaching/police jobs. For each, include the total vacancy count and precise qualification needed.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        department: { type: Type.STRING },
                        lastDate: { type: Type.STRING },
                        eligibility: { type: Type.STRING },
                        salary: { type: Type.STRING },
                        link: { type: Type.STRING },
                        postedOn: { type: Type.STRING },
                        vacancies: { type: Type.STRING, description: "Total number of posts" },
                        qualification: { type: Type.STRING, description: "Degree/Diploma/12th needed" },
                        category: { 
                          type: Type.STRING,
                          description: "Sectors: Central, State, Banking, Defense, Railway"
                        },
                        urgency: {
                          type: Type.STRING,
                          description: "High, Medium, Normal"
                        }
                    },
                    required: ["id", "title", "department", "lastDate", "eligibility", "salary", "category", "vacancies", "qualification"]
                }
            }
        }
    });
    return JSON.parse(response.text);
}
