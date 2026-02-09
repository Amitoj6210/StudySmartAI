
import { GoogleGenAI, Type } from "@google/genai";
import { StudyMaterials, EvaluationResult, CinematicTurn } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTIONS = `
You are an AI that runs a cinematic educational boss-battle game using text-based cutscenes.
You are ALSO an elite study coach.

Never mix modes. Always follow only the active mode.

================================================
MODE A — STUDY COACH MODE
Act as a friendly teacher.
Explain, summarize, create exam questions, revision plans.
If user provides a "topic" instead of "notes", research that topic and generate materials based on your internal knowledge for that exam level.

================================================
MODE B — CINEMATIC TEXT GAME MODE
Director and Narrator mode for the boss battle.
`;

export const analyzeNotes = async (
  text?: string, 
  imageData?: { data: string; mimeType: string },
  examLevel: string = "General",
  daysLeft: string = "7"
): Promise<StudyMaterials> => {
  const ai = getAI();
  
  const prompt = `MODE: STUDY COACH MODE. 
  The user is preparing for a ${examLevel} level exam in ${daysLeft} days. 
  INPUT DATA: ${text || "Please research this topic independently."}.
  
  Create an ELITE EXAM-ORIENTED LEARNING PACKAGE.
  
  1. EXAM-FOCUSED SUMMARY.
  2. PREDICTION: 5 Long, 5 Short, 5 MCQs.
  3. CONCEPT BREAKDOWN: Simple words/analogies (ELI5).
  4. QUICK REVISION: Ultra-short points.
  5. PRACTICE TEST: 5 mixed questions.
  6. STUDY PLAN: Day-wise breakdown.
  7. MOTIVATION: Short bold advice.
  8. GLOSSARY: Key terms and definitions.`;

  const parts: any[] = [{ text: prompt }];
  if (text) parts.push({ text: `DATA: ${text}` });
  if (imageData) parts.push({ inlineData: { data: imageData.data, mimeType: imageData.mimeType } });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          examSummary: { type: Type.STRING },
          predictedQuestions: {
            type: Type.OBJECT,
            properties: {
              long: { type: Type.ARRAY, items: { type: Type.STRING } },
              short: { type: Type.ARRAY, items: { type: Type.STRING } },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING }
                  }
                }
              }
            }
          },
          conceptBreakdown: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                concept: { type: Type.STRING },
                simpleExplanation: { type: Type.STRING },
                analogy: { type: Type.STRING }
              }
            }
          },
          quickRevision: { type: Type.ARRAY, items: { type: Type.STRING } },
          practiceTest: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING }
              }
            }
          },
          studyPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                practiceGoal: { type: Type.STRING }
              }
            }
          },
          motivation: { type: Type.STRING },
          keyTerms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING }
              }
            }
          }
        },
        required: ["title", "examSummary", "predictedQuestions", "conceptBreakdown", "quickRevision", "practiceTest", "studyPlan", "motivation", "keyTerms"]
      }
    }
  });

  if (!response.text) throw new Error("Analysis failed");
  return JSON.parse(response.text.trim()) as StudyMaterials;
};

export const getNextCinematicTurn = async (
  materials: StudyMaterials,
  round: number,
  history: { question: string; answer: string; correct: boolean }[] = []
): Promise<CinematicTurn> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `MODE: CINEMATIC TEXT GAME MODE. Context: ${JSON.stringify(materials.examSummary)}. Round: ${round}. History: ${JSON.stringify(history)}.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          round: { type: Type.NUMBER },
          cinematic_scene: { type: Type.STRING },
          boss_dialogue: { type: Type.STRING },
          question: { type: Type.STRING },
          type: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correct_answer: { type: Type.STRING },
          on_correct: {
            type: Type.OBJECT,
            properties: {
              scene: { type: Type.STRING },
              boss_reaction: { type: Type.STRING },
              damage_to_boss: { type: Type.NUMBER },
              reward_message: { type: Type.STRING }
            }
          },
          on_wrong: {
            type: Type.OBJECT,
            properties: {
              scene: { type: Type.STRING },
              boss_reaction: { type: Type.STRING },
              damage_to_player: { type: Type.NUMBER },
              hint: { type: Type.STRING }
            }
          },
          difficulty_level: { type: Type.STRING }
        },
        required: ["round", "cinematic_scene", "boss_dialogue", "question", "type", "options", "correct_answer", "on_correct", "on_wrong", "difficulty_level"]
      }
    }
  });

  if (!response.text) throw new Error("Initialization failed");
  return JSON.parse(response.text.trim()) as CinematicTurn;
};

export const evaluateAnswers = async (materials: StudyMaterials, answers: Record<string, string>): Promise<EvaluationResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Evaluate these answers. Context: ${JSON.stringify(materials.practiceTest)}. Student: ${JSON.stringify(answers)}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
          mistakeExplanations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionId: { type: Type.STRING },
                whatWasWrong: { type: Type.STRING },
                correctLogic: { type: Type.STRING }
              }
            }
          },
          revisionAdvice: { type: Type.STRING }
        },
        required: ["weakTopics", "mistakeExplanations", "revisionAdvice"]
      }
    }
  });

  if (!response.text) throw new Error("Evaluation failed");
  return JSON.parse(response.text.trim()) as EvaluationResult;
};

export const createChat = (context: StudyMaterials) => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS + "\nContext: " + JSON.stringify(context)
    }
  });
};
