import { FileText } from "lucide-react";
import {
  PDFReportGenerator,
  SocialGraphics,
  ExportData,
  ShareAchievement,
  WeeklySummary,
} from "@/components/export";

export default function ExportShare() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Export & Share</h1>
          <p className="text-muted-foreground mt-2">
            Generate reports, share achievements, and export your financial data
          </p>
        </div>
        <FileText className="w-8 h-8 text-primary" />
      </div>

      <div className="space-y-6">
        <PDFReportGenerator />
        <SocialGraphics />
        <ShareAchievement />
        <ExportData />
        <WeeklySummary />
      </div>
    </div>
  );
}
