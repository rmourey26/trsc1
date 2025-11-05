import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Receipt, 
  Target, 
  TrendingUp, 
  Sparkles, 
  RefreshCw,
  X
} from "lucide-react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface QuickAction {
  id: string;
  label: string;
  icon: any;
  color: string;
  action: () => void;
}

export function QuickActionsFab() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);
  const { toast } = useToast();

  const addTransactionMutation = useMutation({
    mutationFn: async (data: { description: string; amount: string; type: string; category: string }) => {
      return apiRequest("POST", "/api/transactions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Transaction added!",
        description: "Your transaction has been recorded.",
      });
      setShowTransactionDialog(false);
    },
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const actions: QuickAction[] = [
    {
      id: "add-transaction",
      label: "Add Transaction",
      icon: Receipt,
      color: "bg-chart-1",
      action: () => {
        setShowTransactionDialog(true);
        setIsOpen(false);
      },
    },
    {
      id: "create-goal",
      label: "Create Goal",
      icon: Target,
      color: "bg-chart-4",
      action: () => {},
    },
    {
      id: "run-forecast",
      label: "Run Forecast",
      icon: TrendingUp,
      color: "bg-chart-2",
      action: () => {},
    },
    {
      id: "view-insights",
      label: "View Insights",
      icon: Sparkles,
      color: "bg-chart-3",
      action: () => {},
    },
    {
      id: "sync-accounts",
      label: "Sync Accounts",
      icon: RefreshCw,
      color: "bg-primary",
      action: () => {
        toast({
          title: "Syncing accounts...",
          description: "Your accounts are being synchronized.",
        });
        setIsOpen(false);
      },
    },
  ];

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50" data-testid="quick-actions-fab">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-16 right-0 space-y-3 mb-2"
            >
              {actions.map((action, index) => {
                const Icon = action.icon;
                const isLink = ["create-goal", "run-forecast", "view-insights"].includes(action.id);
                const href = 
                  action.id === "create-goal" ? "/dashboard/goals" :
                  action.id === "run-forecast" ? "/dashboard/forecast" :
                  action.id === "view-insights" ? "/dashboard/suggestions" : undefined;

                const button = (
                  <motion.div
                    key={action.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Button
                      onClick={() => {
                        action.action();
                        if (isLink) setIsOpen(false);
                      }}
                      className="w-full justify-start gap-3 h-12 shadow-lg hover-glow-primary"
                      variant="secondary"
                      data-testid={`fab-action-${action.id}`}
                    >
                      <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium">{action.label}</span>
                    </Button>
                  </motion.div>
                );

                return isLink && href ? (
                  <Link key={action.id} href={href}>
                    {button}
                  </Link>
                ) : button;
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button
            size="icon"
            className="w-14 h-14 rounded-full shadow-2xl hover-glow-primary"
            onClick={() => setIsOpen(!isOpen)}
            data-testid="button-fab-toggle"
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                >
                  <X className="w-6 h-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                >
                  <Plus className="w-6 h-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>

        <div className="absolute -top-2 -right-2 pointer-events-none">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-3 h-3 bg-primary rounded-full"
          />
        </div>

        {!isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute -top-10 right-0 bg-popover border rounded-lg px-3 py-1 text-xs whitespace-nowrap shadow-lg"
          >
            Press <kbd className="px-1 py-0.5 bg-muted rounded">⌘K</kbd> or{" "}
            <kbd className="px-1 py-0.5 bg-muted rounded">Ctrl+K</kbd>
          </motion.div>
        )}
      </div>

      <AddTransactionDialog 
        open={showTransactionDialog} 
        onOpenChange={setShowTransactionDialog}
        onSubmit={addTransactionMutation.mutate}
        isPending={addTransactionMutation.isPending}
      />
    </>
  );
}

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  isPending: boolean;
}

function AddTransactionDialog({ open, onOpenChange, onSubmit, isPending }: AddTransactionDialogProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      description,
      amount: type === "expense" ? `-${amount}` : amount,
      type,
      category: "Other",
      date: new Date().toISOString(),
    });
    setDescription("");
    setAmount("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-add-transaction">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Coffee, groceries, etc."
              required
              data-testid="input-transaction-description"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              data-testid="input-transaction-amount"
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === "expense" ? "default" : "outline"}
              onClick={() => setType("expense")}
              className="flex-1"
              data-testid="button-type-expense"
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              onClick={() => setType("income")}
              className="flex-1"
              data-testid="button-type-income"
            >
              Income
            </Button>
          </div>
          <Button type="submit" className="w-full" disabled={isPending} data-testid="button-submit-transaction">
            {isPending ? "Adding..." : "Add Transaction"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
