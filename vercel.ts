import { withWorkflow } from "@eriicafes/workflow-native/vercel/go";

// Builds the functions that run the workflows after the Next.js build.
export const config = withWorkflow(
  { framework: "nextjs", buildCommand: "pnpm build" },
  { packages: ["./internal/orders"] },
);
