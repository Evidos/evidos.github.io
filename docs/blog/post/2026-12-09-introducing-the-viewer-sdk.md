---
title: Introducing the Signhost Viewer SDK
date: 2026-12-09 08:00:00
outline: false
sidebar: false
---

_December 09, 2026_

# Introducing the Signhost Viewer SDK

We're releasing version 1.0.0 of the Signhost Viewer SDK, our first public release. The SDK is a JavaScript package that embeds the Signhost signing experience in your own web application. Your signers review and sign documents without leaving your site, and your application is notified of the outcome.

## What the SDK does

- **Embedded signing:** shows the documents to the signer and guides them through identity verification and signing inside your page
- **Outcome callbacks:** reports when the viewer is ready and when the signer completes, declines, or delegates, or when an error occurs
- **Your branding:** customize the logo and colors, or use the branding configured in Signhost
- **26 languages:** the viewer is available in 26 languages
- **Signhost flows:** supports signing, delegating, batch signing, and downloading signed documents

## Getting started

1. Make sure your Signhost account has a Workflow Signing entitlement
2. Add the origin of your website as an [allowed origin](../../sdk/viewer/overview.md#allowed-origins) in the Signhost Portal
3. Create a transaction with the [REST API](../../guide/start/quick-start.md) and get the [signer ID](../../sdk/viewer/overview.md#get-a-signer-id)
4. Install the package with `npm install @entrust.corporation/signhost-viewer vue`
5. Create the viewer in your application:

```typescript
import { createSignhostViewer } from "@entrust.corporation/signhost-viewer";
import "@entrust.corporation/signhost-viewer/style.css";

createSignhostViewer({
  signerId: "your-signer-id",
  onComplete: () => console.log("Signer completed"),
});
```

The SDK is an ES module package for applications built with a bundler such as Vite, webpack, or Rollup.

## Learn more

- **Overview:** installation, options, callbacks, and requirements in the [Viewer SDK documentation](../../sdk/viewer/overview.md)
- **Release notes:** what changed in each version in the [Viewer SDK release notes](../../sdk/viewer/release-notes.mdx)

## Need help?

If you have questions about the SDK, contact [support@signhost.com](mailto:support@signhost.com).

---

_The Signhost Developer Team_
