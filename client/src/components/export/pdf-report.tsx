import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Download, FileText, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";

export function PDFReportGenerator() {
  const { toast } = useToast();
  const [reportType, setReportType] = useState<"monthly" | "custom">("monthly");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: transactions } = useQuery({ queryKey: ["/api/transactions"] });
  const { data: goals } = useQuery({ queryKey: ["/api/goals"] });
  const { data: user } = useQuery({ queryKey: ["/api/auth/user"] });
  const { data: userStats } = useQuery({ queryKey: ["/api/stats"] });

  const generatePDF = () => {
    setIsGenerating(true);
    
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let yPos = margin;

      doc.setFillColor(147, 51, 234);
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text("SaverFlow", margin, yPos + 15);
      
      doc.setFontSize(14);
      doc.text("Financial Report", margin, yPos + 25);
      
      yPos = 50;
      doc.setTextColor(0, 0, 0);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      const dateStr = reportType === "monthly" 
        ? format(new Date(), "MMMM yyyy")
        : `${format(startDate || new Date(), "MMM dd, yyyy")} - ${format(endDate || new Date(), "MMM dd, yyyy")}`;
      doc.text(`Period: ${dateStr}`, pageWidth - margin, yPos, { align: "right" });
      doc.text(`Generated: ${format(new Date(), "MMM dd, yyyy")}`, pageWidth - margin, yPos + 5, { align: "right" });
      
      yPos += 20;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.text("Spending Breakdown", margin, yPos);
      yPos += 10;
      
      doc.setFontSize(10);
      const categories = transactions?.reduce((acc: any, t: any) => {
        if (t.type === "expense") {
          acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
        }
        return acc;
      }, {});
      
      if (categories) {
        Object.entries(categories).forEach(([category, amount]: [string, any]) => {
          doc.text(`${category}: $${amount.toFixed(2)}`, margin + 5, yPos);
          yPos += 7;
        });
      }
      
      yPos += 10;
      doc.setFontSize(16);
      doc.text("Savings Progress", margin, yPos);
      yPos += 10;
      
      doc.setFontSize(10);
      if (goals && goals.length > 0) {
        goals.forEach((goal: any) => {
          const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
          doc.text(`${goal.name}: ${progress.toFixed(1)}% complete`, margin + 5, yPos);
          doc.text(`$${parseFloat(goal.currentAmount).toFixed(2)} / $${parseFloat(goal.targetAmount).toFixed(2)}`, margin + 5, yPos + 5);
          yPos += 12;
        });
      } else {
        doc.setTextColor(100, 100, 100);
        doc.text("No savings goals set", margin + 5, yPos);
        yPos += 7;
      }
      
      yPos += 10;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.text("Key Insights", margin, yPos);
      yPos += 10;
      
      doc.setFontSize(10);
      const totalIncome = transactions?.filter((t: any) => t.type === "income")
        .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;
      const totalExpenses = transactions?.filter((t: any) => t.type === "expense")
        .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;
      
      doc.text(`Total Income: $${totalIncome.toFixed(2)}`, margin + 5, yPos);
      yPos += 7;
      doc.text(`Total Expenses: $${totalExpenses.toFixed(2)}`, margin + 5, yPos);
      yPos += 7;
      doc.text(`Net Savings: $${(totalIncome - totalExpenses).toFixed(2)}`, margin + 5, yPos);
      yPos += 7;
      
      if (userStats) {
        doc.text(`FlowScore: ${userStats.flowScore}/100`, margin + 5, yPos);
        yPos += 7;
        doc.text(`Current Streak: ${userStats.currentStreak} days`, margin + 5, yPos);
        yPos += 7;
      }
      
      doc.setFillColor(240, 240, 240);
      doc.rect(0, pageHeight - 30, pageWidth, 30, 'F');
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text("Generated by SaverFlow - Your AI-powered financial companion", pageWidth / 2, pageHeight - 15, { align: "center" });
      
      const filename = `saverflow-report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
      doc.save(filename);
      
      toast({
        title: "PDF Report Generated!",
        description: `Your financial report has been downloaded as ${filename}`,
      });
    } catch (error) {
      console.error("PDF generation error:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const emailReport = () => {
    toast({
      title: "Coming Soon!",
      description: "Email delivery will be available in the next update.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          PDF Report Generator
        </CardTitle>
        <CardDescription>
          Generate comprehensive financial reports with spending breakdown, savings progress, and insights
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="report-type">Report Type</Label>
            <Select
              value={reportType}
              onValueChange={(value: "monthly" | "custom") => setReportType(value)}
            >
              <SelectTrigger id="report-type" data-testid="select-report-type">
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Current Month</SelectItem>
                <SelectItem value="custom">Custom Date Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {reportType === "custom" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                      data-testid="button-start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                      data-testid="button-end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={generatePDF}
              disabled={isGenerating || (reportType === "custom" && (!startDate || !endDate))}
              className="flex-1"
              data-testid="button-generate-pdf"
            >
              <Download className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : "Download PDF"}
            </Button>
            <Button
              onClick={emailReport}
              variant="outline"
              className="flex-1"
              data-testid="button-email-pdf"
            >
              <Mail className="w-4 h-4 mr-2" />
              Email Report
            </Button>
          </div>

          <div className="rounded-lg bg-muted/50 p-4 space-y-2">
            <p className="text-sm font-medium">Report Includes:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Spending breakdown by category</li>
              <li>• Savings goals progress</li>
              <li>• Income vs. expenses summary</li>
              <li>• FlowScore and streak information</li>
              <li>• Branded SaverFlow template</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
