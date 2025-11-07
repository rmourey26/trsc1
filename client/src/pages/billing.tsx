import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  CreditCard,
  Check,
  Crown,
  Pause,
  Play,
  XCircle,
  AlertCircle,
  ArrowUpCircle,
  Calendar,
  DollarSign,
} from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

interface UserData {
  id: string;
  email: string;
  subscriptionTier: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  subscriptionStartedAt: string | null;
  subscriptionPausedAt: string | null;
  subscriptionCancelledAt: string | null;
  billingCycle: string | null;
  paymentMethodLast4: string | null;
  paymentMethodBrand: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  subscriptionPrice: string | null;
}

interface CancelPreviewData {
  isEligibleForRefund: boolean;
  refundAmount?: number;
  refundPercentage?: number;
  daysUsed?: number;
  daysRemaining?: number;
  daysInPeriod?: number;
  dailyRate?: number;
  subscriptionPrice?: number;
  tier?: string;
  message?: string;
}

export default function Billing() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [cancelPreview, setCancelPreview] = useState<CancelPreviewData | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const { data: user, isLoading } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
  });

  // Fetch cancellation preview when dialog opens
  const { data: previewData, isLoading: isLoadingPreview } = useQuery<CancelPreviewData>({
    queryKey: ["/api/user/subscription/cancel-preview"],
    enabled: showCancelDialog && user?.subscriptionTier !== "free_trial",
  });

  const pauseSubscriptionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/user/subscription/pause", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Subscription paused",
        description: "Your subscription has been paused. Resume anytime.",
      });
    },
    onError: () => {
      toast({
        title: "Pause failed",
        description: "Failed to pause subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resumeSubscriptionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/user/subscription/resume", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Subscription resumed",
        description: "Your subscription is now active again.",
      });
    },
    onError: () => {
      toast({
        title: "Resume failed",
        description: "Failed to resume subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/user/subscription/cancel", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setShowCancelDialog(false);
      
      const refundInfo = data.refund;
      const description = refundInfo && refundInfo.amount > 0
        ? `Your subscription has been cancelled. A prorated credit of $${refundInfo.amount.toFixed(2)} (${refundInfo.percentage}% of your subscription) for ${refundInfo.daysRefunded} unused days has been issued and will automatically apply to future purchases.`
        : "Your subscription has been cancelled. Your access has ended immediately. You can subscribe anytime to regain access.";
      
      toast({
        title: "Subscription cancelled",
        description,
      });
    },
    onError: () => {
      toast({
        title: "Cancellation failed",
        description: "Failed to cancel subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getTierDetails = (tier: string) => {
    const details = {
      free_trial: {
        name: "7-Day Free Trial",
        price: "$0",
        features: ["All Plus features unlocked", "90-day forecast with AI", "Limited to 7 days"],
      },
      plus: {
        name: "SaverFlow Plus",
        price: "$4.99",
        features: ["Unlimited bank connections", "90-day forecast with AI", "SmartSave™ suggestions", "FlowScore™ wellness tracking"],
      },
      pro: {
        name: "SaverFlow Pro",
        price: "$4.99",
        features: ["All Plus features", "Scenario Builder 2.0™", "Income smoothing", "Priority support"],
      },
      business: {
        name: "SaverFlow Business",
        price: "$4.99",
        features: ["All Pro features", "Multi-account dashboards", "Tax reserve automation", "Dedicated account manager"],
      },
    };
    return details[tier as keyof typeof details] || details.free_trial;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
      active: { variant: "default", label: "Active" },
      paused: { variant: "secondary", label: "Paused" },
      cancelled: { variant: "destructive", label: "Cancelled" },
      trial_ended: { variant: "destructive", label: "Trial Ended" },
    };
    const config = variants[status] || variants.active;
    return <Badge variant={config.variant} data-testid={`badge-status-${status}`}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Billing & Subscription</h1>
          <p className="text-muted-foreground mt-2">Loading your billing information...</p>
        </div>
      </div>
    );
  }

  const tierDetails = getTierDetails(user?.subscriptionTier || "free_trial");

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Billing & Subscription</h1>
          <p className="text-muted-foreground mt-2">Manage your subscription and payment methods</p>
        </div>
        <CreditCard className="w-8 h-8 text-primary" />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Current Plan Card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-2xl">{tierDetails.name}</CardTitle>
                {user?.subscriptionTier !== "free_trial" && <Crown className="w-6 h-6 text-primary" />}
              </div>
              {getStatusBadge(user?.subscriptionStatus || "active")}
            </div>
            <CardDescription>
              {user?.subscriptionTier === "free_trial" && user?.trialEndsAt && (
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Trial ends {new Date(user.trialEndsAt).toLocaleDateString()}
                </span>
              )}
              {user?.subscriptionTier !== "free_trial" && user?.currentPeriodEnd && (
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Next billing date: {new Date(user.currentPeriodEnd).toLocaleDateString()}
                </span>
              )}
              {user?.subscriptionTier !== "free_trial" && user?.billingCycle && !user?.currentPeriodEnd && (
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Billed {user.billingCycle}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold" data-testid="text-plan-price">{tierDetails.price}</span>
                {user?.billingCycle && <span className="text-muted-foreground">/ {user.billingCycle === "monthly" ? "month" : "year"}</span>}
              </div>
              
              {user?.subscriptionTier !== "free_trial" && (
                <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/30">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-chart-4">
                      💰 Average ROI: 70x your subscription cost
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Users save $347/month on average - pays for itself in &lt;1 day
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <p className="font-semibold">Plan includes:</p>
              <ul className="space-y-2">
                {tierDetails.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trial Warning */}
            {user?.subscriptionTier === "free_trial" && user?.trialEndsAt && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-md flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-medium">
                    Your free trial ends in{" "}
                    <span className="font-bold">
                      {Math.max(0, Math.ceil((new Date(user.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}
                    </span>{" "}
                    days
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Choose a plan to keep using all SaverFlow features
                  </p>
                </div>
              </div>
            )}

            {/* Subscription Actions */}
            <div className="flex flex-wrap gap-2 pt-4">
              <Button
                variant="default"
                onClick={() => navigate("/pricing")}
                data-testid="button-view-plans"
              >
                <ArrowUpCircle className="w-4 h-4 mr-2" />
                {user?.subscriptionTier === "free_trial" ? "Choose Plan" : "Upgrade Plan"}
              </Button>

              {user?.subscriptionTier !== "free_trial" && user?.subscriptionStatus === "active" && (
                <Button
                  variant="outline"
                  onClick={() => pauseSubscriptionMutation.mutate()}
                  disabled={pauseSubscriptionMutation.isPending}
                  data-testid="button-pause-subscription"
                >
                  <Pause className="w-4 h-4 mr-2" />
                  Pause Subscription
                </Button>
              )}

              {user?.subscriptionStatus === "paused" && (
                <Button
                  variant="outline"
                  onClick={() => resumeSubscriptionMutation.mutate()}
                  disabled={resumeSubscriptionMutation.isPending}
                  data-testid="button-resume-subscription"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Resume Subscription
                </Button>
              )}

              {user?.subscriptionTier !== "free_trial" && user?.subscriptionStatus !== "cancelled" && user?.subscriptionStatus !== "trial_ended" && (
                <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" data-testid="button-cancel-subscription-trigger">
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel Subscription
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel your subscription?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {isLoadingPreview ? (
                          "Calculating your credit..."
                        ) : previewData?.isEligibleForRefund && previewData.refundAmount ? (
                          <div className="space-y-3 pt-2">
                            <div className="p-4 bg-primary/10 border border-primary/20 rounded-md space-y-2">
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-primary" />
                                <p className="font-semibold">
                                  Prorated Credit: ${previewData.refundAmount.toFixed(2)}
                                </p>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                You've used {previewData.daysUsed} of {previewData.daysInPeriod} days in your current billing period. You'll receive a {previewData.refundPercentage}% credit for the {previewData.daysRemaining} unused days.
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Credit will be issued and automatically applied to future purchases.
                              </p>
                            </div>
                            <p className="text-sm">
                              After cancellation, your access will end immediately. You can resubscribe anytime.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2 pt-2">
                            <p>Your subscription will be cancelled immediately and your access will end. You can resubscribe anytime.</p>
                            {previewData?.message && (
                              <p className="text-sm text-muted-foreground">{previewData.message}</p>
                            )}
                          </div>
                        )}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="button-cancel-dialog">Keep Subscription</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => cancelSubscriptionMutation.mutate()}
                        disabled={cancelSubscriptionMutation.isPending || isLoadingPreview}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        data-testid="button-confirm-cancel"
                      >
                        {cancelSubscriptionMutation.isPending ? "Cancelling..." : "Cancel Subscription"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payment Method Card */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>Manage your payment information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.paymentMethodLast4 && user?.paymentMethodBrand ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
                  <CreditCard className="w-8 h-8 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium capitalize" data-testid="text-payment-brand">
                      {user.paymentMethodBrand}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid="text-payment-last4">
                      •••• {user.paymentMethodLast4}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full" data-testid="button-update-payment">
                  Update Payment Method
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground text-center py-4">
                  No payment method on file
                </p>
                <Button variant="outline" size="sm" className="w-full" data-testid="button-add-payment">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Add Payment Method
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
