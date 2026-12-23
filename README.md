# Signhost Developer Docs Website

[![Build and Deploy](https://github.com/Evidos/evidos.github.io/actions/workflows/build.yml/badge.svg)](https://github.com/Evidos/evidos.github.io/actions/workflows/build.yml)

The official developer documentation for Entrust Signhost REST API.

🌐 **Live Site:** https://developer.signhost.com/

## Setup

Requires Bun 1.5.0 or later (it provides the `bun check` type checker, the `bun lint` linter, and the `bun fmt` formatter). Install the dependencies:

```bash
bun install
```

## Get started

Start the dev server:

```bash
bun run dev
```

Build the website for production:

```bash
bun run build
```

Preview the production build locally:

```bash
bun run preview
```

## Type Checking & Linting

Check TypeScript types without emitting files:

```bash
bun run typecheck
```

Run every check and build the site, as CI does (TypeScript type checking, tests, `bun lint`, formatting checks, and OpenAPI linting):

```bash
bun run ci
```

Or run individual checks:

```bash
bun run typecheck       # TypeScript type checking (bun check)
bun run lint            # Linting (bun lint)
bun run format --check  # Formatting check (bun fmt --check)
bun run lint:openapi    # Vacuum OpenAPI linting
```

## Formatting

Apply the safe fixes from `bun lint`, then format every file with `bun fmt` (imports are sorted as well):

```bash
bun run fix
```

`bun run format` only formats.

## Testing

Run the tests:

```bash
bun test
```

## CI/CD Pipeline

This repository uses GitHub Actions for continuous integration and deployment:

- **Type Check**: Validates TypeScript types across the entire codebase
- **Test**: Runs the test suite
- **Lint**: Validates TypeScript linting, code formatting, and OpenAPI specifications
- **Build**: Compiles the site using Rspress with Bun
- **Deploy**: Automatically deploys to GitHub Pages on push to `main` branch

The workflow runs on:

- Push to `main` or `doc-refresh` branches (lints, builds, and deploys)
- Pull requests to `main` or `doc-refresh` branches (lints and builds only)
- Manual workflow dispatch

### GitHub Pages Setup

To enable deployment, ensure GitHub Pages is configured in your repository settings:

1. Go to **Settings** → **Pages**
2. Set **Source** to "GitHub Actions"
3. The site will be deployed to `https://developer.signhost.com/`
