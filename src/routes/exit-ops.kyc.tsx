import { createFileRoute } from "@tanstack/react-router";
import KycAdminPanel from "@/components/admin/KycAdminPanel";
import { NotFoundPage } from "@/components/exit/NotFoundPage";

export const Route = createFileRoute("/exit-ops/kyc")({
  component: () => <KycAdminPanel notFound={<NotFoundPage />} />,
});
