import { GoogleGenAI, Type } from "@google/genai";

let apiKey = "";
try {
  apiKey = (import.meta as any).env?.VITE_GOOGLE_API_KEY || "";
} catch (e) {
  console.warn("Env vars missing.");
}

const getAiClient = () => {
    if (!apiKey) throw new Error("API Key Missing. Check .env file.");
    return new GoogleGenAI({ apiKey: apiKey });
};

const MODEL_NAME = 'gemini-2.5-flash-preview-09-2025';

// JSON çıktısını temizlemek için yardımcı fonksiyon
const safeJsonParse = (text: string) => {
  try {
    // Markdown kod bloklarını temizle
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("JSON Parse Error on text:", text);
    throw new Error("Yapay zeka geçersiz bir veri formatı döndürdü.");
  }
};

export const aiHelper = {
  // 1. NOT ÜRETME
  generateNote: async (title: string, year: string, extra: string, lang: 'tr' | 'en') => {
    try {
      const ai = getAiClient();
      const isTr = lang === 'tr';
      const prompt = `
        Sen profesyonel, motive edici ve çok donanımlı bir eğitim asistanısın. 
        Amacın, öğrencinin konuyu en verimli şekilde öğrenmesini sağlamaktır.
        
        Konu: "${title}" (Seviye: ${year}). İstekler: "${extra}".
        
        GEREKSİNİMLER:
        - Tonun profesyonel, teşvik edici ve akademik olarak tutarlı olsun.
        - Yapısal olarak önemli noktaları vurgulamak için emojileri dengeli ve profesyonel kullan (Örn: 📌, 💡, ⚡, ✅).
        - HTML formatında çıktı ver.
        - ÖNEMLİ CSS SINIFLARI: 
           .summary-box (Giriş özeti için), 
           .tip (Önemli ipuçları için), 
           .warning (Dikkat edilmesi gereken kısımlar için), 
           .quiz-box (Konu sonu 3 değerlendirme sorusu için).
        - Önemli terimleri veya tanımları şu renklerle vurgula (PDF çıktısında okunabilirlik için koyu tonlar): 
           <span style="color: #A855F7">...</span> (Mor), 
           <span style="color: #F97316">...</span> (Turuncu).
        
        Dil: ${isTr ? 'Türkçe' : 'English'}.
        Sadece HTML body içeriğini döndür.
      `;
      const response = await ai.models.generateContent({ 
        model: MODEL_NAME, 
        contents: prompt 
      });
      let html = response.text || "";
      return html.replace(/```html/g, '').replace(/```/g, '').replace(/<html>/g, '').replace(/<body>/g, '').replace(/<\/body>/g, '').replace(/<\/html>/g, '').trim();
    } catch (error) {
      console.error("AI Error", error);
      throw new Error("İçerik üretilemedi.");
    }
  },

  // 2. SOHBET
  chat: async (message: string, history: any[], currentNoteContent: string = "", lang: 'tr' | 'en') => {
    try {
      const ai = getAiClient();
      const isTr = lang === 'tr';
      const prompt = `
        Sen bir eğitim asistanısın. Yardımsever, profesyonel ve bilgilisin. 
        Şu anki not içeriği: """${currentNoteContent.substring(0, 2000)}"""
        Öğrenci sorusu: ${message}
        Dil: ${isTr ? 'Türkçe' : 'English'}.
        Yanıtların kısa, öz ve öğretici olmalı. Hafifçe emoji kullanabilirsin.
      `;
      const response = await ai.models.generateContent({ 
        model: MODEL_NAME, 
        contents: prompt 
      });
      return response.text || "Şu an yanıt veremiyorum.";
    } catch (error) {
      return "Bir bağlantı sorunu oluştu.";
    }
  },

  // 3. SINAV (Schema eklendi, hata riski sıfırlandı)
  generateExam: async (topics: string, count: number, lang: 'tr' | 'en') => {
    try {
        const ai = getAiClient();
        const isTr = lang === 'tr';
        const prompt = `${topics} konularında ${count} adet çoktan seçmeli sınav sorusu hazırla. Dil: ${isTr ? 'Türkçe' : 'English'}.`;
        
        const response = await ai.models.generateContent({ 
          model: MODEL_NAME, 
          contents: prompt, 
          config: { 
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ["id", "question", "options", "correctIndex", "explanation"]
              }
            }
          } 
        });
        return safeJsonParse(response.text || "[]");
    } catch (error) { 
      console.error("Exam Generation Error:", error);
      throw new Error("Sınav hazırlanamadı."); 
    }
  },

  // 4. FLASHCARDS (Schema eklendi)
  generateFlashcards: async (content: string, lang: 'tr' | 'en') => {
    try {
        const ai = getAiClient();
        const prompt = `Aşağıdaki metinden 8 adet flashcard üret (Soru-Cevap). Metin: ${content.substring(0, 3000)}`;
        
        const response = await ai.models.generateContent({ 
          model: MODEL_NAME, 
          contents: prompt, 
          config: { 
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING }
                },
                required: ["front", "back"]
              }
            }
          } 
        });
        return safeJsonParse(response.text || "[]");
    } catch (error) { 
      console.error("Flashcards Error:", error);
      throw new Error("Kartlar oluşturulamadı."); 
    }
  },

  // 5. ZİHİN HARİTASI
  generateMindMap: async (content: string, lang: 'tr' | 'en') => {
    if (!apiKey) return "graph TD\nA[Hata] --> B[API Key Eksik]";
    try {
      const ai = getAiClient();
      const prompt = `Mermaid.js graph TD kodu üret. Sadece kodu döndür. İçerik: ${content.substring(0, 2000)}`;
      const response = await ai.models.generateContent({ 
        model: MODEL_NAME, 
        contents: prompt 
      });
      let code = response.text || "";
      code = code.replace(/```mermaid/g, '').replace(/```/g, '');
      const graphIndex = code.indexOf('graph TD');
      return (graphIndex > -1 ? code.substring(graphIndex) : "graph TD\nA[Hata] --> B[Yeniden Dene]").trim();
    } catch (error) { return "graph TD\nA[Hata] --> B[Yeniden Dene]"; }
  },

  analyzePdf: async (base64Data: string, lang: 'tr' | 'en') => {
    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            { inlineData: { mimeType: 'application/pdf', data: base64Data } },
            { text: `Bu dökümanı profesyonel bir ders notuna dönüştür. Yapısal emojiler kullan ama aşırı fazla olmasın. Renkli vurgular ekle. HTML formatında dök. CSS: .summary-box, .tip, .warning.` }
          ]
        }
      });
      return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch (error) { throw new Error("Analiz başarısız."); }
  },
  
  summarizeText: async (text: string, lang: 'tr' | 'en' = 'tr') => {
      return aiHelper.generateNote("Video Özeti", "Genel", `Bu içeriği bir ders notu titizliğiyle özetle: ${text}`, lang);
  }
};