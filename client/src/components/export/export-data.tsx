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
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { CalendarIcon, Download, FileJson, FileSpreadsheet, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type ExportFormat = "csv" | "json" | "gdpr";

export function ExportData() {
  const { toast } = useToast();
  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { data: transactions } = useQuery({ queryKey: ["/api/transactions"] });
  const { data: goals } = useQuery({ queryKey: ["/api/goals"] });

  const categories = Array.from(
    new Set(transactions?.map((t: any) => t.category) || [])
  ) as string[];

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const exportTransactionsCSV = () => {
    setIsExporting(true);
    try {
      let filteredTransactions = transactions || [];
      
      if (startDate) {
        filteredTransactions = filteredTransactions.filter(
          (t: any) => new Date(t.date) >= startDate
        );
      }
      if (endDate) {
        filteredTransactions = filteredTransactions.filter(
          (t: any) => new Date(t.date) <= endDate
        );
      }
      if (selectedCategories.length > 0) {
        filteredTransactions = filteredTransactions.filter(
          (t: any) => selectedCategories.includes(t.category)
        );
      }

      const headers = ["Date", "Description", "Category", "Type", "Amount"];
      const rows = filteredTransactions.map((t: any) => [
        format(new Date(t.date), "yyyy-MM-dd"),
        t.description,
        t.category,
        t.type,
        t.amount,
      ]);

      const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: "CSV Exported!",
        description: `${filteredTransactions.length} transactions exported successfully.`,
      });
    } catch (error) {
      console.error("CSV export error:", error);
      toast({
        title: "Error",
        description: "Failed to export CSV. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportGoalsJSON = () => {
    setIsExporting(true);
    try {
      const data = {
        exportedAt: new Date().toISOString(),
        goals: goals || [],
      };

      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `goals-${format(new Date(), "yyyy-MM-dd")}.json`;
      link.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: "JSON Exported!",
        description: `${goals?.length || 0} goals exported successfully.`,
      });
    } catch (error) {
      console.error("JSON export error:", error);
      toast({
        title: "Error",
        description: "Failed to export JSON. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportGDPRData = async () => {
    setIsExporting(true);
    try {
      const response = await fetch("/api/user/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to export data");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `saverflow-data-${format(new Date(), "yyyy-MM-dd")}.json`;
      link.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: "Full Data Export Complete!",
        description: "Your complete account data has been downloaded.",
      });
    } catch (error) {
      console.error("GDPR export error:", error);
      toast({
        title: "Error",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = () => {
    switch (exportFormat) {
      case "csv":
        exportTransactionsCSV();
        break;
      case "json":
        exportGoalsJSON();
        break;
      case "gdpr":
        exportGDPRData();
        break;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Export Data
        </CardTitle>
        <CardDescription>
          Export your transactions, goals, or complete account data in various formats
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="export-format">Export Format</Label>
            <Select
              value={exportFormat}
              onValueChange={(value: ExportFormat) => setExportFormat(value)}
            >
              <SelectTrigger id="export-format" data-testid="select-export-format">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    Transactions (CSV)
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-4 h-4" />
                    Goals (JSON)
                  </div>
                </SelectItem>
                <SelectItem value="gdpr">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    Full Account Data (GDPR)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {exportFormat === "csv" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date (Optional)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !startDate && "text-muted-foreground"
                        )}
                        data-testid="button-export-start-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : "Any date"}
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
                  <Label>End Date (Optional)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !endDate && "text-muted-foreground"
                        )}
                        data-testid="button-export-end-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : "Any date"}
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

              <div className="space-y-3">
                <Label>Filter by Categories (Optional)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {categories.map((category) => (
                    <div key={category} className="flex items-center space-x-2">
                      <Checkbox
                        id={`category-${category}`}
                        checked={selectedCategories.includes(category)}
                        onCheckedChange={() => toggleCategory(category)}
                        data-testid={`checkbox-category-${category}`}
                      />
                      <Label
                        htmlFor={`category-${category}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {category}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full"
            data-testid="button-export-data"
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? "Exporting..." : "Export Data"}
          </Button>

          <div className="rounded-lg bg-muted/50 p-4 space-y-2">
            <p className="text-sm font-medium">Export Options:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {exportFormat === "csv" && (
                <>
                  <li>• Filter transactions by date range</li>
                  <li>• Select specific categories to export</li>
                  <li>• Compatible with Excel and Google Sheets</li>
                </>
              )}
              {exportFormat === "json" && (
                <>
                  <li>• Export all your savings goals</li>
                  <li>• Includes progress and target amounts</li>
                  <li>• Machine-readable format for analysis</li>
                </>
              )}
              {exportFormat === "gdpr" && (
                <>
                  <li>• Complete account data export</li>
                  <li>• GDPR compliance ready</li>
                  <li>• Includes all transactions, goals, and settings</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
