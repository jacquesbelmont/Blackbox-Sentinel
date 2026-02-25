import { GoogleGenAI, Type } from '@google/genai';
import { DlpScanResult, ComplianceType, FeithStructuredData } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('VITE_GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.');
}

const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-3-flash-preview';

const sanitizeInput = (text: string): string => text.replace(/"/g, '\\"').slice(0, 4000);

/**
 * MODULE 1: AI DLP & Presidio Simulation
 */
export const analyzeTextForDlp = async (
  text: string,
  sanitize: boolean = false
): Promise<DlpScanResult> => {
  try {
    const safeText = sanitizeInput(text);
    const prompt = `
      You are a backend API service running Microsoft Presidio for DLP (Data Loss Prevention).
      Task: Analyze the input text for sensitive data (PII, PHI, Financial).

      Rules:
      1. Detect specific entities: US_SSN, EMAIL_ADDRESS, PHONE_NUMBER, CREDIT_CARD, US_PASSPORT, MEDICAL_LICENSE, IP_ADDRESS, PERSON.
      2. If 'sanitize' is requested, replace the entities with their type, e.g., "My name is <PERSON>".
      3. Return a JSON object strictly matching the schema.

      Input Text: "${safeText}"
      Sanitize Mode: ${sanitize}
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            has_pii: { type: Type.BOOLEAN },
            entities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  text: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  start: { type: Type.NUMBER },
                  end: { type: Type.NUMBER },
                },
              },
            },
            sanitized_text: { type: Type.STRING },
            riskAnalysis: { type: Type.STRING },
            complianceViolations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const result: Record<string, unknown> = JSON.parse(response.text || '{}');
    const violations: ComplianceType[] = ((result.complianceViolations as string[]) || [])
      .map((v) => {
        const up = v.toUpperCase();
        if (up.includes('HIPAA')) return ComplianceType.HIPAA;
        if (up.includes('SOX')) return ComplianceType.SOX;
        if (up.includes('GDPR')) return ComplianceType.GDPR;
        if (up.includes('PCI')) return ComplianceType.PCI;
        return ComplianceType.NONE;
      })
      .filter((v) => v !== ComplianceType.NONE);

    return {
      has_pii: (result.has_pii as boolean) ?? false,
      entities: (result.entities as DlpScanResult['entities']) || [],
      sanitized_text: (result.sanitized_text as string) || text,
      riskAnalysis: (result.riskAnalysis as string) || 'Analysis complete.',
      complianceViolations: violations,
    };
  } catch (error) {
    console.error(
      '[DLP] Analysis failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return {
      has_pii: false,
      entities: [],
      sanitized_text: text,
      riskAnalysis: 'Service temporarily unavailable.',
      complianceViolations: [],
    };
  }
};

export const analyzeShadowAgentRisk = async (
  agentName: string,
  description: string
): Promise<string> => {
  try {
    const safeName = sanitizeInput(agentName);
    const safeDesc = sanitizeInput(description);
    const prompt = `Provide a concise cybersecurity risk assessment for an AI agent named "${safeName}". Context: ${safeDesc}. Focus on supply chain attacks and data exfiltration. Keep it under 100 words.`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text || 'No analysis available.';
  } catch (error) {
    console.error(
      '[ShadowAI] Risk analysis failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return 'Could not generate risk report at this time.';
  }
};

/**
 * MODULE 2: SecOps Automation (SentinelOne)
 */
export const generateS1QL = async (alertText: string): Promise<string> => {
  try {
    const safeAlert = sanitizeInput(alertText);
    const prompt = `Convert this SentinelOne alert to an S1QL 2.0 query. Return ONLY the query string. Alert: "${safeAlert}"`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text?.trim() || 'EventType = "Process Creation"';
  } catch (e) {
    console.error(
      '[SecOps] S1QL generation failed:',
      e instanceof Error ? e.message : 'Unknown error'
    );
    return 'Error generating S1QL';
  }
};

export const generateMockS1Logs = async (alertText: string): Promise<string> => {
  try {
    const safeAlert = sanitizeInput(alertText);
    const prompt = `Generate 2 realistic SentinelOne JSON logs for this alert: "${safeAlert}". Return JSON array.`;
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    return response.text?.trim() || '[]';
  } catch (e) {
    console.error(
      '[SecOps] Log generation failed:',
      e instanceof Error ? e.message : 'Unknown error'
    );
    return '[]';
  }
};

export const generateInvestigationReport = async (
  alertText: string,
  logs: string
): Promise<string> => {
  try {
    const safeAlert = sanitizeInput(alertText);
    const prompt = `Write a SOC investigation report for this alert: "${safeAlert}" based on these logs: ${logs.slice(0, 2000)}. Include Executive Summary, Findings, Verdict, and Actions.`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text || 'Report generation failed.';
  } catch (e) {
    console.error(
      '[SecOps] Report generation failed:',
      e instanceof Error ? e.message : 'Unknown error'
    );
    return 'Report generation failed.';
  }
};

/**
 * MODULE 3: Data Intelligence (Feith Migration)
 */
export const transformFeithRecord = async (rawText: string): Promise<FeithStructuredData> => {
  try {
    const safeText = sanitizeInput(rawText);
    const prompt = `
      You are a Senior Data Engineer migrating a legacy "Feith" system using an NVIDIA DGX.

      Task: Extract structured metadata from this unstructured legacy document (OCR text).

      Input Text:
      "${safeText}"

      Return a strict JSON object with these fields:
      - document_type (Invoice, Contract, Medical Record, HR)
      - feith_id (Generate a legacy looking ID if not found)
      - date (Normalized YYYY-MM-DD)
      - entities (Array of names/companies involved)
      - pii_detected (Boolean)
      - confidence_score (0.0 to 1.0)
      - summary (One sentence summary)
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    return JSON.parse(response.text || '{}') as FeithStructuredData;
  } catch (error) {
    console.error(
      '[Feith] ETL transformation failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return {
      document_type: 'Unknown',
      feith_id: 'ERR-000',
      date: '',
      entities: [],
      pii_detected: false,
      confidence_score: 0,
      summary: 'Transformation failed.',
    };
  }
};
