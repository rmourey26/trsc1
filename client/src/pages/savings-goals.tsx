import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Plus, Target, Calendar, TrendingUp, Zap, Pencil, Trash2, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SavingsGoal, MicroGoal } from "@shared/schema";
import { optimisticGoalUpdate, optimisticGoalDelete } from "@/lib/optimistic-updates";
import { GoalCardsSkeleton } from "@/components/skeletons";
import { format } from "date-fns";

export default function SavingsGoals() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const { toast } = useToast();

  // Edit state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [editName, setEditName] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<SavingsGoal | null>(null);

  // Contribute state
  const [contributeDialogOpen, setContributeDialogOpen] = useState(false);
  const [goalToContribute, setGoalToContribute] = useState<SavingsGoal | null>(null);
  const [contributeAmount, setContributeAmount] = useState("");

  const { data: goals, isLoading: goalsLoading } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: microGoals, isLoading: microGoalsLoading } = useQuery<MicroGoal[]>({
    queryKey: ["/api/micro-goals"],
  });

  const isLoading = goalsLoading || microGoalsLoading;

  const createGoalMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/goals", data);
    },
    ...optimisticGoalUpdate,
    onSuccess: () => {
      optimisticGoalUpdate.onSettled();
      toast({
        title: "Goal created!",
        description: "Your new savings goal has been added.",
      });
      setOpen(false);
      setName("");
      setTargetAmount("");
      setDeadline("");
    },
    onError: (err, variables, context) => {
      optimisticGoalUpdate.onError(err, variables, context);
      toast({
        title: "Error",
        description: "Could not create goal",
        variant: "destructive",
      });
    },
  });

  // Edit goal mutation
  const editGoalMutation = useMutation({
    mutationFn: async (data: { id: string; updates: any }) => {
      return apiRequest("PATCH", `/api/goals/${data.id}`, data.updates);
    },
    ...optimisticGoalUpdate,
    onSuccess: () => {
      optimisticGoalUpdate.onSettled();
      toast({
        title: "Goal updated!",
        description: "Your savings goal has been updated successfully.",
      });
      setEditDialogOpen(false);
      setSelectedGoal(null);
    },
    onError: (err, variables, context) => {
      optimisticGoalUpdate.onError(err, variables, context);
      toast({
        title: "Error",
        description: "Could not update goal",
        variant: "destructive",
      });
    },
  });

  // Delete goal mutation
  const deleteGoalMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/goals/${id}`, {});
    },
    ...optimisticGoalDelete,
    onSuccess: () => {
      optimisticGoalDelete.onSettled();
      toast({
        title: "Goal deleted!",
        description: "Your savings goal has been deleted successfully.",
      });
      setDeleteDialogOpen(false);
      setGoalToDelete(null);
    },
    onError: (err, variables, context) => {
      optimisticGoalDelete.onError(err, variables, context);
      toast({
        title: "Error",
        description: "Could not delete goal",
        variant: "destructive",
      });
    },
  });

  // Contribute to goal mutation
  const contributeGoalMutation = useMutation({
    mutationFn: async (data: { id: string; amount: string }) => {
      return apiRequest("POST", `/api/goals/${data.id}/contribute`, { amount: data.amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Money added!",
        description: "Your contribution has been added to the goal.",
      });
      setContributeDialogOpen(false);
      setGoalToContribute(null);
      setContributeAmount("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not add contribution",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createGoalMutation.mutate({
      name,
      targetAmount,
      currentAmount: "0",
      deadline: deadline ? new Date(deadline).toISOString() : null,
    });
  };

  const handleEditGoal = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setEditName(goal.name);
    setEditTargetAmount(parseFloat(goal.targetAmount).toString());
    setEditDeadline(goal.deadline ? format(new Date(goal.deadline), "yyyy-MM-dd") : "");
    setEditDialogOpen(true);
  };

  const handleDeleteGoal = (goal: SavingsGoal) => {
    setGoalToDelete(goal);
    setDeleteDialogOpen(true);
  };

  const handleContributeGoal = (goal: SavingsGoal) => {
    setGoalToContribute(goal);
    setContributeAmount("");
    setContributeDialogOpen(true);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;

    editGoalMutation.mutate({
      id: selectedGoal.id,
      updates: {
        name: editName,
        targetAmount: editTargetAmount,
        deadline: editDeadline ? new Date(editDeadline).toISOString() : null,
      },
    });
  };

  const handleSubmitContribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalToContribute) return;

    contributeGoalMutation.mutate({
      id: goalToContribute.id,
      amount: contributeAmount,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Savings Goals</h1>
          <p className="text-muted-foreground mt-2">Track your progress toward what matters</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-goal">
              <Plus className="w-4 h-4 mr-2" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Savings Goal</DialogTitle>
              <DialogDescription>
                Set a target and track your progress
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Goal Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Vacation Fund"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  data-testid="input-goal-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Target Amount</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                  data-testid="input-target-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline (Optional)</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  data-testid="input-deadline"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createGoalMutation.isPending} data-testid="button-submit-goal">
                {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/2" />
                <div className="h-4 bg-muted rounded w-1/3 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-2 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-1/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (goals?.length === 0 && microGoals?.length === 0) ? (
        <Card className="text-center py-12">
          <CardContent>
            <Target className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No savings goals yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first goal to start tracking your savings progress
            </p>
            <Button onClick={() => setOpen(true)} data-testid="button-create-first-goal">
              <Plus className="w-4 h-4 mr-2" />
              Create Goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Display savings goals */}
          {goals?.map((goal, index) => {
            const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
            const remaining = parseFloat(goal.targetAmount) - parseFloat(goal.currentAmount);
            
            return (
              <Card key={goal.id} className="hover-elevate transition-all" data-testid={`card-goal-${index}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Target className="w-6 h-6 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="truncate" data-testid={`text-goal-name-${index}`}>{goal.name}</CardTitle>
                        <CardDescription data-testid={`text-goal-amount-${index}`}>
                          ${parseFloat(goal.currentAmount).toFixed(0)} of ${parseFloat(goal.targetAmount).toFixed(0)}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditGoal(goal)}
                        data-testid={`button-edit-goal-${index}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteGoal(goal)}
                        data-testid={`button-delete-goal-${index}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium" data-testid={`text-goal-progress-${index}`}>{progress.toFixed(0)}%</span>
                    </div>
                    <Progress value={Math.min(progress, 100)} className="h-2" data-testid={`progress-goal-${index}`} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Remaining</p>
                      <p className="text-lg font-semibold text-destructive" data-testid={`text-goal-remaining-${index}`}>
                        ${remaining.toFixed(2)}
                      </p>
                    </div>
                    {goal.deadline && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Deadline</p>
                        <p className="text-sm font-medium flex items-center gap-1" data-testid={`text-goal-deadline-${index}`}>
                          <Calendar className="w-3 h-3" />
                          {format(new Date(goal.deadline), "MMM d, yyyy")}
                        </p>
                      </div>
                    )}
                  </div>

                  {progress >= 100 ? (
                    <div className="bg-chart-4/10 text-chart-4 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Goal achieved!
                    </div>
                  ) : (
                    <Button
                      variant="default"
                      className="w-full"
                      onClick={() => handleContributeGoal(goal)}
                      data-testid={`button-contribute-goal-${index}`}
                    >
                      <DollarSign className="w-4 h-4 mr-2" />
                      Add Money
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
          
          {/* Display micro-goals */}
          {microGoals?.map((microGoal) => {
            const totalSaved = parseFloat(microGoal.totalSaved || "0");
            const monthlyTarget = parseFloat(microGoal.saveAmount || "0");
            const progress = monthlyTarget > 0 ? Math.min((totalSaved / monthlyTarget) * 100, 100) : 0;
            
            return (
              <Card key={microGoal.id} className="hover-elevate transition-all border-primary/20" data-testid={`card-microgoal-${microGoal.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Zap className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle>{microGoal.name}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            <Zap className="w-3 h-3 mr-1" />
                            Auto
                          </Badge>
                        </div>
                        <CardDescription className="mt-1">
                          ${totalSaved.toFixed(0)} saved
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">This month</span>
                      <span className="font-medium">{progress.toFixed(0)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Auto-save</p>
                      <p className="text-lg font-semibold text-primary">
                        ${parseFloat(microGoal.saveAmount).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Trigger</p>
                      <p className="text-sm font-medium capitalize">
                        {microGoal.triggerType.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="bg-primary/5 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    <span className="text-muted-foreground">Automated savings rule</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle>Why Set Savings Goals?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Savings goals help you stay motivated and focused on what matters most to you. Whether it's a vacation, emergency fund, or down payment, having a clear target makes saving easier.
          </p>
          <p>
            SaverFlow's AI will analyze your spending and suggest ways to reach your goals faster.
          </p>
        </CardContent>
      </Card>

      {/* Edit Goal Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Savings Goal</DialogTitle>
            <DialogDescription>
              Update your goal details
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Goal Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                data-testid="input-edit-goal-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-target">Target Amount</Label>
              <Input
                id="edit-target"
                type="number"
                step="0.01"
                value={editTargetAmount}
                onChange={(e) => setEditTargetAmount(e.target.value)}
                required
                data-testid="input-edit-target-amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-deadline">Deadline (Optional)</Label>
              <Input
                id="edit-deadline"
                type="date"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                data-testid="input-edit-deadline"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={editGoalMutation.isPending} data-testid="button-submit-edit-goal">
                {editGoalMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)} data-testid="button-cancel-edit-goal">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Goal Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Goal?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{goalToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-goal">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => goalToDelete && deleteGoalMutation.mutate(goalToDelete.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-goal"
            >
              {deleteGoalMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Contribute to Goal Dialog */}
      <Dialog open={contributeDialogOpen} onOpenChange={setContributeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Money to Goal</DialogTitle>
            <DialogDescription>
              Contribute to "{goalToContribute?.name}"
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitContribute} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contribute-amount">Amount</Label>
              <Input
                id="contribute-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={contributeAmount}
                onChange={(e) => setContributeAmount(e.target.value)}
                required
                data-testid="input-contribute-amount"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={contributeGoalMutation.isPending} data-testid="button-submit-contribute">
                {contributeGoalMutation.isPending ? "Adding..." : "Add Money"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setContributeDialogOpen(false)} data-testid="button-cancel-contribute">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
