import type {
  PartnerAccount,
  PartnerAdapterResult,
  PartnerCapabilities,
  PartnerPosition,
  PartnerTransaction,
} from "./types";

export interface PartnerEligibility {
  eligible: boolean;
  reason: string | null;
}

export interface PartnerAdapter {
  getPartnerCapabilities(partnerId: string): Promise<PartnerAdapterResult<PartnerCapabilities>>;
  getRegistrationUrl(partnerId: string, investorId: string): Promise<PartnerAdapterResult<string>>;
  verifyPartnerAccount(
    partnerId: string,
    investorId: string,
  ): Promise<PartnerAdapterResult<PartnerAccount>>;
  getInvestmentPositions(
    partnerId: string,
    investorId: string,
  ): Promise<PartnerAdapterResult<PartnerPosition[]>>;
  checkBuyerEligibility(
    partnerId: string,
    buyerInvestorId: string,
  ): Promise<PartnerAdapterResult<PartnerEligibility>>;
  checkTransferEligibility(
    partnerId: string,
    positionId: string,
  ): Promise<PartnerAdapterResult<PartnerEligibility>>;
  requestTransferApproval(
    partnerId: string,
    positionId: string,
    buyerInvestorId: string,
  ): Promise<PartnerAdapterResult<PartnerTransaction>>;
  getTransferStatus(
    partnerId: string,
    transactionId: string,
  ): Promise<PartnerAdapterResult<PartnerTransaction>>;
}
