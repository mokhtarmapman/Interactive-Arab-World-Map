/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initialize Gemini client to prevent startup crash if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please set it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

app.use(express.json());

// API: Fetch AI Country Secrets for children
app.get('/api/country-secrets', async (req, res) => {
  const { country } = req.query;
  if (!country || typeof country !== 'string') {
    return res.status(400).json({ error: 'اسم الدولة مطلوب' });
  }

  try {
    const ai = getAiClient();
    
    const prompt = `أنت معلم جغرافيا مبدع ومحبوب للأطفال والطلاب. 
قدم تفاصيل تعليمية مشوقة جداً للأطفال والمبتدئين حول دولة: "${country}".
يجب أن تركز إجابتك على تبسيط المعلومات وإثارة فضول وشغف التلاميذ بحب التعلم الجغرافي.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `أنت خبير تعليمي ومصمم مناهج جغرافيا ممتعة للأطفال في الوطن العربي. 
أجب باللغة العربية الفصحى البسيطة والمحفزة فقط وبشكل دقيق ومبسط للغاية.
قم بصياغة استجابتك بأسلوب مبهج للأطفال ومليء بالشغف.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dish: { 
              type: Type.STRING, 
              description: 'اسم الأكلة الشعبية أو الحلوى الأكثر شهرة في هذه الدولة مع وصف حسي لذيذ ومبسط وممتع للأطفال (سطر واحد فقط، لا يتجاوز 25 كلمة).' 
            },
            landmark: { 
              type: Type.STRING, 
              description: 'أشهر معلم سياحي، أثري، طبيعي، أو حديث في هذه الدولة مع وصف تاريخي أو جغرافي مبسط بأسلوب شيق ومغامر (سطر واحد فقط، لا يتجاوز 25 كلمة).' 
            },
            story: { 
              type: Type.STRING, 
              description: 'حكاية تاريخية ملهمة، قصة جغرافية، أو معلومة أسطورية حقيقية مثيرة للاهتمام بأسلوب سرد قصصي ممتع للأطفال حول هذه الدولة (سطرين أو ثلاثة أسطر كحد أقصى).' 
            },
            riddle: { 
              type: Type.STRING, 
              description: 'لغز جغرافي طريف وذكي حول هذه الدولة (مثلاً يتحدث بصيغة المتكلم "أنا دولة...") دون ذكر اسم الدولة في نص اللغز، ليقوم الطالب بالتفكير والحل (سطر واحد مشوق).' 
            },
          },
          required: ['dish', 'landmark', 'story', 'riddle'],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsedSecrets = JSON.parse(responseText.trim());
    return res.json(parsedSecrets);
  } catch (error: any) {
    console.error('Error in /api/country-secrets:', error);
    return res.status(500).json({ 
      error: 'عذراً، حدث خطأ أثناء تشغيل مستشار الجغرافيا بالذكاء الاصطناعي.',
      details: error.message 
    });
  }
});

// Configure Vite or Serve static files
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
