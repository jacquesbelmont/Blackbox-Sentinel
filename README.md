# BLACKBOX SENTINEL - Technical Documentation

**Platform:** On-Premise AI Security Platform  
**Target Infrastructure:** NVIDIA DGX  
**Primary LLM:** Llama 3.1 70B Instruct  
**Compliance:** HIPAA, SOX, Air-Gap Ready  
**Version:** 1.0 POC

---

## Executive Summary

Blackbox Sentinel is an on-premise AI security platform designed to leverage your existing NVIDIA DGX infrastructure for three critical security operations:

1. **AI Data Loss Prevention (DLP):** Real-time monitoring and sanitization of sensitive data in AI chatbot interactions
2. **SecOps Automation:** Automated threat investigation and S1QL query generation for SentinelOne
3. **Data Intelligence:** LLM-powered ETL for legacy system migration (Feith)

## System Architecture

### High-Level Overview

The system operates on a Zero-Trust architecture where sensitive data never leaves the corporate perimeter unsanitized.

1. **Frontend:** React-based Command Center (Dashboard) & Chrome Extension for interception.
2. **Backend (DGX):** Python/FastAPI services running locally.
3. **Inference:** vLLM engine serving Llama 3.1 70B on NVIDIA A100/H100 GPUs.
4. **Data Layer:** PostgreSQL (Audit Logs) and connections to Legacy (Feith) and Security (SentinelOne) systems.

## Module Breakdown

### Module 1: AI Data Loss Prevention
Monitors employee interactions with AI chatbots.
- **Interception:** Chrome Extension injects into ChatGPT/Claude DOM.
- **Analysis:** Text sent to DGX backend.
- **Detection:** Microsoft Presidio (Regex/NER) + LLM context validation.
- **Action:** Block or Sanitize (replace PII with tokens like `<SSN>`).

### Module 2: SecOps Automation
Automates SOC Level 1 tasks.
- **Input:** SentinelOne Alerts.
- **Process:** LLM generates S1QL 2.0 queries to hunt for threats.
- **Output:** Automated Investigation Report with MITRE ATT&CK mapping.

### Module 3: Data Intelligence (Feith Migration)
Migrates legacy unstructured data to modern formats.
- **Input:** Raw OCR text/XML from Feith.
- **Transformation:** LLM extracts entities, dates, and classifies documents.
- **Output:** Structured JSON loaded into target DB.

## Deployment on DGX

### Prerequisites
- NVIDIA DGX (A100/H100)
- Docker & NVIDIA Container Toolkit
- Python 3.11+

### Quick Start
1. **Clone Repo:** `git clone https://internal-git/blackbox-sentinel.git`
2. **Setup Env:** `cp feith_migrator.env.example .env`
3. **Install Deps:** `pip install -r requirements.txt`
4. **Run Demo:** `python3 wednesday_demo.py`

## Security & Compliance
- **HIPAA:** All PHI handling is logged; data is sanitized before external transmission.
- **SOX:** Immutable audit logs for financial data interactions.
- **Air-Gap:** Model weights (Llama 3.1) are stored locally; no internet required for inference.
