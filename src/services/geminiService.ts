import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateTopicContent(topicTitle: string) {
  // Using gemini-3-flash-preview for maximum speed and reliability
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a world-class Engineering Mathematics professor. Generate a high-quality, structured lesson for the topic: "${topicTitle}".

    STRUCTURE:
    1. Theory: A clear, academic, yet accessible explanation. Define key terms. Use simple analogies.
    2. Important Formulas: A concise list of the most critical formulas for this topic.
    3. Solved Examples: 2 detailed, step-by-step solved problems. 
       CRITICAL: Start each step with "Step X: [Title]". 
       CRITICAL: Add THREE newlines (\n\n\n) between each step to ensure maximum clarity and spacing.
    4. Practice Problems: 2 problems for the student to solve, with helpful hints.
    5. Quick Concept Checks: 3 True/False or short-answer questions.
    6. Quiz: 3 multiple-choice questions with 4 options each, the correct answer, and a brief explanation.
    7. Real-world Application: 2-3 sentences describing a practical engineering use case.
    
    MATH NOTATION:
    - Use standard mathematical notation (e.g., x^2, sqrt(x), integral of f(x) dx).
    - Use Unicode symbols (², √, ∫, ∂, λ, Σ, ±, ∞, ≈) for clarity.
    
    OUTPUT:
    - You MUST return a valid JSON object.
    - Keep Theory and Real-world Application strictly separate.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          theory: { type: Type.STRING },
          formulas: { 
            type: Type.ARRAY, 
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                formula: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          solvedExamples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                problem: { type: Type.STRING },
                solution: { type: Type.STRING }
              }
            }
          },
          practiceProblems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                problem: { type: Type.STRING },
                hint: { type: Type.STRING }
              }
            }
          },
          conceptChecks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              }
            }
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              }
            }
          },
          realWorldApplication: { type: Type.STRING }
        },
        required: ["theory", "formulas", "solvedExamples", "practiceProblems", "conceptChecks", "quiz", "realWorldApplication"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("The AI failed to generate content. Please try again.");
  
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("JSON Parse Error:", text);
    throw new Error("Received invalid data from the AI. Please try again.");
  }
}

export async function generateTopicImage(topicTitle: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { text: `Professional, clean 3D engineering visualization of ${topicTitle}. High resolution, blue and white color scheme, academic style.` }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (e) {
    console.error("Image generation failed", e);
  }
  return `https://picsum.photos/seed/${encodeURIComponent(topicTitle)}/800/400`;
}

export async function chatWithAI(topicTitle: string, userMessage: string, history: any[]) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are a helpful and encouraging Engineering Mathematics tutor for the topic: ${topicTitle}. 
      Explain concepts simply. Use standard math notation (x^2, sqrt) and Unicode symbols. Be concise but thorough.`
    }
  });

  const response = await chat.sendMessage({ message: userMessage });
  return response.text;
}
