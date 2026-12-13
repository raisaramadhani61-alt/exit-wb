// @lovable.dev/vite-tanstack-config already includes the required plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    // @ts-expect-error Vercel runtime configuration
    vercel: {
      functions: {
        runtime: "nodejs22.x",
      },
    },
  },
});

