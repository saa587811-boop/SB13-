# SB13 Graphene Shield — OWASP MASVS / MASTG

This document maps the SB13 mobile-app security review to the OWASP Mobile Application Security Verification Standard (MASVS) and the Mobile Application Security Testing Guide (MASTG).

## Scope

Use MASVS as the security requirements checklist and MASTG as the testing guide. This is an engineering checklist, not an OWASP certification or a claim that every control is implemented.

## MASVS control groups

| Group | SB13 review focus |
|---|---|
| MASVS-STORAGE | Sensitive local data, caches, temporary files, tokens, logout and account deletion |
| MASVS-CRYPTO | Approved cryptography, key generation/storage/rotation/deletion, separately verified end-to-end encryption |
| MASVS-AUTH | Server-side authorization, MFA, session expiry/revocation, account recovery |
| MASVS-NETWORK | HTTPS/TLS, certificate validation, API authentication/authorization, rate limiting |
| MASVS-PLATFORM | Android permissions, exported components, intents, deep links, file sharing, WebView bridges |
| MASVS-CODE | CodeQL, dependency review, Gitleaks, input validation, upload handling, safe error handling |
| MASVS-RESILIENCE | Release signing, production build configuration, tamper/root signals treated cautiously |
| MASVS-PRIVACY | Data minimization, consent, private media/location, retention, export and deletion |

## Additional SB13 security work

1. **Identity and sessions:** add MFA, secure recovery, session inventory, remote revocation, login alerts, and protection against credential stuffing.
2. **API and authorization:** enforce deny-by-default authorization on every private message, album, profile, post, media object, and administrative action. Test cross-account access.
3. **Secrets and supply chain:** keep secrets out of Git, rotate exposed credentials, review dependency and GitHub Actions updates, and generate an SBOM for release builds.
4. **Transport and browser security:** enforce HTTPS, secure cookies, a restrictive Content Security Policy, safe CORS rules, and security headers.
5. **Uploads and media:** validate actual file content, impose size/type limits, generate server-side names, store outside executable web paths, and apply malware scanning where supported.
6. **Abuse prevention:** rate-limit login, registration, password reset, messaging, uploads, and reports; add anti-spam and suspicious-activity alerts.
7. **Recovery and operations:** encrypt backups, test restores, keep privacy-conscious audit events, define incident response, and test account deletion.
8. **Android release hardening:** protect signing keys, disable debug flags in production, review exported components and WebView bridges, and minimize permissions.

## Required verification process

- Run the relevant MASTG tests for each MASVS requirement.
- Record test date, app version/build, device/OS version, test result, evidence, and remediation ticket.
- Treat a control as verified only after a reproducible test and review of its evidence.
- Fix findings and rerun the affected tests before release.
- Test backend/API controls separately; a mobile checklist cannot prove server security.

## Current implementation notes

The Graphene Shield UI includes a local manual checklist. Its checkboxes are stored in the browser/app web storage and are not an automated security scan. They do not prove that a control is implemented, passing, or certified. Existing CodeQL, Gitleaks, npm audit, and Dependabot workflows should be reviewed in CI and their findings triaged.

## Official references

- OWASP MASVS: https://mas.owasp.org/MASVS/
- OWASP MASTG: https://mas.owasp.org/MASTG/
- OWASP MAS Checklist: https://mas.owasp.org/MASTG/0x06-Appendix/
