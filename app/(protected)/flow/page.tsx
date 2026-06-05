import { FlowForm } from "@/components/flow/FlowForm";

export const metadata = { title: "Eligibility flow" };

/**
 * Server Component. Auth is already enforced by the (protected) layout, so
 * this just renders the client-side wizard.
 */
export default function FlowPage() {
  return <FlowForm />;
}
