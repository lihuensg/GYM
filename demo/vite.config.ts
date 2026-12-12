import { defineConfig } from "vite";
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/GYM/" : "/",
  optimizeDeps: {
    include: [
      "react",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "react-dom/client",
      "react-router",
      "lucide-react",
    ],
  },
}));
