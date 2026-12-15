import { join } from "node:path";

import { defineConfig } from "@rspress/core";
import { pluginRss } from "@rspress/plugin-rss";
import { pluginOpenGraph } from "rsbuild-plugin-open-graph";
import { pluginFontFigtree } from "rspress-plugin-font-figtree";

import { pluginOpenApi } from "./plugins/openApiPlugin";

const PUBLISH_URL = process.env.PUBLISH_URL || "https://developer.signhost.com";

const ogImageUrl = new URL(PUBLISH_URL);
ogImageUrl.pathname = "/og_image.png";

export default defineConfig({
  builderConfig: {
    tools: {
      // Dev only. @rsbuild/plugin-react 2.x passes an empty `exclude` to the React
      // Refresh plugin, which drops its default node_modules exclusion. Refresh then
      // appends `Promise.resolve()` to @scalar/typebox's promise module, which
      // declares its own function named Promise, and the live API page crashes.
      bundlerChain: (chain, { CHAIN_ID }) => {
        if (chain.plugins.has(CHAIN_ID.PLUGIN.REACT_FAST_REFRESH)) {
          chain
            .plugin(CHAIN_ID.PLUGIN.REACT_FAST_REFRESH)
            .tap((args) => [{ ...args[0], exclude: /node_modules/ }]);
        }
      },
    },
    plugins: [
      pluginOpenGraph({
        title: "Signhost Developer Hub",
        type: "website",
        url: PUBLISH_URL,
        description: "Entrust Signhost Developer Hub",
        locale: "en",
        image: ogImageUrl.href,
      }),
    ],
  },
  root: join(__dirname, "docs"),
  title: "Signhost Developer Hub",
  description: "Entrust Signhost Developer Hub",
  icon: "/favicon.png",
  logo: "/signhost.svg",
  globalStyles: join(__dirname, "theme", "index.css"),
  route: {
    cleanUrls: true,
  },
  sitemap: { siteUrl: PUBLISH_URL },
  plugins: [
    pluginOpenApi({ clean: true }),
    pluginFontFigtree(),
    pluginRss({
      siteUrl: PUBLISH_URL,
      feed: [
        {
          id: "blog-rss",
          test: "/blog/post/",
          language: "en",
          output: {
            type: "atom",
            filename: "blog-rss.xml",
          },
        },
      ],
    }),
  ],
  themeConfig: {
    darkMode: false,
    footer: {
      message: `© ${new Date().getFullYear()} Entrust Corporation. All Rights Reserved.`,
    },
    socialLinks: [
      {
        icon: "github",
        mode: "link",
        content: "https://github.com/evidos",
      },
    ],
  },
});
