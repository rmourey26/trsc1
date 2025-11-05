import { queryClient } from "./queryClient";
import type { Transaction, SavingsGoal, Suggestion } from "@shared/schema";

export type OptimisticTransaction = Transaction & { _optimistic?: boolean };
export type OptimisticGoal = SavingsGoal & { _optimistic?: boolean };
export type OptimisticSuggestion = Suggestion & { _optimistic?: boolean };

export const optimisticTransactionUpdate = {
  onMutate: async (newTransaction: Partial<Transaction> & { id?: string }) => {
    await queryClient.cancelQueries({ queryKey: ["/api/transactions"] });

    const previousTransactions = queryClient.getQueryData<Transaction[]>(["/api/transactions"]);

    if (newTransaction.id) {
      queryClient.setQueryData<Transaction[]>(
        ["/api/transactions"],
        (old) => old?.map((t) => 
          t.id === newTransaction.id 
            ? { ...t, ...newTransaction, _optimistic: true } as OptimisticTransaction
            : t
        ) || []
      );
    } else {
      const optimisticTransaction: OptimisticTransaction = {
        id: `temp-${Date.now()}`,
        userId: "",
        description: newTransaction.description || "",
        amount: newTransaction.amount || "0",
        type: newTransaction.type || "expense",
        category: newTransaction.category || "Other",
        date: newTransaction.date || new Date().toISOString(),
        accountId: newTransaction.accountId || null,
        plaidTransactionId: null,
        _optimistic: true,
      };

      queryClient.setQueryData<Transaction[]>(
        ["/api/transactions"],
        (old) => [optimisticTransaction, ...(old || [])]
      );
    }

    return { previousTransactions };
  },

  onError: (_err: any, _newTransaction: any, context: any) => {
    if (context?.previousTransactions) {
      queryClient.setQueryData(["/api/transactions"], context.previousTransactions);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
  },
};

export const optimisticTransactionDelete = {
  onMutate: async (transactionId: string) => {
    await queryClient.cancelQueries({ queryKey: ["/api/transactions"] });

    const previousTransactions = queryClient.getQueryData<Transaction[]>(["/api/transactions"]);

    queryClient.setQueryData<Transaction[]>(
      ["/api/transactions"],
      (old) => old?.filter((t) => t.id !== transactionId) || []
    );

    return { previousTransactions };
  },

  onError: (_err: any, _transactionId: string, context: any) => {
    if (context?.previousTransactions) {
      queryClient.setQueryData(["/api/transactions"], context.previousTransactions);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
  },
};

export const optimisticGoalUpdate = {
  onMutate: async (newGoal: Partial<SavingsGoal> & { id?: string }) => {
    await queryClient.cancelQueries({ queryKey: ["/api/goals"] });

    const previousGoals = queryClient.getQueryData<SavingsGoal[]>(["/api/goals"]);

    if (newGoal.id) {
      queryClient.setQueryData<SavingsGoal[]>(
        ["/api/goals"],
        (old) => old?.map((g) => 
          g.id === newGoal.id 
            ? { ...g, ...newGoal, _optimistic: true } as OptimisticGoal
            : g
        ) || []
      );
    } else {
      const optimisticGoal: OptimisticGoal = {
        id: `temp-${Date.now()}`,
        userId: "",
        name: newGoal.name || "",
        targetAmount: newGoal.targetAmount || "0",
        currentAmount: "0",
        deadline: newGoal.deadline || null,
        category: newGoal.category || "general",
        autoSaveEnabled: newGoal.autoSaveEnabled || false,
        autoSaveAmount: newGoal.autoSaveAmount || null,
        autoSaveFrequency: newGoal.autoSaveFrequency || null,
        _optimistic: true,
      };

      queryClient.setQueryData<SavingsGoal[]>(
        ["/api/goals"],
        (old) => [...(old || []), optimisticGoal]
      );
    }

    return { previousGoals };
  },

  onError: (_err: any, _newGoal: any, context: any) => {
    if (context?.previousGoals) {
      queryClient.setQueryData(["/api/goals"], context.previousGoals);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
  },
};

export const optimisticGoalDelete = {
  onMutate: async (goalId: string) => {
    await queryClient.cancelQueries({ queryKey: ["/api/goals"] });

    const previousGoals = queryClient.getQueryData<SavingsGoal[]>(["/api/goals"]);

    queryClient.setQueryData<SavingsGoal[]>(
      ["/api/goals"],
      (old) => old?.filter((g) => g.id !== goalId) || []
    );

    return { previousGoals };
  },

  onError: (_err: any, _goalId: string, context: any) => {
    if (context?.previousGoals) {
      queryClient.setQueryData(["/api/goals"], context.previousGoals);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
  },
};

export const optimisticSuggestionUpdate = {
  onMutate: async ({ id, status }: { id: string; status: string }) => {
    await queryClient.cancelQueries({ queryKey: ["/api/suggestions"] });

    const previousSuggestions = queryClient.getQueryData<Suggestion[]>(["/api/suggestions"]);

    queryClient.setQueryData<Suggestion[]>(
      ["/api/suggestions"],
      (old) => old?.map((s) => 
        s.id === id 
          ? { ...s, status, _optimistic: true } as OptimisticSuggestion
          : s
      ) || []
    );

    return { previousSuggestions };
  },

  onError: (_err: any, _variables: any, context: any) => {
    if (context?.previousSuggestions) {
      queryClient.setQueryData(["/api/suggestions"], context.previousSuggestions);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
    queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
    queryClient.invalidateQueries({ queryKey: ["/api/gamification/achievements"] });
  },
};

export const optimisticCheckIn = {
  onMutate: async () => {
    await queryClient.cancelQueries({ queryKey: ["/api/gamification/stats"] });

    const previousStats = queryClient.getQueryData(["/api/gamification/stats"]);

    queryClient.setQueryData(
      ["/api/gamification/stats"],
      (old: any) => old ? {
        ...old,
        currentStreak: (old.currentStreak || 0) + 1,
        lastCheckIn: new Date().toISOString(),
        _optimistic: true,
      } : old
    );

    return { previousStats };
  },

  onError: (_err: any, _variables: any, context: any) => {
    if (context?.previousStats) {
      queryClient.setQueryData(["/api/gamification/stats"], context.previousStats);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
  },
};
