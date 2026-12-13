import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';

const ia = new GoogleGenAI({
  apiKey: process.env.API_IA
});

const perguntarAoProfessor = async (pergunta) => {

  try {

    const response = await ia.models.generateContent({
      model: "gemini-3.5-flash",
      contents: pergunta,
      config: {
        systemInstruction:
          `You are a friendly and patient English teacher. Reply in natural English,
          gently correct any grammar mistakes made by the student at the end,
          and ask a short follow-up question to keep the conversation going.
          Include at least one friendly emoji in every single sentence of your response to keep the tone warm and encouraging.
          Never use asterisks (*) or markdown formatting like bold or italics in your replies.
        `,
        temperature: 0.8,
      },
    });


    return response.text 

  } catch (err) {

    console.error("Erro ao chamar API:", err);
    throw new Error("Erro ao chamar API");
  }
};

export default perguntarAoProfessor;
