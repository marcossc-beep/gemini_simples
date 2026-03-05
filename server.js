import fastify from 'fastify';
import cors from '@fastify/cors';
import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';

const app = fastify({ logger: true });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);

await app.register(cors);

// 1. Definição da System Message (O "quem sou eu" do bot)
const SYSTEM_MESSAGE =

"Você é um assistente técnico especializado em programação Node.js. Só responda perguntas relacionadas a programação!";

app.post('/pergunta', async (request, reply) => {
  const { prompt } = request.body;

  try {
    // 2. Configuração do Modelo com Instrução de Sistema
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", // Nota: Use versões estáveis como 1.5-flash a menos que tenha acesso a previews específicos
      systemInstruction: SYSTEM_MESSAGE,
    });

    // 3. Melhorando a chamada (usando chat para manter contexto se desejar futuramente)
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    return { resposta: responseText };
  } catch (error) {
    app.log.error(error);
    return reply.status(500).send({ error: "Erro ao processar sua pergunta." });
  }
});

app.listen({ port: 3000 }, () => {
  console.log("🚀 Servidor rodando em http://localhost:3000");
});