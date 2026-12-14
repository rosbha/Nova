# Security Policy

## Supported Versions

Nova is currently in active development. The latest commit on the `main` branch and the newest published release are supported for security updates.

| Version | Supported |
| --- | --- |
| Latest release | Yes |
| `main` branch | Yes |
| Older releases | No, unless stated otherwise |

## Reporting a Vulnerability

Please do not report security vulnerabilities in public GitHub issues, discussions, or pull requests.

Use one of these private reporting options:

1. Open a **private vulnerability report** from the repository's **Security** tab.
2. Contact the maintainer privately through GitHub.

Include:

- A clear description of the vulnerability
- The affected component or file
- Steps to reproduce the issue
- A proof of concept if available
- The impact you believe it could have
- Suggested mitigation or remediation, if known

Please remove secrets and personal data before sharing logs or reproduction files. Do not use real user data.

## Response Targets

Because this is a community-maintained project, response times may vary. We aim to:

- Acknowledge a report within 7 days
- Investigate and reproduce the issue promptly
- Keep the reporter informed of significant updates
- Coordinate disclosure after a fix or mitigation is available

## Disclosure

Please allow reasonable time for investigation and remediation before publicly disclosing a vulnerability. Where practical, Nova will credit reporters in the security advisory unless they request anonymity.

## Security Considerations

Nova uses local SQLite storage and local application services. Users should still:

- Keep their operating system and dependencies updated
- Use full-disk encryption when handling sensitive notes
- Avoid installing untrusted builds or plugins
- Back up important local data
- Report suspicious behavior rather than sharing secrets publicly

Thank you for helping keep Nova and its users safe.