import { partners } from "../seed";
import type { Partner } from "../types";
import type { PartnerCapabilities } from "./types";

export interface PartnerRegistryEntry extends Partner {
  isSimulated: true;
  capabilities: PartnerCapabilities;
}

const simulatedCapabilities: PartnerCapabilities = {
  portfolioData: true,
  accountVerification: true,
  transferEligibility: true,
  paymentStatus: true,
  ownershipTransfer: true,
};

export const partnerRegistry: PartnerRegistryEntry[] = partners.map((partner) => ({
  ...partner,
  isSimulated: true,
  capabilities: { ...simulatedCapabilities },
}));
