import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Wallet, CreditCard, PiggyBank, TrendingUp, TrendingDown, RefreshCw, Building, PenLine, Loader2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Account, Transaction } from "@shared/schema";
import CashPulseSync from "@/components/CashPulseSync";
import { usePlaidLink, PlaidLinkOnSuccess, PlaidLinkOnExit } from "react-plaid-link";

type LinkMethod = "selection" | "manual" | "plaid";

export default function Accounts() {
  const [open, setOpen] = useState(false);
  const [linkMethod, setLinkMethod] = useState<LinkMethod>("selection");
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] = useState("");
  const [balance, setBalance] = useState("");
  const [institution, setInstitution] = useState("");
  const [lastFour, setLastFour] = useState("");
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  // Plaid state
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoadingLinkToken, setIsLoadingLinkToken] = useState(false);
  const [hasAttemptedPlaidOpen, setHasAttemptedPlaidOpen] = useState(false);

  // Balance update state
  const [balanceDialogOpen, setBalanceDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [newBalance, setNewBalance] = useState("");

  const { data: accounts, isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const createAccountMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/accounts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      toast({
        title: "Account connected!",
        description: "Your account has been successfully added.",
      });
      handleCloseDialog();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not connect account",
        variant: "destructive",
      });
    },
  });

  // Update balance mutation
  const updateBalanceMutation = useMutation({
    mutationFn: async (data: { id: string; balance: string }) => {
      return apiRequest("PATCH", `/api/accounts/${data.id}`, { balance: data.balance });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      toast({
        title: "Balance updated!",
        description: "Your account balance has been updated successfully.",
      });
      setBalanceDialogOpen(false);
      setSelectedAccount(null);
      setNewBalance("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not update balance",
        variant: "destructive",
      });
    },
  });

  const handleCloseDialog = () => {
    setOpen(false);
    setLinkMethod("selection");
    setAccountName("");
    setAccountType("");
    setBalance("");
    setInstitution("");
    setLastFour("");
    setLinkToken(null);
    setHasAttemptedPlaidOpen(false);
  };

  const handleMethodSelect = async (method: "manual" | "plaid") => {
    if (method === "manual") {
      setLinkMethod("manual");
    } else {
      setLinkMethod("plaid");
      // Keep dialog open - Plaid Link will overlay on top
      await fetchLinkToken();
    }
  };

  const fetchLinkToken = async () => {
    // Don't fetch if not authenticated
    if (!isAuthenticated) {
      console.log("[Plaid] Skipping link token fetch - user not authenticated");
      setLinkMethod("selection");
      toast({
        title: "Session Expired",
        description: "Please sign in again to connect your bank account.",
        variant: "destructive",
      });
      // Redirect to login
      window.location.href = "/";
      return;
    }
    
    console.log("[Plaid] Fetching link token...");
    setIsLoadingLinkToken(true);
    setHasAttemptedPlaidOpen(false);
    try {
      const res = await apiRequest("POST", "/api/banking/plaid/link-token", {});
      const response = await res.json() as { linkToken: string };
      console.log("[Plaid] Link token received:", response.linkToken.substring(0, 20) + "...");
      setLinkToken(response.linkToken);
    } catch (error) {
      console.error("[Plaid] Error fetching link token:", error);
      console.error("[Plaid] Error details:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        type: typeof error,
        errorObject: error,
      });
      
      const errorMessage = error instanceof Error ? error.message : 'Please try again.';
      
      // Try to parse backend error message from response
      let backendMessage = errorMessage;
      try {
        // Extract message from error string if it contains JSON
        const jsonMatch = errorMessage.match(/\{.*\}/);
        if (jsonMatch) {
          const errorData = JSON.parse(jsonMatch[0]);
          backendMessage = errorData.message || errorData.error || errorMessage;
        }
      } catch (e) {
        // If parsing fails, use the original error message
      }
      
      // Check if it's a 401 authentication error
      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('Session')) {
        toast({
          title: "Session Expired",
          description: backendMessage.includes('session') || backendMessage.includes('sign in') 
            ? backendMessage 
            : "Your session has expired. Please sign in again to connect your bank account.",
          variant: "destructive",
        });
        // Close the dialog and redirect to login
        setOpen(false);
        setTimeout(() => {
          window.location.href = "/";
        }, 1500);
      } else {
        toast({
          title: "Error",
          description: `Failed to initialize Plaid Link: ${backendMessage}`,
          variant: "destructive",
        });
      }
      
      setLinkMethod("selection");
      setLinkToken(null);
    } finally {
      setIsLoadingLinkToken(false);
    }
  };

  const handlePlaidSuccess: PlaidLinkOnSuccess = useCallback(async (publicToken: string, metadata: any) => {
    console.log("[Plaid] SUCCESS CALLBACK TRIGGERED!");
    console.log("[Plaid] Public token:", publicToken?.substring(0, 15) + "...");
    console.log("[Plaid] Metadata:", JSON.stringify(metadata, null, 2));
    
    try {
      console.log("[Plaid] Making API request to /api/banking/link...");
      const res = await apiRequest("POST", "/api/banking/link", {
        provider: "plaid",
        code: publicToken,
        institutionId: metadata.institution?.institution_id,
      });
      
      console.log("[Plaid] API response status:", res.status);
      
      const linkResponse = await res.json() as { accounts: Array<{ id: string; accountName: string }> };

      console.log("[Plaid] Link response received:", { 
        accountCount: linkResponse.accounts?.length,
        accounts: linkResponse.accounts
      });

      const { accounts: linkedAccounts } = linkResponse;

      if (linkedAccounts && linkedAccounts.length > 0) {
        console.log(`[Plaid] Syncing ${linkedAccounts.length} accounts...`);
        // Sync each account using stored credentials (backend handles tokens)
        for (const account of linkedAccounts) {
          console.log(`[Plaid] Syncing account: ${account.accountName}`);
          await apiRequest("POST", "/api/banking/sync", {
            accountId: account.id,
          });
        }
        console.log("[Plaid] All accounts synced successfully");
      }

      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });

      toast({
        title: "Success!",
        description: `Connected ${linkedAccounts.length} account${linkedAccounts.length > 1 ? 's' : ''} and synced transactions.`,
      });

      handleCloseDialog();
    } catch (error) {
      console.error("[Plaid] Error linking account:", error);
      toast({
        title: "Error",
        description: "Failed to link account. Please try again.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const handlePlaidExit: PlaidLinkOnExit = useCallback((error, metadata) => {
    console.log("[Plaid] EXIT CALLBACK TRIGGERED");
    console.log("[Plaid] Exit error:", error);
    console.log("[Plaid] Exit metadata:", metadata);
    
    if (error) {
      console.error("[Plaid] Link error details:", JSON.stringify(error, null, 2));
      toast({
        title: "Connection cancelled",
        description: error.display_message || "Failed to connect account.",
        variant: "destructive",
      });
    } else {
      console.log("[Plaid] User closed Plaid Link without error");
    }
    setLinkMethod("selection");
  }, [toast]);

  const { open: openPlaidLink, ready: plaidReady, error: plaidError } = usePlaidLink({
    token: linkToken || null,
    onSuccess: handlePlaidSuccess,
    onExit: handlePlaidExit,
    onLoad: () => {
      console.log("[Plaid] Link loaded successfully!");
    },
    onEvent: (eventName, metadata) => {
      console.log("[Plaid] Event:", eventName, metadata);
    },
  });
  
  // Log when plaidReady or error changes
  useEffect(() => {
    console.log("[Plaid] State changed:", {
      ready: plaidReady,
      hasToken: !!linkToken,
      tokenPreview: linkToken?.substring(0, 20) + "...",
      error: plaidError
    });
    
    if (plaidError) {
      console.error("[Plaid] Initialization error:", plaidError);
      toast({
        title: "Plaid Link Error",
        description: plaidError.message || "Failed to load Plaid Link. Please try again.",
        variant: "destructive",
      });
    }
  }, [plaidReady, linkToken, plaidError, toast]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAccountMutation.mutate({
      accountName,
      accountType,
      balance,
      institution,
      lastFour,
      isConnected: true,
    });
  };

  const handleUpdateBalance = (account: Account) => {
    setSelectedAccount(account);
    setNewBalance(parseFloat(account.balance).toString());
    setBalanceDialogOpen(true);
  };

  const handleSubmitBalanceUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    updateBalanceMutation.mutate({
      id: selectedAccount.id,
      balance: newBalance,
    });
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case "checking":
        return Wallet;
      case "savings":
        return PiggyBank;
      case "credit":
        return CreditCard;
      default:
        return Wallet;
    }
  };

  const getTransactionsForAccount = (accountId: string) => {
    return transactions?.filter(t => t.accountId === accountId) || [];
  };

  useEffect(() => {
    console.log("[Plaid] useEffect state:", {
      linkMethod,
      hasLinkToken: !!linkToken,
      plaidReady,
      isLoadingLinkToken,
      hasAttemptedPlaidOpen
    });
    
    if (linkMethod === "plaid" && linkToken && plaidReady && !isLoadingLinkToken && !hasAttemptedPlaidOpen) {
      console.log("[Plaid] All conditions met, opening Plaid Link...");
      setHasAttemptedPlaidOpen(true);
      // Close dialog before opening Plaid Link to avoid conflicts
      setOpen(false);
      // Small delay to ensure dialog closes before Plaid Link opens
      setTimeout(() => {
        console.log("[Plaid] Calling openPlaidLink()...");
        openPlaidLink();
      }, 100);
    }
  }, [linkMethod, linkToken, plaidReady, isLoadingLinkToken, hasAttemptedPlaidOpen, openPlaidLink]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Accounts</h1>
          <p className="text-muted-foreground mt-2">Manage your connected accounts</p>
        </div>
        <Dialog open={open} onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCloseDialog();
          } else {
            setOpen(isOpen);
          }
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-account">
              <Plus className="w-4 h-4 mr-2" />
              Link Bank
            </Button>
          </DialogTrigger>
          <DialogContent>
            {linkMethod === "selection" && (
              <>
                <DialogHeader>
                  <DialogTitle>Connect Bank Account</DialogTitle>
                  <DialogDescription>
                    Choose how you'd like to connect your account
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <button
                    onClick={() => handleMethodSelect("plaid")}
                    className="w-full p-6 rounded-lg border-2 border-border hover-elevate active-elevate-2 transition-all text-left group"
                    data-testid="button-select-plaid"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">Connect with Plaid</h3>
                        <p className="text-sm text-muted-foreground">
                          Securely connect your bank account with real-time transaction sync
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleMethodSelect("manual")}
                    className="w-full p-6 rounded-lg border-2 border-border hover-elevate active-elevate-2 transition-all text-left group"
                    data-testid="button-select-manual"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <PenLine className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">Enter Manually</h3>
                        <p className="text-sm text-muted-foreground">
                          Add account details manually for demo purposes
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </>
            )}

            {linkMethod === "manual" && (
              <>
                <DialogHeader>
                  <DialogTitle>Connect Bank Account</DialogTitle>
                  <DialogDescription>
                    Add a new account to track your flow (Demo mode - mock data)
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="accountName">Account Nickname</Label>
                    <Input
                      id="accountName"
                      placeholder="e.g., Main Checking"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      required
                      data-testid="input-account-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountType">Account Type</Label>
                    <Select value={accountType} onValueChange={setAccountType} required>
                      <SelectTrigger data-testid="select-account-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="checking">Checking</SelectItem>
                        <SelectItem value="savings">Savings</SelectItem>
                        <SelectItem value="credit">Credit Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="institution">Bank/Institution</Label>
                    <Input
                      id="institution"
                      placeholder="e.g., Chase"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      required
                      data-testid="input-institution"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastFour">Last 4 Digits</Label>
                    <Input
                      id="lastFour"
                      placeholder="1234"
                      value={lastFour}
                      onChange={(e) => setLastFour(e.target.value.slice(0, 4))}
                      required
                      maxLength={4}
                      data-testid="input-last-four"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="balance">Current Balance</Label>
                    <Input
                      id="balance"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={balance}
                      onChange={(e) => setBalance(e.target.value)}
                      required
                      data-testid="input-balance"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setLinkMethod("selection")}
                      data-testid="button-back-to-selection"
                    >
                      Back
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      disabled={createAccountMutation.isPending} 
                      data-testid="button-submit-account"
                    >
                      {createAccountMutation.isPending ? "Connecting..." : "Link Bank"}
                    </Button>
                  </div>
                </form>
              </>
            )}

            {linkMethod === "plaid" && (
              <>
                <DialogHeader>
                  <DialogTitle>Connect with Plaid</DialogTitle>
                  <DialogDescription>
                    Initializing secure connection...
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">
                    {isLoadingLinkToken ? "Setting up secure connection..." : "Opening Plaid Link..."}
                  </p>
                  
                  <div className="w-full max-w-md p-4 rounded-lg bg-muted/50 border border-border space-y-2">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <Building className="w-4 h-4 text-primary" />
                      Sandbox Test Credentials
                    </h4>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p><strong>Username:</strong> user_good</p>
                      <p><strong>Password:</strong> pass_good</p>
                      <p><strong>Phone:</strong> 415-555-0011 or +14155550011</p>
                      <p><strong>SMS Code:</strong> 123456</p>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2 border-t border-border">
                      Plaid sandbox uses specific test phone numbers. In production, you'll use your real credentials.
                    </p>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => setLinkMethod("selection")}
                    data-testid="button-cancel-plaid"
                  >
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {accountsLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/2" />
                <div className="h-4 bg-muted rounded w-1/3 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : accounts?.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No accounts connected</h3>
            <p className="text-muted-foreground mb-4">
              Connect your first account to start tracking your flow
            </p>
            <Button onClick={() => setOpen(true)} data-testid="button-connect-first-account">
              <Plus className="w-4 h-4 mr-2" />
              Link Bank
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {accounts?.map((account, index) => {
            const Icon = getAccountIcon(account.accountType);
            const accountTransactions = getTransactionsForAccount(account.id);
            const recentTransactions = accountTransactions.slice(0, 5);

            return (
              <Card key={account.id} className="hover-elevate transition-all" data-testid={`card-account-${index}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl" data-testid={`text-account-name-${index}`}>{account.accountName}</CardTitle>
                        <CardDescription data-testid={`text-account-details-${index}`}>
                          {account.institution} •••• {account.lastFour}
                        </CardDescription>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Shield className="h-3 w-3 text-chart-4" aria-hidden="true" />
                          <span>Read-only • Recently synced</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Badge variant={account.isConnected ? "default" : "secondary"} data-testid={`badge-account-status-${index}`}>
                        {account.isConnected ? "Connected" : "Disconnected"}
                      </Badge>
                      <CashPulseSync account={account} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
                    <p className="text-3xl font-bold" data-testid={`text-account-balance-${index}`}>
                      ${parseFloat(account.balance).toFixed(2)}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleUpdateBalance(account)}
                    data-testid={`button-update-balance-${index}`}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Update Balance
                  </Button>

                  {recentTransactions.length > 0 && (
                    <div className="pt-4 border-t space-y-3">
                      <p className="text-sm font-medium text-muted-foreground">Recent Activity</p>
                      {recentTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {transaction.type === 'income' ? (
                              <TrendingUp className="w-4 h-4 text-chart-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-destructive" />
                            )}
                            <span className="text-sm truncate max-w-[150px]">
                              {transaction.description}
                            </span>
                          </div>
                          <span className={`text-sm font-semibold ${
                            transaction.type === 'income' ? 'text-chart-4' : 'text-destructive'
                          }`}>
                            {transaction.type === 'income' ? '+' : '-'}$
                            {Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Update Balance Dialog */}
      <Dialog open={balanceDialogOpen} onOpenChange={setBalanceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Account Balance</DialogTitle>
            <DialogDescription>
              Update the balance for {selectedAccount?.accountName}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitBalanceUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-balance">New Balance</Label>
              <Input
                id="new-balance"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={newBalance}
                onChange={(e) => setNewBalance(e.target.value)}
                required
                data-testid="input-new-balance"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={updateBalanceMutation.isPending} data-testid="button-submit-balance">
                {updateBalanceMutation.isPending ? "Updating..." : "Update Balance"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setBalanceDialogOpen(false)} data-testid="button-cancel-balance">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
