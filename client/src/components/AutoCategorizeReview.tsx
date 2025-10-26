import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Tag, Check, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  date: string;
  description: string;
  amount: string;
  type: "income" | "expense" | "transfer";
  category?: string;
  categoryConfidence?: number;
  categorySource?: "ai" | "rules" | "manual";
  reviewStatus?: "pending" | "approved" | "rejected";
}

export default function AutoCategorizeReview() {
  const { toast } = useToast();

  const { data: uncategorized, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions/uncategorized"],
  });

  const categorizeMutation = useMutation({
    mutationFn: async (transactionId: string) => {
      return apiRequest("POST", `/api/transactions/${transactionId}/categorize`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/uncategorized"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Transaction categorized",
        description: "AI has automatically categorized this transaction.",
      });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      return apiRequest("PATCH", `/api/transactions/${id}/review`, { reviewStatus: status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/uncategorized"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary" />
            <CardTitle>AutoCategorize+™</CardTitle>
          </div>
          <CardDescription>AI-powered transaction categorization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!uncategorized || uncategorized.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary" />
            <CardTitle>AutoCategorize+™</CardTitle>
          </div>
          <CardDescription>AI-powered transaction categorization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-2">
            <div className="w-12 h-12 rounded-lg bg-primary/10 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">All transactions categorized!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary" />
              <CardTitle>AutoCategorize+™</CardTitle>
            </div>
            <CardDescription>Review AI-suggested categories</CardDescription>
          </div>
          <Badge variant="outline">{uncategorized.length} pending</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {uncategorized.slice(0, 3).map((transaction) => (
            <div 
              key={transaction.id} 
              className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30 hover-elevate"
              data-testid={`autocategorize-transaction-${transaction.id}`}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{transaction.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-muted-foreground">
                    ${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                  </p>
                  {transaction.category && (
                    <Badge variant="secondary" className="text-xs">
                      {transaction.category}
                      {transaction.categoryConfidence && (
                        <span className="ml-1 opacity-70">
                          ({Math.round(transaction.categoryConfidence * 100)}%)
                        </span>
                      )}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {transaction.category ? (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => reviewMutation.mutate({ id: transaction.id, status: "approved" })}
                      disabled={reviewMutation.isPending}
                      data-testid={`button-approve-${transaction.id}`}
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => reviewMutation.mutate({ id: transaction.id, status: "rejected" })}
                      disabled={reviewMutation.isPending}
                      data-testid={`button-reject-${transaction.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => categorizeMutation.mutate(transaction.id)}
                    disabled={categorizeMutation.isPending}
                    data-testid={`button-categorize-${transaction.id}`}
                  >
                    {categorizeMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Categorize"
                    )}
                  </Button>
                )}
              </div>
            </div>
          ))}
          {uncategorized.length > 3 && (
            <p className="text-sm text-center text-muted-foreground pt-2">
              +{uncategorized.length - 3} more transactions to review
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
