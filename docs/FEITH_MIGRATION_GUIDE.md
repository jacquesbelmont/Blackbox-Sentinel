# Feith Data Migration Tool

## Quick Start Guide for Wednesday Demo

### Prerequisites

1. **DGX Access:** `ssh brandon@dgx-server.internal`
2. **Python Environment:** Python 3.11+
3. **vLLM Server:** Ensure `curl http://localhost:8080/v1/models` returns the model list.

### Installation

1. Create directory: `mkdir -p /opt/blackbox-sentinel/feith-migration`
2. Upload `feith_migrator.py` and `.env`
3. Install dependencies: `pip install sqlalchemy cx_oracle psycopg2-binary httpx python-dotenv`

### Usage

**Option 1: Full Migration**

```bash
python3 feith_migrator.py
```

**Option 2: Wednesday Demo Script**

```bash
python3 wednesday_demo.py
```

### Understanding the Output

| Score     | Status        | Action                       |
| --------- | ------------- | ---------------------------- |
| ≥ 0.9     | Auto-Approved | Loaded directly to target    |
| 0.7 - 0.9 | Manual Review | Flagged for human validation |
| < 0.7     | Rejected      | Re-processed or manual entry |
