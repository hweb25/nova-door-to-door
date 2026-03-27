# Contributing to Nova

Thank you for your interest in contributing to Nova. This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful, inclusive environment for everyone.

## Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Run tests and linting
5. Commit with clear, descriptive messages
6. Push to your fork and open a Pull Request

## Development Setup

### Web Portal

```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

### Mobile App

```bash
cd apps/mobile
cp .env.example .env
npm install
npx expo start
```

## Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `chore/` - Maintenance tasks

## Commit Messages

Use clear, imperative commit messages:

```
feat: add collector GPS tracking to dashboard
fix: resolve offline sync conflict in mobile app
docs: update deployment guide for Hostinger
refactor: extract map component from dashboard
```

## Pull Request Process

1. Update documentation if your change affects the public API or user-facing features
2. Ensure no secrets or credentials are included in your changes
3. Add a clear description of what your PR does and why
4. Reference any related issues

## Project Structure

- `apps/web/` - Admin Portal (React + Express + TypeScript)
- `apps/mobile/` - Mobile Collector App (React Native + Expo)
- `docs/` - Project documentation

## Reporting Issues

When reporting bugs, please include:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, browser/device)
- Screenshots if applicable

## Security

If you discover a security vulnerability, please do NOT open a public issue. Instead, email the maintainers directly.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
