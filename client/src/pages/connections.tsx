import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Building2, Shield, Trash2, Link as LinkIcon, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import type { Account } from "@shared/schema";
import { SectionHeader } from "@/components/section-header";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import CashPulseSync from "@/components/CashPulseSync";

export default function Connections() {
  const { toast } = useToast();
  
  const { data: accounts, isLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const disconnectMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return apiRequest("POST", `/api/accounts/${accountId}/disconnect`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Connection removed",
        description: "Your bank account has been disconnected. Your data remains safe.",
      });
    },
  });

  const deleteDataMutation = useMutation({
    mutationFn: async (accountId: string) => {
      return apiRequest("DELETE", `/api/accounts/${accountId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Data deleted",
        description: "All account data has been permanently removed.",
      });
    },
  });

  const connectedAccounts = accounts?.filter(acc => acc.isConnected) || [];
  const disconnectedAccounts = accounts?.filter(acc => !acc.isConnected) || [];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Connections"
        description="Manage your connected bank accounts and data"
      />

      {/* Security Summary */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Security & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>SaverFlow uses read-only access to view your transactions. We never move your money, and you can disconnect or delete your data anytime.</p>
          <div className="flex flex-wrap gap-3 mt-3">
            <Link href="/privacy">
              <Button variant="ghost" size="sm" className="h-auto py-1" data-testid="link-privacy">
                Privacy Policy
                <ExternalLink className="ml-1 w-3 h-3" />
              </Button>
            </Link>
            <Link href="/terms">
              <Button variant="ghost" size="sm" className="h-auto py-1" data-testid="link-terms">
                Terms of Service
                <ExternalLink className="ml-1 w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Connected Accounts */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Connected Accounts</h3>
        
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : connectedAccounts.length > 0 ? (
          <div className="space-y-3">
            {connectedAccounts.map((account) => (
              <Card key={account.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium">{account.institution}</h4>
                          <Badge variant="secondary" className="text-xs">
                            <LinkIcon className="w-3 h-3 mr-1" />
                            Connected
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {account.accountName} •••• {account.lastFour}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <CashPulseSync account={account as any} />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`button-disconnect-${account.id}`}
                          >
                            Disconnect
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Disconnect {account.institution}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will stop syncing new transactions from {account.institution}. Your existing data will remain safe and visible in SaverFlow.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-testid="button-cancel-disconnect">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => disconnectMutation.mutate(account.id)}
                              data-testid="button-confirm-disconnect"
                            >
                              Disconnect
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            data-testid={`button-delete-${account.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete all data from {account.institution}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. All transactions, forecasts, and related data from this account will be permanently deleted.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteDataMutation.mutate(account.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              data-testid="button-confirm-delete"
                            >
                              Delete Data
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No connected accounts</p>
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="mt-3">
                  Connect a Bank
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Disconnected Accounts */}
      {disconnectedAccounts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Disconnected Accounts</h3>
          <div className="space-y-3">
            {disconnectedAccounts.map((account) => (
              <Card key={account.id} className="opacity-60">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium">{account.institution}</h4>
                          <Badge variant="outline" className="text-xs">
                            Disconnected
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {account.accountName} •••• {account.lastFour}
                        </p>
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          data-testid={`button-delete-disconnected-${account.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete all data from {account.institution}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. All historical data from this disconnected account will be permanently deleted.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteDataMutation.mutate(account.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete Data
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
