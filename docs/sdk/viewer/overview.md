---
title: Viewer SDK
description: Embed the Entrust Signhost signing experience in your web application.
---

# Viewer SDK

The Signhost Viewer SDK (`@entrust.corporation/signhost-viewer`) embeds the Signhost signing experience in your own web application. Create a viewer for a signer and the SDK renders the document, handles identity verification and signing, and reports the outcome back through callbacks. The viewer is available in 26 languages.

See the [release notes](./release-notes.mdx) for the changes in each version and the version support policy.

## Requirements

- An active Signhost account with a Workflow Signing entitlement
- An application built with a bundler such as Vite, webpack, or Rollup
- `vue` 3.5 or later
- A modern browser: the latest two versions of Chrome, Firefox, Safari, or Edge
- The origin of your application added as an allowed origin in the Signhost Portal, see [Allowed origins](#allowed-origins)

## Installation

The SDK is an ES module package. Install it together with `vue`:

```bash
npm install @entrust.corporation/signhost-viewer vue
```

## Allowed origins

The viewer calls the Signhost API from your page, so the browser only allows the calls if the API accepts the origin of your page. Add the origin of every site that embeds the viewer in the Signhost Portal before you use it:

1. Sign in to the [Signhost Portal](https://portal.signhost.com) as a portal administrator
2. Go to **Developer**, then [**Allowed Origins**](https://portal.signhost.com/v2/developer/allowed-origins)
3. Select **Add allowed origin**, enter the origin, and save

Your organization must accept the Signhost Web SDK Additional Terms before an origin can be activated. The portal asks you to accept them when this is needed.

An origin is the scheme, host, and optional port of your page, for example `https://app.example.com` or `https://app.example.com:8443`. These rules apply:

- Only HTTPS origins are accepted
- Enter the origin only. A path, such as `/sign`, is removed
- The match is exact. Wildcards are not supported, and each subdomain and port needs its own entry
- You can have up to 25 active origins
- A change applies shortly after you save it

:::tip Local development
Because only HTTPS origins are accepted, run your local development server over HTTPS and add that origin, for example `https://localhost:3000`.
:::

:::warning Requests are blocked without an allowed origin
If the origin is missing, the browser blocks the viewer's requests to the Signhost API and shows a CORS error in the console.
:::

## Content Security Policy

The viewer loads the pdfium WebAssembly engine and its PDF fallback fonts from the Signhost API, the same origin it calls for signing. A page with a Content Security Policy needs at least:

| Directive     | Value                       | Why                                                        |
| ------------- | --------------------------- | ---------------------------------------------------------- |
| `connect-src` | `https://view.signhost.com` | API calls, the pdfium WASM file, and PDF fallback fonts    |
| `script-src`  | `'wasm-unsafe-eval'`        | Compiling the WASM                                         |
| `worker-src`  | `blob:`                     | The PDF engine runs in a worker started from a `blob:` URL |

## Get a signer ID

Each viewer is for a single signer. To get that signer, create a transaction with the REST API. [Step 2 of the Quick start](../../guide/start/quick-start.md#step-2-create-your-first-transaction) shows how to create a transaction, upload a document, and start it.

The response contains a `SignUrl` for each signer, such as `https://view.signhost.com/sign/d3c93bd6-f1ce-48e7-8c9c-c2babfdd4034`. The GUID at the end of the URL is the signer ID that you pass as `signerId`.

The transaction must be started. For a transaction that is not started, or that is already completed, cancelled, or expired, the viewer calls `onError`, see [onError](#onerror).

## Quick start

Add an element for the viewer to mount into. By default the SDK looks for `#signhost-viewer`:

```html
<div id="signhost-viewer" style="min-height: 600px;"></div>
```

The element must be in the page when you create the viewer. If it isn't, `createSignhostViewer` throws an error.

Then create the viewer for a signer:

```typescript
import { createSignhostViewer } from "@entrust.corporation/signhost-viewer";
import "@entrust.corporation/signhost-viewer/style.css";

const viewer = createSignhostViewer({
  signerId: "your-signer-id",
  onReady: () => console.log("Viewer ready"),
  onComplete: () => console.log("Signer completed"),
  onDeclined: () => console.log("Signer declined"),
  onDelegated: () => console.log("Signer delegated"),
  onError: (error) => console.error("Error", error),
});
```

The package includes TypeScript types: `SignhostViewerConfig`, `SignhostViewerInstance`, `SigningError`, and `SigningErrorCode`.

## Options

`createSignhostViewer(options)` creates a viewer instance.

| Option        | Type                    | Required | Description                                                                                                                                                                    |
| ------------- | ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `signerId`    | `string`                | Yes      | The ID of the signer for the chosen flow type, see [Get a signer ID](#get-a-signer-id) and [Flow types](#flow-types)                                                           |
| `target`      | `string \| HTMLElement` | No       | CSS selector or element to mount into. Default: `'#signhost-viewer'`                                                                                                           |
| `flowType`    | `string`                | No       | The type of flow, see [Flow types](#flow-types). Default: `'SignFlow'`                                                                                                         |
| `returnUrl`   | `string`                | No       | URL that external identity providers (iDEAL, DigiD, itsme, and others) redirect back to after verification. Default: the current page URL with SDK-internal parameters removed |
| `appearance`  | `object`                | No       | Branding overrides, see [Appearance](#appearance)                                                                                                                              |
| `onReady`     | `function`              | No       | Called when the viewer is mounted and ready                                                                                                                                    |
| `onComplete`  | `function`              | No       | Called when the signer completes their part of the flow, see [onComplete](#oncomplete)                                                                                         |
| `onDeclined`  | `function`              | No       | Called when the signer declines                                                                                                                                                |
| `onDelegated` | `function`              | No       | Called when the signer delegates to someone else                                                                                                                               |
| `onError`     | `function`              | No       | Called when an error occurs. It also fires for transactions that can't be signed, such as cancelled or expired ones, see [onError](#onerror)                                   |

:::warning Set returnUrl in a cross-origin iframe
When the SDK runs in a cross-origin iframe, set `returnUrl` so that the identity provider redirects to the parent page and not to the iframe.
:::

### Flow types

The `flowType` option decides what the viewer shows. It also decides which ID you pass as `signerId`.

| Flow type          | What the signer does                                              | `signerId` value            |
| ------------------ | ----------------------------------------------------------------- | --------------------------- |
| `SignFlow`         | Reviews and signs the documents of a transaction (default)        | Signer ID                   |
| `DelegateSignFlow` | Signs documents that another signer delegated to them             | Delegate signer ID          |
| `BatchSignFlow`    | Reviews and signs the documents of several transactions at once   | Signer ID                   |
| `DownloadFlow`     | Downloads the signed documents and the receipt, nothing is signed | Signer ID or transaction ID |

```typescript
createSignhostViewer({
  signerId: "your-delegate-signer-id",
  flowType: "DelegateSignFlow",
});
```

### Appearance

The `appearance` object overrides the branding that the SDK fetches from the Signhost API. Values you pass in always win over the fetched branding, which wins over the SDK defaults.

| Option                         | Type     | Description                                                     | Default               |
| ------------------------------ | -------- | --------------------------------------------------------------- | --------------------- |
| `logoUrl`                      | `string` | URL or data URI of the logo in the top-left corner              | Entrust Signhost logo |
| `contentBackgroundColor`       | `string` | Background color of the welcome page, including the footer      | `#723988`             |
| `indicatorColor`               | `string` | Accent color of the progress bar and step number circles        | `#723988`             |
| `primaryButtonBackgroundColor` | `string` | Background color of the primary action button, such as **Sign** | Component default     |
| `primaryButtonForegroundColor` | `string` | Text and icon color of the primary action button                | Component default     |

```typescript
createSignhostViewer({
  signerId: "your-signer-id",
  appearance: {
    logoUrl: "https://example.com/logo.png",
    contentBackgroundColor: "#1a56db",
    indicatorColor: "#1a56db",
    primaryButtonBackgroundColor: "#1a56db",
    primaryButtonForegroundColor: "#ffffff",
  },
});
```

## Callbacks

### onComplete

```typescript
onComplete: () => {
  // The signer completed their part of the flow.
  // Retrieve the signed document with the Signhost REST API.
};
```

The callback has no payload. For most signing methods the document is signed when `onComplete` fires. For External Qualified signatures it fires once the signer has given consent, and the document is signed shortly afterwards, when the identity verification result reaches Signhost. Use the [postback](../../guide/features/postbacks.mdx) or the transaction status as the signal that the document is signed.

### onError

```typescript
onError: (error) => {
  console.log(error.code); // string
  console.log(error.message); // string
};
```

Known `error.code` values, from the Signhost API `TransactionNotEligibleReason`:

| Code                     | Meaning                                              |
| ------------------------ | ---------------------------------------------------- |
| `Cancelled`              | The sender cancelled the transaction                 |
| `Deleted`                | The sender deleted the transaction                   |
| `Expired`                | The transaction passed its expiration deadline       |
| `AlreadyCompleted`       | All signers have already signed                      |
| `NotStarted`             | The transaction has not been started yet             |
| `InProgress`             | The transaction is currently being processed         |
| `NotCompleted`           | The transaction has not been completed               |
| `Failed`                 | The transaction failed and can't be recovered        |
| `Rejected`               | A signer rejected the transaction                    |
| `Delegated`              | The signer has already delegated this transaction    |
| `SecureFilesFlowEnabled` | The secure files flow is enabled for the transaction |
| `UNEXPECTED_ERROR`       | Unclassified or unexpected error                     |

## Instance methods

### destroy()

Removes the viewer from the DOM and frees its resources.

```typescript
viewer.destroy();
```

## Support and security

For questions about the SDK, contact [support@signhost.com](mailto:support@signhost.com).

To report a security vulnerability in the SDK, use the [Entrust vulnerability disclosure page](https://vdp.entrust.com/p/Send-a-report). Don't report vulnerabilities to support.
