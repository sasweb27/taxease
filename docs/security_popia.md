# POPIA and Security

## Core principles
- Data minimization: collect only required tax data
- Purpose limitation: use data only for tax processing and support
- Security safeguards: encryption at rest/in transit, least privilege, audit logging
- Data subject rights: export/delete data on request

## App controls
- Biometric MFA via device security
- Secure storage for tokens and secrets
- Session timeout for sensitive views
- Audit log entries for access to PDFs and letters

## Supabase controls
- RLS enabled on all user tables
- Storage buckets restricted by user ownership
- Service-role only for OCR and RAG ingestion
- Regular backups with retention policy

## Operational checklist
- DPIA for OCR and AI processing
- Incident response and breach notification plan
- Vendor due diligence for OCR/LLM providers
- Logging and monitoring for abnormal access patterns
