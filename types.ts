export enum ComplianceType {
  HIPAA = 'HIPAA',
  SOX = 'SOX',
  GDPR = 'GDPR',
  PCI = 'PCI',
  NONE = 'NONE',
}

export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  SAFE = 'SAFE',
}

export interface ShadowAgent {
  id: string;
  name: string;
  source: string;
  detectedAt: string;
  riskLevel: RiskLevel;
  status: 'Active' | 'Quarantined' | 'Approved';
  description: string;
  installedEndpoints: number;
}

export interface PresidioEntity {
  type: string;
  text: string;
  score: number;
  start: number;
  end: number;
}

export interface DlpScanResult {
  has_pii: boolean;
  entities: PresidioEntity[];
  sanitized_text: string;
  riskAnalysis: string;
  complianceViolations: ComplianceType[];
}

export interface FeithStructuredData {
  document_type: string;
  feith_id: string;
  date: string;
  entities: string[];
  pii_detected: boolean;
  confidence_score: number;
  summary: string;
}

export interface FeithRecord {
  id: string;
  raw_content: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
  structured_data?: FeithStructuredData;
  confidence?: number;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  AGENT_SCANNER = 'AGENT_SCANNER',
  DLP_SANDBOX = 'DLP_SANDBOX',
  ARCHITECTURE = 'ARCHITECTURE',
  EXTENSION_SETUP = 'EXTENSION_SETUP',
  AUTO_INVESTIGATOR = 'AUTO_INVESTIGATOR',
  FEITH_MIGRATION = 'FEITH_MIGRATION',
  SETUP_GUIDE = 'SETUP_GUIDE',
}
