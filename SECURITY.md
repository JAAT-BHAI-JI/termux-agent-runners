# Security Policy

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories rather than opening a public issue.

## Secrets & Tokens

- `antigravity/agy-kimi` requires `AGY_LLM_GATEWAY_API_KEY` to be set in your environment. Never commit API keys to this repository.
- `opencode/opencode` defaults `OPENCODE_PASSWORD` to `opencode-local` for localhost-only use; override `OPENCODE_PASSWORD` in your environment if exposing beyond loopback.
