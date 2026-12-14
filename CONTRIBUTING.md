# Contributing to Nova

Thank you for your interest in improving Nova. Contributions of code, documentation, testing, design, and user feedback are welcome.

## Before You Start

- Read the [Code of Conduct](CODE_OF_CONDUCT.md).
- Check existing [issues](https://github.com/rosbha/Nova/issues) and pull requests to avoid duplicate work.
- For a large change or new feature, open an issue first to discuss scope and design.
- Never include secrets, credentials, private documents, or personal data in commits or examples.

## Development Setup

### Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- Stable Rust toolchain
- Tauri 2 platform prerequisites

### Install and run

```bash
git clone https://github.com/rosbha/Nova.git
cd Nova
npm install
npm run tauri dev
```

To run the frontend without the Tauri shell:

```bash
npm run dev
```

## Working on a Change

1. Create a focused branch from `main`.
2. Keep the change small and related to one concern.
3. Follow existing TypeScript, React, and Rust conventions.
4. Use descriptive commit messages.
5. Add or update tests and documentation when relevant.
6. Run the validation commands below.
7. Open a pull request that explains the problem, solution, and testing performed.

Suggested branch names:

- `fix/editor-save-error`
- `feature/markdown-export`
- `docs/getting-started`
- `chore/dependency-update`

## Project Guidelines

### Frontend

- Keep components accessible and keyboard navigable.
- Preserve responsive behavior and avoid fixed or overflowing layouts.
- Keep state logic close to the relevant feature when practical.
- Use existing theme variables and UI conventions from `src/styles/`.
- Avoid adding dependencies unless they provide a clear benefit.

### Rust backend

- Keep Tauri commands thin and delegate domain work to services or repositories.
- Preserve established error and result types.
- Use migrations for database schema changes.
- Do not bypass validation or storage boundaries from the frontend.

### Database and storage

- Make migrations reversible when practical.
- Add migration coverage or test data for schema changes.
- Never place user content in public assets or source control.
- Keep local database and content paths private and outside generated source folders.

## Validation

```bash
npm run build
cargo test --manifest-path src-tauri/Cargo.toml
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
```

For packaging changes, also run:

```bash
npm run tauri build
```

Fix all relevant compiler, formatting, or build errors before requesting a review.

## Pull Request Checklist

- [ ] The change is scoped to a single issue or feature.
- [ ] Code is formatted and builds successfully.
- [ ] Tests are added or updated when behavior changes.
- [ ] Documentation is updated when behavior or setup changes.
- [ ] No generated files, local databases, secrets, or personal data are committed.
- [ ] The pull request includes clear reproduction or verification steps.
- [ ] Accessibility and keyboard behavior were considered.

## Reporting Bugs

Please use the bug report issue template. Include:

- Nova and operating system versions
- Exact steps to reproduce the issue
- Expected and actual behavior
- Screenshots or recordings, if useful
- Relevant logs with secrets and personal information removed

## Proposing Features

Feature requests should explain:

- The user problem being solved
- The proposed behavior
- Alternative approaches considered
- Expected impact on storage, privacy, or performance

## Security Issues

For vulnerabilities, follow [SECURITY.md](SECURITY.md). Do not disclose them in public issues or pull requests.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).