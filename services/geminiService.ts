import { GoogleGenAI, Type } from "@google/genai";
import { DlpScanResult, ComplianceType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

/**
 * MODULE 1: AI DLP & Presidio Simulation
 */
export const analyzeTextForDlp = async (text: string, sanitize: boolean = false): Promise<DlpScanResult> => {
  try {
    const prompt = `
      You are a backend API service running Microsoft Presidio for DLP (Data Loss Prevention).
      Task: Analyze the input text for sensitive data (PII, PHI, Financial).
      
      Rules:
      1. Detect specific entities: US_SSN, EMAIL_ADDRESS, PHONE_NUMBER, CREDIT_CARD, US_PASSPORT, MEDICAL_LICENSE, IP_ADDRESS, PERSON.
      2. If 'sanitize' is requested, replace the entities with their type, e.g., "My name is <PERSON>".
      3. Return a JSON object strictly matching the schema.

      Input Text: "${text}"
      Sanitize Mode: ${sanitize}
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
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
                  end: { type: Type.NUMBER }
                }
              }
            },
            sanitized_text: { type: Type.STRING },
            riskAnalysis: { type: Type.STRING },
            complianceViolations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    const violations: ComplianceType[] = (result.complianceViolations || []).map((v: string) => {
        const up = v.toUpperCase();
        if (up.includes('HIPAA')) return ComplianceType.HIPAA;
        if (up.includes('SOX')) return ComplianceType.SOX;
        if (up.includes('GDPR')) return ComplianceType.GDPR;
        if (up.includes('PCI')) return ComplianceType.PCI;
        return ComplianceType.NONE;
    }).filter((v: ComplianceType) => v !== ComplianceType.NONE);

    return {
      has_pii: result.has_pii ?? false,
      entities: result.entities || [],
      sanitized_text: result.sanitized_text || text,
      riskAnalysis: result.riskAnalysis || "Analysis complete.",
      complianceViolations: violations
    };

  } catch (error) {
    console.error("Presidio Simulation Failed", error);
    return {
      has_pii: false,
      entities: [],
      sanitized_text: text,
      riskAnalysis: "Backend Service Error",
      complianceViolations: []
    };
  }
};

export const analyzeShadowAgentRisk = async (agentName: string, description: string): Promise<string> => {
  try {
    const prompt = `Provide a concise cybersecurity risk assessment for an AI agent named "${agentName}". Context: ${description}. Focus on supply chain attacks and data exfiltration. Keep it under 100 words.`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text || "No analysis available.";
  } catch (error) {
    return "Could not generate risk report at this time.";
  }
};

/**
 * MODULE 2: SecOps Automation (SentinelOne)
 */
export const generateS1QL = async (alertText: string): Promise<string> => {
  try {
    const prompt = `Convert this SentinelOne alert to an S1QL 2.0 query. Return ONLY the query string. Alert: "${alertText}"`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text?.trim() || 'EventType = "Process Creation"';
  } catch (e) { return 'Error generating S1QL'; }
};

export const generateMockS1Logs = async (alertText: string): Promise<string> => {
  try {
    const prompt = `Generate 2 realistic SentinelOne JSON logs for this alert: "${alertText}". Return JSON array.`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt, config: { responseMimeType: "application/json" } });
    return response.text?.trim() || '[]';
  } catch (e) { return '[]'; }
};

export const generateInvestigationReport = async (alertText: string, logs: string): Promise<string> => {
  try {
    const prompt = `Write a SOC investigation report for this alert: "${alertText}" based on these logs: ${logs}. Include Executive Summary, Findings, Verdict, and Actions.`;
    const response = await ai.models.generateContent({ model: MODEL_NAME, contents: prompt });
    return response.text || "Report generation failed.";
  } catch (e) { return "Report generation failed."; }
};

/**
 * MODULE 3: Data Intelligence (Feith Migration)
 */
export const transformFeithRecord = async (rawText: string): Promise<any> => {
  try {
    const prompt = `
      You are a Senior Data Engineer migrating a legacy "Feith" system using an NVIDIA DGX.
      
      Task: Extract structured metadata from this unstructured legacy document (OCR text).
      
      Input Text:
      "${rawText}"
      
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
      config: { 
        responseMimeType: "application/json",
        // No schema enforcement here to allow flexibility for "legacy" dirty data simulation
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("ETL Transformation Failed", error);
    return { error: "Transformation failed" };
  }
};
