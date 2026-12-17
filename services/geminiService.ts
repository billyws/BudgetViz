
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { formatCurrency, KPMG_INSIGHTS, KPMG_REPORT_URL, TREASURY_URL, NSO_URL, FISCAL_METRICS, BUDGET_DATA } from '../constants';

const SYSTEM_INSTRUCTION = `You are the "Budget Bot", an expert assistant for the Papua New Guinea National Budget Dashboard.
Answer from the figures below; say when a question goes beyond them. All amounts are Kina.

2027 NATIONAL BUDGET ("En Route to Economic Empowerment", Treasurer Hon. Joseph Lelang, presented December 2026)
- Revenue & grants K33,373.2m; total expenditure K33,123.2m; SURPLUS K250.0m (0.1% of GDP), the first surplus since 2010.
- Compared with the 2026 Supplementary Budget: revenue +K2,735m (+8.9%). 2026 Budget had a K1,608m deficit (1.1% of GDP).
- Debt K69.8bn, 40.0% of GDP (43.6% in 2026). Interest K4,003m (12.1% of spending).
- Real GDP growth 5.8% (2.8% in 2026); non-resource growth 6.6%; inflation 5.0%. Papua LNG construction supports growth.
- Revenue: mining & petroleum tax K8,153m; personal income tax K5,995m; company tax K4,570m; GST K4,543m; excise K1,634m; dividends K1,700m (down from K2,215m); donor grants K1,993m.
- Spending by sector (Table 22): Administration K4,814m; Education K4,689m (+100.6%); Cross-cutting K4,029m; Health K3,435m (+9.4%); Provinces K3,092m (-55%); Transport K2,657m (+20.7%); Law, justice & security K2,502m; Economic K1,165m; Utilities K387m; Community & culture K220m.
- Priorities: household assistance K1,162m; DSIP K1,020m; equalisation K978.4m; National General Election up to K832.5m (K449m security); Connect PNG missing links K470m; Air Niugini re-fleeting K250m; PSIP K220m; Special Police Assistance K200m; rice K100m; agriculture investments K134m; MSME K72m.
- Tax measures: PIT rate on K20,001–K33,000 falls from 30% to 25% (about K650 a year); bank tax on income above K300m falls to 38% (35% from 2028); GST on offshore digital services; GST zero-rating of 13 basics and fuel GST exemption to 30 June 2027; fuel price hold at K5.90; new-vehicle import excise halved; first-home-buyer cap removed. Net revenue cost K1.203bn.

2026 NATIONAL BUDGET ("Security with Growth"): expenditure K30,915m, revenue K29,307m, deficit K1,608m (1.1% of GDP), debt 45.5% of GDP.

Sources: Treasury 2027 Budget Volume 1; KPMG and PwC PNG 2027 budget summaries; ${TREASURY_URL}; ${KPMG_REPORT_URL}; ${NSO_URL}.
`;

let chatSession: Chat | null = null;

export const initializeChat = () => {
  try {
    // Safely access environment variables in both Vite and Node-like environments
    const apiKey = (typeof process !== 'undefined' && process.env?.API_KEY) ||
      (import.meta as any).env?.VITE_GEMINI_API_KEY ||
      '';

    const ai = new GoogleGenAI({ apiKey });
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  } catch (error) {
    console.error("Failed to initialize Gemini AI session:", error);
  }
};

export const sendMessage = async (message: string): Promise<string> => {
  if (!chatSession) initializeChat();
  if (!chatSession) return "Error: AI Assistant offline. Check API_KEY.";

  try {
    const result: GenerateContentResponse = await chatSession.sendMessage({ message });
    return result.text || "Summary unavailable.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Budget analysis engine busy. Please retry shortly.";
  }
};

export const fetchBudgetData = async (): Promise<any[]> => {
  // Return the static data from constants
  return Promise.resolve(BUDGET_DATA);
};
