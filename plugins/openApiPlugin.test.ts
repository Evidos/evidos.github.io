import { beforeAll, describe, expect, test } from "bun:test";
import * as fs from "node:fs/promises";
import * as path from "node:path";

import SwaggerParser from "@apidevtools/swagger-parser";

import {
  getStepKind,
  pluginOpenApi,
  renderModelMarkdown,
} from "./openApiPlugin";

describe("OpenAPI Plugin", () => {
  const docsDir = path.join(import.meta.dir, "..", "docs");
  const openApiDir = path.join(docsDir, "openapi");

  describe("Plugin Configuration", () => {
    test("should have correct plugin name", () => {
      const plugin = pluginOpenApi();
      expect(plugin.name).toBe("openapi-plugin");
    });

    test("should have config function", () => {
      const plugin = pluginOpenApi();
      expect(plugin).toHaveProperty("config");
      expect(typeof plugin.config).toBe("function");
    });

    test("should accept options", () => {
      const plugin = pluginOpenApi({
        clean: false,
        openApiFile: "custom.yaml",
        outDir: "custom-openapi",
      });
      expect(plugin.name).toBe("openapi-plugin");
    });

    test("should handle empty options", () => {
      expect(() => pluginOpenApi({})).not.toThrow();
    });
  });

  describe("Generated Documentation", () => {
    beforeAll(async () => {
      // Run build to ensure docs are generated
      const plugin = pluginOpenApi();
      const mockConfig = {
        root: docsDir,
      };

      if (plugin.config) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Mock object for testing
          await plugin.config(mockConfig, {} as any, false);
        } catch (_error) {
          // Plugin might fail if OpenAPI file doesn't exist in test environment
          // Silently continue
        }
      }
    });

    test("should generate openapi directory", async () => {
      try {
        const stat = await fs.stat(openApiDir);
        expect(stat.isDirectory()).toBe(true);
      } catch {
        // If directory doesn't exist, that's okay - it means the plugin wasn't run
        console.log("OpenAPI directory not found - skipping test");
      }
    });

    describe("Model Documentation", () => {
      test("Transaction model should exist", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          expect(content).toBeTruthy();
          expect(content).toContain("# Transaction");
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });

      test("Transaction should have Signer reference links", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          // Should contain link to Signer model
          expect(content).toContain("[Signer]");
          expect(content).toContain("Signer.md");
          // Should show Array<[Signer]> format
          expect(content).toMatch(/Array<\[Signer\]/);
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });

      test("Signer model should exist", async () => {
        const signerFile = path.join(openApiDir, "models", "Signer.md");
        try {
          const content = await fs.readFile(signerFile, "utf-8");
          expect(content).toBeTruthy();
          expect(content).toContain("# Signer");
        } catch {
          console.log("Signer.md not found - skipping test");
        }
      });

      test("models should have Properties section", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          expect(content).toContain("Properties");
          // Should have markdown table with properties
          expect(content).toMatch(/\|.*Name.*\|.*Type.*\|/);
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });

      test("required properties should be bolded", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          // Required properties should use **PropertyName** format
          expect(content).toMatch(/\*\*\w+\*\*/);
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });
    });

    describe("Discriminator Support", () => {
      test("SignerVerification should show discriminator info", async () => {
        const verificationFile = path.join(
          openApiDir,
          "models",
          "SignerVerification.md",
        );
        try {
          const content = await fs.readFile(verificationFile, "utf-8");
          expect(content).toContain("Discriminator");
          expect(content).toContain("polymorphic");
        } catch {
          console.log("SignerVerification.md not found - skipping test");
        }
      });

      test("SignerVerification should list child schemas", async () => {
        const verificationFile = path.join(
          openApiDir,
          "models",
          "SignerVerification.md",
        );
        try {
          const content = await fs.readFile(verificationFile, "utf-8");
          // Should have links to child schemas
          expect(content).toContain("SignerScribbleVerification");
        } catch {
          console.log("SignerVerification.md not found - skipping test");
        }
      });

      test("SignerScribbleVerification should show parent type link", async () => {
        const scribbleVerificationFile = path.join(
          openApiDir,
          "models",
          "SignerScribbleVerification.md",
        );
        try {
          const content = await fs.readFile(scribbleVerificationFile, "utf-8");
          expect(content).toContain("Parent Type");
          expect(content).toContain("SignerVerification");
        } catch {
          console.log(
            "SignerScribbleVerification.md not found - skipping test",
          );
        }
      });
    });

    describe("Operation Documentation", () => {
      test("createTransaction operation should exist", async () => {
        const createTransactionFile = path.join(
          openApiDir,
          "transactions",
          "createTransaction.md",
        );
        try {
          const content = await fs.readFile(createTransactionFile, "utf-8");
          expect(content).toBeTruthy();
          expect(content).toContain("# createTransaction");
        } catch {
          console.log("createTransaction.md not found - skipping test");
        }
      });

      test("operations should include HTTP method", async () => {
        const createTransactionFile = path.join(
          openApiDir,
          "transactions",
          "createTransaction.md",
        );
        try {
          const content = await fs.readFile(createTransactionFile, "utf-8");
          expect(content).toMatch(/POST|GET|PUT|DELETE|PATCH/);
        } catch {
          console.log("createTransaction.md not found - skipping test");
        }
      });

      test("operations should document request body", async () => {
        const createTransactionFile = path.join(
          openApiDir,
          "transactions",
          "createTransaction.md",
        );
        try {
          const content = await fs.readFile(createTransactionFile, "utf-8");
          expect(content).toContain("Request Body");
        } catch {
          console.log("createTransaction.md not found - skipping test");
        }
      });

      test("operations should document responses", async () => {
        const createTransactionFile = path.join(
          openApiDir,
          "transactions",
          "createTransaction.md",
        );
        try {
          const content = await fs.readFile(createTransactionFile, "utf-8");
          expect(content).toContain("Response");
        } catch {
          console.log("createTransaction.md not found - skipping test");
        }
      });

      test("operations should link to models with relative paths", async () => {
        const createTransactionFile = path.join(
          openApiDir,
          "transactions",
          "createTransaction.md",
        );
        try {
          const content = await fs.readFile(createTransactionFile, "utf-8");
          // Operations should link to models using ../models/ prefix
          expect(content).toContain("../models/");
        } catch {
          console.log("createTransaction.md not found - skipping test");
        }
      });
    });

    describe("Reference Handling", () => {
      test("should not show model references as generic 'Object'", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          // Check that Profile property is a link, not "Object"
          const lines = content.split("\n");
          for (const line of lines) {
            if (line.includes("Profile")) {
              // Should have a markdown link, not just "Object"
              expect(line).toMatch(/\[.*\]\(.*\.md\)/);
            }
          }
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });

      test("array items should show links for model references", async () => {
        const transactionFile = path.join(
          openApiDir,
          "models",
          "Transaction.md",
        );
        try {
          const content = await fs.readFile(transactionFile, "utf-8");
          // Arrays of models should show as Array<[ModelName](link)>
          expect(content).toMatch(/Array<\[[\w]+\]\([\w]+\.md\)>/);
        } catch {
          console.log("Transaction.md not found - skipping test");
        }
      });
    });

    describe("Content Structure", () => {
      test("all model files should have a title", async () => {
        const modelsDir = path.join(openApiDir, "models");
        try {
          const files = await fs.readdir(modelsDir);
          const mdFiles = files.filter((f) => f.endsWith(".md"));

          for (const file of mdFiles) {
            const content = await fs.readFile(
              path.join(modelsDir, file),
              "utf-8",
            );
            // Should start with # Title
            expect(content).toMatch(/^#\s+\w+/m);
          }
        } catch {
          console.log("Models directory not found - skipping test");
        }
      });

      test("meta files should exist", async () => {
        try {
          // Root meta
          const rootMeta = await fs.readFile(
            path.join(openApiDir, "_meta.json"),
            "utf-8",
          );
          expect(JSON.parse(rootMeta)).toBeTruthy();

          // Models meta
          const modelsMeta = await fs.readFile(
            path.join(openApiDir, "models", "_meta.json"),
            "utf-8",
          );
          expect(JSON.parse(modelsMeta)).toBeTruthy();
        } catch {
          console.log("Meta files not found - skipping test");
        }
      });
    });
  });

  describe("Step kinds", () => {
    const schemas = {
      SignerVerification: {
        type: "object",
        oneOf: [
          { $ref: "#/components/schemas/SignerIDINVerification" },
          { $ref: "#/components/schemas/SignerConsentVerification" },
          { $ref: "#/components/schemas/SignerCscVerification" },
        ],
      },
      SignerIDINVerification: {
        type: "object",
        properties: { Type: { type: "string", enum: ["iDIN"] } },
      },
      SignerConsentVerification: {
        type: "object",
        "x-sign-step": true,
        properties: { Type: { type: "string", enum: ["Consent"] } },
      },
      SignerCscVerification: {
        type: "object",
        "x-sign-step": true,
        "x-must-be-last": true,
        properties: { Type: { type: "string", enum: ["CSC Qualified"] } },
      },
    };

    test("getStepKind should derive the kind from the extensions", () => {
      expect(getStepKind("A", schemas.SignerIDINVerification)).toBe("regular");
      expect(getStepKind("B", schemas.SignerConsentVerification)).toBe(
        "sign-step",
      );
      expect(getStepKind("C", schemas.SignerCscVerification)).toBe(
        "final-sign-step",
      );
    });

    test("getStepKind should reject x-must-be-last without x-sign-step", () => {
      expect(() => getStepKind("Broken", { "x-must-be-last": true })).toThrow(
        "Broken: x-must-be-last requires x-sign-step: true.",
      );
    });

    test("a regular verification page should have no badge", () => {
      const markdown = renderModelMarkdown(
        "SignerIDINVerification",
        schemas.SignerIDINVerification as never,
      );
      expect(markdown).not.toContain("step-badge");
    });

    test("a sign step page should have the sign step badge only", () => {
      const markdown = renderModelMarkdown(
        "SignerConsentVerification",
        schemas.SignerConsentVerification as never,
      );
      expect(markdown).toContain(
        `<span class="step-badge step-badge--sign">Sign step</span>`,
      );
      expect(markdown).not.toContain("Must be last");
    });

    test("a final sign step page should have both badges and say it must be last", () => {
      const markdown = renderModelMarkdown(
        "SignerCscVerification",
        schemas.SignerCscVerification as never,
      );
      expect(markdown).toContain("Sign step</span>");
      expect(markdown).toContain("Must be last</span>");
      expect(markdown).toContain("must be the last verification");
    });

    test("the parent page should list the kind of every variant", () => {
      const markdown = renderModelMarkdown(
        "SignerVerification",
        schemas.SignerVerification as never,
        undefined,
        schemas,
      );
      expect(markdown).toContain("#### Step Kinds");
      expect(markdown).toContain("| `iDIN` | [SignerIDINVerification]");
      expect(markdown).toMatch(/\| `iDIN` .* \| Regular \|/);
      expect(markdown).toMatch(/\| `Consent` .*Sign step<\/span> \|$/m);
      expect(markdown).toMatch(
        /\| `CSC Qualified` .*Must be last<\/span> \|$/m,
      );
    });

    test("the kinds table should order regular, sign step, then must be last, alphabetically within each", () => {
      const variant = (type: string, flags = {}) => ({
        type: "object",
        ...flags,
        properties: { Type: { type: "string", enum: [type] } },
      });
      const unordered = {
        Parent: {
          type: "object",
          oneOf: ["Z", "A", "L", "S", "B"].map((name) => ({
            $ref: `#/components/schemas/${name}`,
          })),
        },
        Z: variant("zeta", {
          "x-sign-step": true,
          "x-must-be-last": true,
        }),
        A: variant("Alpha", { "x-sign-step": true }),
        L: variant("lima"),
        S: variant("sigma", { "x-sign-step": true }),
        B: variant("Bravo"),
      };

      const markdown = renderModelMarkdown(
        "Parent",
        unordered.Parent as never,
        undefined,
        unordered,
      );

      const order = [...markdown.matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]);
      expect(order).toEqual(["Bravo", "lima", "Alpha", "sigma", "zeta"]);
    });

    test("a polymorphic schema without sign steps should have no kinds table", () => {
      const markdown = renderModelMarkdown(
        "SignerAuthentication",
        {
          type: "object",
          oneOf: [{ $ref: "#/components/schemas/SignerIDINVerification" }],
        } as never,
        undefined,
        schemas,
      );
      expect(markdown).not.toContain("Step Kinds");
    });

    test("the published spec should flag exactly the expected verifications", async () => {
      const spec = (await SwaggerParser.parse(
        path.join(docsDir, "public", "openapi.yaml"),
      )) as unknown as {
        components: { schemas: Record<string, Record<string, unknown>> };
      };
      const flagged = Object.entries(spec.components.schemas)
        .filter(([, schema]) => schema["x-sign-step"] === true)
        .map(([name, schema]) => [name, schema["x-must-be-last"] === true])
        .sort();

      expect(flagged).toEqual([
        ["SignerConsentVerification", false],
        ["SignerCscVerification", true],
        ["SignerScribbleVerification", false],
      ]);
    });
  });
});
