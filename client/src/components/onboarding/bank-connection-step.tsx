import { useState, useCallback, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Shield, Zap, Check, Loader2, Database, ChevronRight, Lock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { usePlaidLink, PlaidLinkOnSuccess, PlaidLinkOnExit } from "react-plaid-link";

interface BankConnectionStepProps {
  onConnected: (accountCount: number) => void;
  onSkip: () => void;
  onUseSampleData: () => void;
}

export function BankConnectionStep({ onConnected, onSkip, onUseSampleData }: BankConnectionStepProps) {
  const { toast } = useToast();
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoadingLinkToken, setIsLoadingLinkToken] = useState(false);
  const [hasAttemptedPlaidOpen, setHasAttemptedPlaidOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const fetchLinkToken = async () => {
    setIsLoadingLinkToken(true);
    setHasAttemptedPlaidOpen(false);
    try {
      const res = await apiRequest("POST", "/api/banking/plaid/link-token", {});
      const response = await res.json() as { linkToken: string };
      setLinkToken(response.linkToken);
    } catch (error) {
      console.error("[Plaid] Error fetching link token:", error);
      const errorMessage = error instanceof Error ? error.message : 'Please try again.';
      toast({
        title: "Error",
        description: `Failed to initialize Plaid Link: ${errorMessage}`,
        variant: "destructive",
      });
      setLinkToken(null);
    } finally {
      setIsLoadingLinkToken(false);
    }
  };

  const handlePlaidSuccess: PlaidLinkOnSuccess = useCallback(async (publicToken: string, metadata: any) => {
    setIsConnecting(true);
    try {
      const res = await apiRequest("POST", "/api/banking/link", {
        provider: "plaid",
        code: publicToken,
        institutionId: metadata.institution?.institution_id,
      });
      
      const linkResponse = await res.json() as { accounts: Array<{ id: string; accountName: string }> };
      const { accounts: linkedAccounts } = linkResponse;

      if (linkedAccounts && linkedAccounts.length > 0) {
        // Sync each account with individual error handling
        let syncedCount = 0;
        const syncErrors: string[] = [];
        
        for (const account of linkedAccounts) {
          try {
            await apiRequest("POST", "/api/banking/sync", {
              accountId: account.id,
              provider: "plaid",
            });
            syncedCount++;
          } catch (syncError) {
            console.error(`[Plaid] Error syncing account ${account.id}:`, syncError);
            syncErrors.push(account.accountName || account.id);
          }
        }

        // Show appropriate toast based on results
        if (syncedCount === linkedAccounts.length) {
          toast({
            title: "Bank Connected!",
            description: `Successfully connected ${linkedAccounts.length} account${linkedAccounts.length > 1 ? 's' : ''}`,
          });
        } else if (syncedCount > 0) {
          toast({
            title: "Partially Connected",
            description: `Connected ${syncedCount} of ${linkedAccounts.length} accounts. Some accounts failed to sync.`,
          });
        } else {
          toast({
            title: "Connection Issue",
            description: "Accounts linked but failed to sync transactions. You can retry from settings.",
            variant: "destructive",
          });
        }

        // Call onConnected even if some syncs failed (accounts are still linked)
        onConnected(linkedAccounts.length);
      }
    } catch (error) {
      console.error("[Plaid] Error during bank connection:", error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect your bank account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  }, [onConnected, toast]);

  const handlePlaidExit: PlaidLinkOnExit = useCallback((error, metadata) => {
    if (error) {
      console.error("[Plaid] Link error:", error);
      toast({
        title: "Connection Cancelled",
        description: "Bank connection was cancelled.",
      });
    }
    setLinkToken(null);
  }, [toast]);

  const { open: openPlaidLink, ready: plaidReady } = usePlaidLink({
    token: linkToken,
    onSuccess: handlePlaidSuccess,
    onExit: handlePlaidExit,
  });

  useEffect(() => {
    if (linkToken && plaidReady && !hasAttemptedPlaidOpen) {
      setHasAttemptedPlaidOpen(true);
      setTimeout(() => {
        openPlaidLink();
      }, 100);
    }
  }, [linkToken, plaidReady, hasAttemptedPlaidOpen, openPlaidLink]);

  const handleConnectBank = async () => {
    await fetchLinkToken();
  };

  return (
    <div className="space-y-6">
      {/* Trust Messaging - Prominent */}
      <Card className="bg-muted/30 border-chart-4/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-chart-4 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium">Your security, guaranteed</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 text-chart-4" aria-hidden="true" /> Read-only access—we can't move money
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 text-chart-4" aria-hidden="true" /> Bank-level 256-bit encryption
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 text-chart-4" aria-hidden="true" /> You control everything—we just predict
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main options */}
      <div className="space-y-4">
        {/* Connect Bank Option */}
        <Card 
          className="p-6 border-2 border-primary/20 cursor-pointer hover-elevate active-elevate-2"
          onClick={isLoadingLinkToken || isConnecting ? undefined : handleConnectBank}
          data-testid="card-connect-bank"
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center flex-shrink-0">
              {isLoadingLinkToken || isConnecting ? (
                <Loader2 className="w-7 h-7 text-white animate-spin" />
              ) : (
                <Building2 className="w-7 h-7 text-white" />
              )}
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold text-xl">Connect Your Bank</h3>
                  <Badge variant="default" className="text-xs">
                    Recommended
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Securely connect your bank account with Plaid for automatic transaction tracking and AI-powered insights
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-chart-3/10 text-chart-3 text-xs font-medium">
                  <Zap className="w-3 h-3" />
                  Instant Sync
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-chart-4/10 text-chart-4 text-xs font-medium">
                  <Shield className="w-3 h-3" />
                  Bank-Level Security
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  <Check className="w-3 h-3" />
                  Auto-Categorize
                </span>
              </div>

              {!isLoadingLinkToken && !isConnecting && (
                <div className="flex items-center gap-2 text-primary text-sm font-medium pt-1">
                  <span>Connect Now</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
              
              {isConnecting && (
                <p className="text-sm text-muted-foreground italic">
                  Syncing your accounts...
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Sample Data Option */}
        <Card 
          className="p-6 border-2 border-chart-3/20 cursor-pointer hover-elevate active-elevate-2"
          onClick={onUseSampleData}
          data-testid="card-use-sample-data"
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-chart-3 to-chart-4 flex items-center justify-center flex-shrink-0">
              <Database className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <h3 className="font-bold text-xl mb-2">Try with Sample Data</h3>
                <p className="text-sm text-muted-foreground">
                  Explore SaverFlow with 3 months of realistic transactions before connecting your real accounts
                </p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-chart-3/10 text-chart-3 text-xs font-medium">
                  <Check className="w-3 h-3" />
                  90 Days of Data
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-chart-4/10 text-chart-4 text-xs font-medium">
                  <Check className="w-3 h-3" />
                  2 Savings Goals
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  <Check className="w-3 h-3" />
                  AI Insights
                </span>
              </div>

              <div className="flex items-center gap-2 text-chart-3 text-sm font-medium pt-1">
                <span>Load Demo Data</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Security note */}
      <div className="p-4 rounded-lg bg-muted/50 border border-border">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-sm">Your Security is Our Priority</h4>
            <p className="text-sm text-muted-foreground">
              SaverFlow uses Plaid's bank-grade 256-bit encryption. We never store your bank credentials and can only view read-only transaction data.
            </p>
          </div>
        </div>
      </div>

      {/* Skip option */}
      <div className="text-center pt-2">
        <Button
          variant="ghost"
          onClick={onSkip}
          disabled={isLoadingLinkToken || isConnecting}
          data-testid="button-skip-bank-connection"
        >
          I'll do this later
        </Button>
      </div>
    </div>
  );
}
