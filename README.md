# Blackbox Sentinel | AI Security & Data Governance

**Security-oriented prototype exploring AI usage visibility, data protection and investigation workflows.**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)

## Overview

Blackbox Sentinel explores the security and governance challenges introduced by AI adoption: unauthorized AI tools, sensitive data handling and security alert triage. The repository includes a TypeScript/Vite interface, service components, Python migration utilities and demonstration scripts.

## Design objectives

- Explore AI usage inventories and risk visibility.
- Investigate data loss prevention and sensitive-data classification workflows.
- Support analyst review of security alerts and contextual evidence.
- Evaluate controlled data migration and demonstration scenarios.

These are project objectives, not verified guarantees of network monitoring, incident prevention or regulatory compliance.

## Repository structure

| Path | Purpose |
|---|---|
| `App.tsx`, `components/` | User interface |
| `services/` | Supporting service components |
| `docs/` | Project documentation |
| `feith_migration_dgx/`, `feith_migrator.py` | Migration-related utilities |
| `wednesday_demo.py` | Demonstration script |
| `package.json` | Frontend scripts and dependencies |

## Local review

```bash
npm ci
npm run
```

Use the scripts listed by npm and review environment templates before running integrations. Work only with authorized systems and synthetic or approved data. Do not expose credentials, customer records or security logs.

## Evidence and limitations

No measured reduction in detection time, validated production deployment or compliance certification is established by this README. Earlier illustrative performance targets are not verified outcomes. Review implementation and tests before using this software for security-sensitive work.

## License

The earlier README included an MIT badge, but a corresponding repository license file was not found in the reviewed root. Licensing requires confirmation before redistribution.

[Author: Jacques Belmont](https://github.com/jacquesbelmont)
