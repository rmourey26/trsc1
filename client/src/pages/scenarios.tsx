import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Calculator, Plus, Trash2, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Scenario {
  id: string;
  userId: string;
  name: string;
  changes: any;
  baselineBalance: string;
  projectedBalance30: string;
  projectedBalance60: string;
  projectedBalance90: string;
  riskBand: "low" | "medium" | "high";
  flowScoreImpact: number;
  confidenceLevel: number;
  createdAt: string;
}

export default function Scenarios() {
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [incomeChange, setIncomeChange] = useState("0");
  const [expenseChange, setExpenseChange] = useState("0");

  const { data: scenarios, isLoading } = useQuery<Scenario[]>({
    queryKey: ["/api/scenarios"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/scenarios", {
        name: scenarioName,
        changes: {
          incomeChange: parseFloat(incomeChange),
          expenseChange: parseFloat(expenseChange),
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] });
      setShowCreate(false);
      setScenarioName("");
      setIncomeChange("0");
      setExpenseChange("0");
      toast({
        title: "Scenario created",
        description: "Your what-if scenario has been calculated.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/scenarios/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] });
      toast({
        title: "Scenario deleted",
        description: "The scenario has been removed.",
      });
    },
  });

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low": return "text-chart-4";
      case "medium": return "text-chart-5";
      case "high": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Scenario Builder 2.0™</h1>
          <p className="text-muted-foreground mt-1">Test what-if scenarios before they happen</p>
        </div>
        <Button
          onClick={() => setShowCreate(!showCreate)}
          data-testid="button-create-scenario"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Scenario
        </Button>
      </div>

      {showCreate && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Create New Scenario</CardTitle>
            <CardDescription>Model changes to your income or expenses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="scenario-name">Scenario Name</Label>
              <Input
                id="scenario-name"
                placeholder="e.g., New job offer"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                data-testid="input-scenario-name"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="income-change">Monthly Income Change ($)</Label>
                <Input
                  id="income-change"
                  type="number"
                  placeholder="0"
                  value={incomeChange}
                  onChange={(e) => setIncomeChange(e.target.value)}
                  data-testid="input-income-change"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expense-change">Monthly Expense Change ($)</Label>
                <Input
                  id="expense-change"
                  type="number"
                  placeholder="0"
                  value={expenseChange}
                  onChange={(e) => setExpenseChange(e.target.value)}
                  data-testid="input-expense-change"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => createMutation.mutate()}
                disabled={!scenarioName || createMutation.isPending}
                data-testid="button-save-scenario"
              >
                {createMutation.isPending ? "Calculating..." : "Calculate Scenario"}
              </Button>
              <Button variant="outline" onClick={() => setShowCreate(false)} data-testid="button-cancel-scenario">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-4 animate-pulse">
                <div className="h-6 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : scenarios && scenarios.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {scenarios.map((scenario) => (
            <Card key={scenario.id} data-testid={`scenario-card-${scenario.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="w-5 h-5" />
                      {scenario.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Created {new Date(scenario.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(scenario.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-${scenario.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">30 Days</p>
                    <p className="text-lg font-semibold">${parseFloat(scenario.projectedBalance30).toFixed(0)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">60 Days</p>
                    <p className="text-lg font-semibold">${parseFloat(scenario.projectedBalance60).toFixed(0)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">90 Days</p>
                    <p className="text-lg font-semibold">${parseFloat(scenario.projectedBalance90).toFixed(0)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <AlertCircle className={`w-4 h-4 ${getRiskColor(scenario.riskBand)}`} />
                    <span className="text-sm capitalize">{scenario.riskBand} Risk</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    {scenario.flowScoreImpact >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-chart-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-destructive" />
                    )}
                    <span className={scenario.flowScoreImpact >= 0 ? "text-chart-4" : "text-destructive"}>
                      {scenario.flowScoreImpact >= 0 ? "+" : ""}{scenario.flowScoreImpact} FlowScore
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center">
              <Calculator className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="font-medium mb-1">No scenarios yet</p>
              <p className="text-sm text-muted-foreground">Create a what-if scenario to see how changes would affect your finances</p>
            </div>
            <Button onClick={() => setShowCreate(true)} data-testid="button-create-first-scenario">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Scenario
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
