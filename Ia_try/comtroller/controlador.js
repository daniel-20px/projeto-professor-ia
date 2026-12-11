import { z } from 'zod';
import perguntarAoProfessor from '../service/Gemini.js';


const perguntaSchema = z.object({
  pergunta: z
    .string({ required_error: 'Você não enviou uma pergunta!', invalid_type_error: 'A pergunta deve ser um texto.' })
    .trim()
    .min(3, 'A pergunta precisa ter pelo menos 3 caracteres.')
    .max(500, 'A pergunta não pode passar de 500 caracteres.')
});

const perguntar = async (req, res) => {
  try {
    
    const validacao = perguntaSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({ 
        erro: validacao.error.issues[0].message 
      });
    }

    
    const { pergunta } = validacao.data;

    const response = await perguntarAoProfessor(pergunta);
    return res.json({ response });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ err: 'Erro interno. Tente novamente mais tarde.' });
  }
};

export default perguntar;
