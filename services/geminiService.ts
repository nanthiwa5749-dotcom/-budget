import { GoogleGenAI, Type } from "@google/genai";
import { BudgetData } from "../types";

// Helper to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove Data URI prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = error => reject(error);
  });
};

export const analyzeBudgetDocument = async (file: File): Promise<BudgetData[]> => {
  // Use import.meta.env for Vite
  const apiKey = import.meta.env.VITE_API_KEY;
  if (!apiKey) {
    throw new Error("ไม่พบ API Key กรุณาตั้งค่า Environment Variable: VITE_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey });
  const base64Data = await fileToBase64(file);

  // Determine mimeType
  const mimeType = file.type;

  const prompt = `
    Analyze the provided budget document (image or PDF).
    Extract a list of departments/units, their allocated operating budget (งบทำการ/งบประมาณที่ได้รับ), and the amount actually disbursed/spent (เบิกจ่ายจริง).
    
    Rules:
    1. If the document is in Thai, translate department names to English or keep them in Thai if clear.
    2. Extract numerical values carefully. Remove commas or currency symbols.
    3. Return ONLY a JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              department: { type: Type.STRING, description: "Name of the department or unit" },
              budget_allocated: { type: Type.NUMBER, description: "Total allocated budget" },
              budget_spent: { type: Type.NUMBER, description: "Total amount spent/disbursed" }
            },
            required: ["department", "budget_allocated", "budget_spent"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as BudgetData[];
      return data;
    } else {
      throw new Error("No data returned from Gemini");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("ไม่สามารถวิเคราะห์เอกสารได้ โปรดตรวจสอบความชัดเจนของไฟล์ หรือลองใหม่อีกครั้ง");
  }
};