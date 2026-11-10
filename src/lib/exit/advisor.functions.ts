import { createServerFn } from "@tanstack/react-start";
import { advisorInputSchema, type AdvisorResult } from "./advisor.schema";

/** Goal-based AI recommendations for marketplace offers (runs on the server). */
export const getAiRecommendations = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => advisorInputSchema.parse(input))
  .handler(async ({ data }): Promise<AdvisorResult> => {
    const { recommendOffers } = await import("./advisor.server");
    return recommendOffers(data);
  });
