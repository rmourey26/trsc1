import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  AlertTriangle, 
  DollarSign, 
  BarChart3,
  Sparkles,
  RefreshCw,
  Minus,
  X,
  MessageSquare,
  Bell,
  Lightbulb,
  Clock
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import type { 
  PaydayPrediction, 
  ShortageAlert, 
  SpendingPattern, 
  CategoryForecast 
} from "@shared/schema";
import { ConversationInsights } from "@/components/insights/conversation-insights";
import { PredictiveAlerts } from "@/components/insights/predictive-alerts";
import { SmartSuggestions } from "@/components/insights/smart-suggestions";
import { InsightsTimeline } from "@/components/insights/insights-timeline";
import { ExplainThis } from "@/components/insights/explain-this";

export default function Insights() {
  // Fetch payday prediction
  const { data: paydayPrediction, isLoading: loadingPayday } = useQuery<PaydayPrediction | null>({
    queryKey: ["/api/analytics/payday"],
  });

  // Fetch shortage alerts
  const { data: shortageAlerts = [], isLoading: loadingShortages } = useQuery<ShortageAlert[]>({
    queryKey: ["/api/analytics/shortages"],
  });

  // Fetch spending patterns
  const { data: spendingPatterns = [], isLoading: loadingPatterns } = useQuery<SpendingPattern[]>({
    queryKey: ["/api/analytics/spending-patterns"],
  });

  // Fetch category forecasts
  const { data: categoryForecasts = [], isLoading: loadingForecasts } = useQuery<CategoryForecast[]>({
    queryKey: ["/api/analytics/category-forecasts"],
  });

  // Fetch AI insights
  const { data: insightsData } = useQuery<{ insights: string[] }>({
    queryKey: ["/api/analytics/insights"],
  });

  // Mutations to analyze data
  const analyzePayday = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/payday", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/payday"] });
    },
  });

  const analyzeShortages = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/shortages", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/shortages"] });
    },
  });

  const analyzePatterns = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/spending-patterns", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/spending-patterns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/insights"] });
    },
  });

  const analyzeForecasts = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/category-forecasts", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/category-forecasts"] });
    },
  });

  // Dismiss shortage alert mutation
  const dismissShortageAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/analytics/shortages/${id}`, { status: "dismissed" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/shortages"] });
    },
  });

  const runAllAnalytics = () => {
    analyzePayday.mutate();
    analyzeShortages.mutate();
    analyzePatterns.mutate();
    analyzeForecasts.mutate();
  };

  const isAnalyzing = 
    analyzePayday.isPending || 
    analyzeShortages.isPending || 
    analyzePatterns.isPending || 
    analyzeForecasts.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Insights</h1>
          <p className="text-muted-foreground mt-1">
            AI-powered analytics for smarter financial decisions
          </p>
        </div>
        <Button 
          onClick={runAllAnalytics} 
          disabled={isAnalyzing}
          data-testid="button-analyze-all"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isAnalyzing ? "animate-spin" : ""}`} />
          {isAnalyzing ? "Analyzing..." : "Analyze"}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto" data-testid="tabs-insights">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <BarChart3 className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="chat" data-testid="tab-chat">
            <MessageSquare className="w-4 h-4 mr-2" />
            AI Chat
          </TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            <Bell className="w-4 h-4 mr-2" />
            Alerts
          </TabsTrigger>
          <TabsTrigger value="suggestions" data-testid="tab-suggestions">
            <Lightbulb className="w-4 h-4 mr-2" />
            Tips
          </TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            <Clock className="w-4 h-4 mr-2" />
            Timeline
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* AI Insights */}
          {insightsData && insightsData.insights.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <CardTitle>AI-Powered Insights</CardTitle>
                </div>
                <CardDescription>Personalized recommendations based on your spending</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insightsData.insights.map((insight, index) => (
                    <div 
                      key={index} 
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      data-testid={`text-insight-${index}`}
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-semibold text-primary">{index + 1}</span>
                      </div>
                      <p className="text-sm">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top Row: Payday + Shortages */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Payday Prediction */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    <CardTitle>Next Payday</CardTitle>
                    <ExplainThis
                      topic="Next Payday Prediction"
                      explanation="We analyze your income history to predict when you'll receive your next paycheck. This helps you plan your spending and avoid shortages."
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => analyzePayday.mutate()}
                    disabled={analyzePayday.isPending}
                    data-testid="button-analyze-payday"
                  >
                    <RefreshCw className={`w-4 h-4 ${analyzePayday.isPending ? "animate-spin" : ""}`} />
                  </Button>
                </div>
                <CardDescription>Predicted based on your income history</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingPayday ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : paydayPrediction ? (
                  <div className="space-y-4">
                    <div>
                      <div className="text-3xl font-bold" data-testid="text-payday-date">
                        {new Date(paydayPrediction.nextPaydayDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {new Date(paydayPrediction.nextPaydayDate) < new Date()
                          ? "Overdue"
                          : `${Math.ceil((new Date(paydayPrediction.nextPaydayDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days away`}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <div className="text-sm text-muted-foreground">Frequency</div>
                        <div className="font-semibold capitalize" data-testid="text-payday-type">
                          {paydayPrediction.paydayType}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Expected Amount</div>
                        <div className="font-semibold" data-testid="text-payday-amount">
                          {formatCurrency(parseFloat(paydayPrediction.averageAmount.toString()))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <span className="text-sm text-muted-foreground">Confidence</span>
                      <Badge variant={paydayPrediction.confidence >= 75 ? "default" : "secondary"} data-testid="badge-payday-confidence">
                        {paydayPrediction.confidence}%
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">Not enough income data to predict payday</p>
                    <Button 
                      variant="outline" 
                      onClick={() => analyzePayday.mutate()}
                      data-testid="button-analyze-payday-empty"
                    >
                      Analyze
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Shortage Alerts */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                    <CardTitle>Shortage Alerts</CardTitle>
                    <ExplainThis
                      topic="Shortage Alerts"
                      explanation="These are warnings about potential cash flow issues based on your spending patterns and upcoming bills. Address these early to avoid overdrafts."
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => analyzeShortages.mutate()}
                    disabled={analyzeShortages.isPending}
                    data-testid="button-analyze-shortages"
                  >
                    <RefreshCw className={`w-4 h-4 ${analyzeShortages.isPending ? "animate-spin" : ""}`} />
                  </Button>
                </div>
                <CardDescription>Upcoming potential cash flow issues</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingShortages ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : shortageAlerts.length > 0 ? (
                  <div className="space-y-3">
                    {shortageAlerts.slice(0, 3).map((alert, index) => (
                      <div 
                        key={alert.id} 
                        className="p-3 rounded-lg border border-destructive/20 bg-destructive/5"
                        data-testid={`alert-shortage-${index}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm">
                              {new Date(alert.alertDate).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">{alert.reason}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-sm font-semibold text-destructive">
                              {formatCurrency(parseFloat(alert.projectedShortfall.toString()))}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => dismissShortageAlertMutation.mutate(alert.id)}
                              disabled={dismissShortageAlertMutation.isPending}
                              data-testid={`button-dismiss-shortage-${index}`}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No shortage alerts detected</p>
                    <Button 
                      variant="outline" 
                      onClick={() => analyzeShortages.mutate()}
                      data-testid="button-analyze-shortages-empty"
                    >
                      Analyze Cash Flow
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Spending Patterns */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    <CardTitle>Spending Patterns</CardTitle>
                    <ExplainThis
                      topic="Spending Patterns"
                      explanation="We track your monthly averages and trends by category to help you understand where your money goes. Green trends mean you're spending less, red means more."
                    />
                  </div>
                  <CardDescription>Monthly averages and trends by category</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => analyzePatterns.mutate()}
                  disabled={analyzePatterns.isPending}
                  data-testid="button-analyze-patterns"
                >
                  <RefreshCw className={`w-4 h-4 ${analyzePatterns.isPending ? "animate-spin" : ""}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingPatterns ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : spendingPatterns.length > 0 ? (
                <div className="space-y-3">
                  {spendingPatterns.slice(0, 6).map((pattern) => {
                    const trendPercent = parseFloat(pattern.trendPercentage?.toString() || "0");
                    return (
                      <div 
                        key={pattern.id} 
                        className="flex items-center justify-between p-3 rounded-lg border"
                        data-testid={`pattern-${pattern.category}`}
                      >
                        <div className="flex-1">
                          <div className="font-semibold">{pattern.category}</div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {pattern.peakDay && `Peak day: ${pattern.peakDay}`}
                            {pattern.topMerchant && ` • Top: ${pattern.topMerchant}`}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-semibold">
                              {formatCurrency(parseFloat(pattern.averageMonthly.toString()))}
                            </div>
                            <div className="text-xs text-muted-foreground">/month</div>
                          </div>
                          <Badge
                            variant={pattern.trend === "increasing" ? "destructive" : pattern.trend === "decreasing" ? "default" : "secondary"}
                            className="flex items-center gap-1"
                            data-testid={`badge-trend-${pattern.category}`}
                          >
                            {pattern.trend === "increasing" && <TrendingUp className="w-3 h-3" />}
                            {pattern.trend === "decreasing" && <TrendingDown className="w-3 h-3" />}
                            {pattern.trend === "stable" && <Minus className="w-3 h-3" />}
                            {Math.abs(trendPercent).toFixed(1)}%
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No spending patterns available</p>
                  <Button 
                    variant="outline" 
                    onClick={() => analyzePatterns.mutate()}
                    data-testid="button-analyze-patterns-empty"
                  >
                    Analyze Spending
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category Forecasts */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <CardTitle>Next Month Forecast</CardTitle>
                    <ExplainThis
                      topic="Category Forecasts"
                      explanation="Based on your historical spending, we predict how much you'll spend in each category next month. This helps you budget more accurately."
                    />
                  </div>
                  <CardDescription>Predicted spending for upcoming month</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => analyzeForecasts.mutate()}
                  disabled={analyzeForecasts.isPending}
                  data-testid="button-analyze-forecasts"
                >
                  <RefreshCw className={`w-4 h-4 ${analyzeForecasts.isPending ? "animate-spin" : ""}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingForecasts ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : categoryForecasts.length > 0 ? (
                <div className="space-y-3">
                  {categoryForecasts.slice(0, 6).map((forecast) => {
                    const comparison = parseFloat(forecast.comparisonToAverage?.toString() || "0");
                    return (
                      <div 
                        key={forecast.id} 
                        className="flex items-center justify-between p-3 rounded-lg border"
                        data-testid={`forecast-${forecast.category}`}
                      >
                        <div className="flex-1">
                          <div className="font-semibold">{forecast.category}</div>
                          <div className="text-xs text-muted-foreground">
                            {forecast.forecastMonth}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-semibold">
                              {formatCurrency(parseFloat(forecast.predictedAmount.toString()))}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {comparison > 0 ? "+" : ""}{comparison.toFixed(1)}% vs avg
                            </div>
                          </div>
                          <Badge variant="secondary" data-testid={`badge-confidence-${forecast.category}`}>
                            {forecast.confidence}%
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No forecasts available</p>
                  <Button 
                    variant="outline" 
                    onClick={() => analyzeForecasts.mutate()}
                    data-testid="button-analyze-forecasts-empty"
                  >
                    Generate Forecasts
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Chat Tab */}
        <TabsContent value="chat">
          <ConversationInsights />
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts">
          <PredictiveAlerts />
        </TabsContent>

        {/* Suggestions Tab */}
        <TabsContent value="suggestions">
          <SmartSuggestions />
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <InsightsTimeline />
        </TabsContent>
      </Tabs>
    </div>
  );
}
