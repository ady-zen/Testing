import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";

export default defineConfig({
  site: "https://ady-zen.github.io",
  base: "/Testing/",
  trailingSlash: "ignore",
  integrations: [tailwind({ applyBaseStyles: false })],
});
