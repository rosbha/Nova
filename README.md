
<p align="center">
  <img src="src/assets/icon.png" alt="Nova logo" width="96" height="96" style="border-radius:50%; object-fit:cover;">
</p>
<h4 align="center">Nova. Your ideas. Organized locally</h4>
<p align="center">
  <strong>A local-first knowledge and creative workspace for notes, documents, collections, and visual thinking.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green.svg?style=flat-square"></a>
  <a href="https://github.com/rosbha/Nova/issues"><img alt="GitHub issues" src="https://img.shields.io/github/issues/rosbha/Nova?style=flat-square"></a>
  <a href="https://github.com/rosbha/Nova/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/rosbha/Nova?style=flat-square"></a>
</p>

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Development](#development)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Security](#security)
- [Community](#community)
- [License](#license)

## Overview

Nova is a desktop knowledge workspace built with Tauri, React, TypeScript, and Rust. It combines rich document editing, Markdown, collections, favorites, search, trash, and an interactive whiteboard in a local-first experience.

Data is stored locally in a SQLite database, while document and whiteboard content is managed by the application services. Nova is intended to keep your knowledge close to you while providing a fast, focused interface.

## Features

- Rich document editor with tables, lists, links, code blocks, images, and text formatting
- Markdown editing and preview support
- Interactive whiteboards with nodes and connectors
- Collections for organizing related work
- Search across your workspace
- Favorites and recent items
- Trash and document recovery workflow
- Local SQLite storage for core metadata
- Cross-platform desktop packaging through Tauri
- Custom desktop title bar and accessible navigation controls

## Screenshots

<table>
  <tr>
    <td><img src="src/assets/screen1.png" alt="Nova dashboard" width="360"></td>
    <td><img src="src/assets/screen2.png" alt="Nova document editor" width="360"></td>
  </tr>
  <tr>
    <td><img src="src/assets/screen3.png" alt="Nova Markdown editor and preview" width="360"></td>
    <td><img src="src/assets/screen4.png" alt="Nova whiteboard" width="360"></td>
  </tr>
</table>

## Getting Started

### Prerequisites

Install the tools required for Tauri development:

- [Node.js](https://nodejs.org/) 20.19 or newer
- [npm](https://www.npmjs.com/) 10 or newer
- [Rust](https://rustup.rs/) stable toolchain
- Tauri 2 system dependencies for [Linux](https://v2.tauri.app/start/prerequisites/#linux), [macOS](https://v2.tauri.app/start/prerequisites/#macos), or [Windows](https://v2.tauri.app/start/prerequisites/#windows)

On Linux, you will also need packages commonly used by Tauri and WebKitGTK, such as build tools, GTK 4, WebKitGTK 4.1, and `librsvg2-dev`. Follow the official Tauri prerequisites for your distribution.

### Run from source

```bash
git clone https://github.com/rosbha/Nova.git
cd Nova
npm install
npm run tauri dev
```

### Frontend-only development

```bash
npm run dev
```

The Vite development server runs at `http://localhost:1420`.

### Production build

```bash
npm run build
npm run tauri build
```

The web build is written to `dist/`. Tauri platform installers and bundles are generated in `src-tauri/target/release/bundle/`.

## Development

- Frontend: React, TypeScript, Vite, Zustand, TipTap, and React Flow
- Desktop shell: Tauri 2 and Rust
- Database: SQLite with SQLx migrations
- Package manager: npm

Useful commands:

```bash
npm run dev          # Start the Vite frontend
npm run build        # Type-check and build the frontend
npm run tauri dev    # Run the complete desktop application
npm run tauri build  # Create release bundles
cargo test --manifest-path src-tauri/Cargo.toml
```

Before opening a pull request, verify the frontend build and run the Rust test suite where applicable.

## Project Structure

```text
src/              React application, features, stores, and services
src-tauri/        Tauri configuration and Rust backend
src-tauri/src/    Rust commands, models, repositories, and database code
src-tauri/migrations/  SQLx database migrations
public/           Static public assets
docs/             Architecture and project documentation
tests/            Integration and end-to-end tests
```

## Documentation

- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
- [Storage](docs/storage.md)
- [Design system](docs/design-system.md)
- [Development roadmap](docs/development-roadmap.md)
- [Contributing guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Changelog](CHANGELOG.md)

## Contributing

Contributions are welcome. Please read the [contributing guide](CONTRIBUTING.md) before submitting an issue or pull request. By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Ways to contribute include reporting bugs, proposing features, improving documentation, fixing issues, and sharing UI or accessibility feedback.

## Security

Do not publish sensitive security vulnerabilities in public issues or pull requests. Read [SECURITY.md](SECURITY.md) for supported versions and responsible disclosure instructions.

## Community

- [Open an issue](https://github.com/rosbha/Nova/issues)
- [Start a discussion](https://github.com/rosbha/Nova/discussions)
- [View support options](SUPPORT.md)
- [Read the code of conduct](CODE_OF_CONDUCT.md)

## License

Nova is available under the [MIT License](LICENSE).
