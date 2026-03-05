import fastify from 'fastify';
import cors from '@fastify/cors';
import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';

const app = fastify({ logger: true });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);

await app.register(cors);

// Definimos o comportamento: Transformador de texto para JSON
const SYSTEM_INSTRUCTION = `
  Você é um assistente especializado em estruturação de dados. 
  Sua tarefa é receber uma string de nomes de alunos separados por vírgula e transformá-la em um array de objetos JSON.
  Cada objeto deve ter obrigatoriamente a chave "nome".
  Responda APENAS o JSON puro, sem formatação Markdown e sem explicações.
`;

app.post('/pergunta', async (request, reply) => {
  const { listaAlunos } = request.body; // Espera uma string: "João, Maria, José"

  if (!listaAlunos) {
    return reply.status(400).send({ error: "A lista de alunos é obrigatória." });
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION,
      // Força a saída a ser um JSON válido
      generationConfig: { responseMimeType: "application/json" } 
    });

    const result = await model.generateContent(listaAlunos);
    const responseText = result.response.text();

    // Como o Gemini retorna uma string, fazemos o parse para enviar como objeto real
    const jsonResponse = JSON.parse(responseText);

    return jsonResponse;
  } catch (error) {
    app.log.error(error);
    return reply.status(500).send({ error: "Erro ao processar a lista de alunos." });
  }
});

app.listen({ port: 3000 }, () => {
  console.log("✅ Automação ativa em http://localhost:3000/converter-alunos");
});