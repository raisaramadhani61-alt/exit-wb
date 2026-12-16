
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "vercel",
     // @ts-expect-error Vercel runtime configuration
    vercel: {
      functions: {
        runtime: "nodejs22.x",
      },
    },
  },
});
