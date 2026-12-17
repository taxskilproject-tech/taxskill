import { ReportingPage } from "@/features/reporting/pages/reporting-page";

export const instant = false;
export default function Page() {
  return <ReportingPage mode="report" />;
}

export const metadata = { title: "Reportes · TaxSkills" };
