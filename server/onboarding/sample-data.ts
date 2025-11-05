import type { IStorage } from "../storage";

interface SampleDataOptions {
  userId: string;
  monthsOfData?: number;
}

export async function generateSampleData(storage: IStorage, options: SampleDataOptions) {
  const { userId, monthsOfData = 3 } = options;

  // Create sample account
  const account = await storage.createAccount({
    userId,
    accountName: "Sample Checking Account",
    accountType: "checking",
    balance: "2850.50",
    institution: "Sample Bank",
    lastFour: "1234",
    isConnected: false,
    syncStatus: "synced",
  });

  if (!account?.id) {
    throw new Error("Failed to create sample account");
  }

  // Generate transactions for the past N months
  const transactions = [];
  const categories = {
    income: [
      { description: "Monthly Salary", amount: 3200, category: "Income" },
      { description: "Freelance Project", amount: 500, category: "Income" },
      { description: "Bonus Payment", amount: 750, category: "Income" },
    ],
    expenses: [
      { description: "Rent Payment", amount: -1200, category: "Housing" },
      { description: "Electric Bill", amount: -85, category: "Utilities" },
      { description: "Internet Service", amount: -60, category: "Utilities" },
      { description: "Grocery Store", amount: -125, category: "Food & Dining" },
      { description: "Coffee Shop", amount: -15, category: "Food & Dining" },
      { description: "Restaurant", amount: -45, category: "Food & Dining" },
      { description: "Gas Station", amount: -50, category: "Transportation" },
      { description: "Uber Ride", amount: -22, category: "Transportation" },
      { description: "Netflix Subscription", amount: -15, category: "Entertainment" },
      { description: "Spotify Premium", amount: -10, category: "Entertainment" },
      { description: "Gym Membership", amount: -40, category: "Health & Fitness" },
      { description: "Pharmacy", amount: -30, category: "Healthcare" },
      { description: "Online Shopping", amount: -75, category: "Shopping" },
      { description: "Clothing Store", amount: -90, category: "Shopping" },
      { description: "Phone Bill", amount: -65, category: "Utilities" },
      { description: "Car Insurance", amount: -120, category: "Transportation" },
    ],
  };

  const now = new Date();
  const daysToGenerate = monthsOfData * 30;

  // Generate income transactions (1-2 per month)
  for (let month = 0; month < monthsOfData; month++) {
    const monthStart = new Date(now);
    monthStart.setDate(1);
    monthStart.setMonth(monthStart.getMonth() - month);
    
    // Monthly salary on the 1st
    const salaryDate = new Date(monthStart);
    salaryDate.setDate(5);
    transactions.push({
      accountId: account.id,
      userId,
      amount: "3200.00",
      description: "Monthly Salary",
      category: "Income",
      type: "income" as const,
      date: salaryDate,
      categoryConfidence: 100,
      categorySource: "manual" as const,
      reviewStatus: "approved" as const,
    });

    // Random freelance payment (50% chance)
    if (Math.random() > 0.5) {
      const freelanceDate = new Date(monthStart);
      freelanceDate.setDate(Math.floor(Math.random() * 28) + 1);
      transactions.push({
        accountId: account.id,
        userId,
        amount: (Math.floor(Math.random() * 500) + 300).toFixed(2),
        description: "Freelance Project",
        category: "Income",
        type: "income" as const,
        date: freelanceDate,
        categoryConfidence: 95,
        categorySource: "auto" as const,
        reviewStatus: "approved" as const,
      });
    }
  }

  // Generate expense transactions (random throughout the period)
  for (let day = 0; day < daysToGenerate; day++) {
    const transactionDate = new Date(now);
    transactionDate.setDate(transactionDate.getDate() - day);
    transactionDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);

    // 30% chance of transaction each day
    if (Math.random() < 0.3) {
      const numTransactions = Math.floor(Math.random() * 3) + 1;
      
      for (let i = 0; i < numTransactions; i++) {
        const expense = categories.expenses[Math.floor(Math.random() * categories.expenses.length)];
        const variance = 0.8 + Math.random() * 0.4; // ±20% variance
        const amount = (expense.amount * variance).toFixed(2);
        
        transactions.push({
          accountId: account.id,
          userId,
          amount,
          description: expense.description,
          category: expense.category,
          type: "expense" as const,
          date: transactionDate,
          categoryConfidence: Math.floor(Math.random() * 20) + 80, // 80-100
          categorySource: Math.random() > 0.3 ? "auto" as const : "manual" as const,
          reviewStatus: "approved" as const,
        });
      }
    }
  }

  // Add monthly recurring expenses
  for (let month = 0; month < monthsOfData; month++) {
    const monthStart = new Date(now);
    monthStart.setDate(1);
    monthStart.setMonth(monthStart.getMonth() - month);

    // Rent on the 1st
    const rentDate = new Date(monthStart);
    rentDate.setDate(1);
    transactions.push({
      accountId: account.id,
      userId,
      amount: "-1200.00",
      description: "Rent Payment",
      category: "Housing",
      type: "expense" as const,
      date: rentDate,
      categoryConfidence: 100,
      categorySource: "manual" as const,
      reviewStatus: "approved" as const,
    });

    // Utilities around the 15th
    const utilityDate = new Date(monthStart);
    utilityDate.setDate(15);
    transactions.push({
      accountId: account.id,
      userId,
      amount: (-(Math.floor(Math.random() * 30) + 70)).toFixed(2),
      description: "Electric Bill",
      category: "Utilities",
      type: "expense" as const,
      date: utilityDate,
      categoryConfidence: 98,
      categorySource: "auto" as const,
      reviewStatus: "approved" as const,
    });

    // Internet on the 10th
    const internetDate = new Date(monthStart);
    internetDate.setDate(10);
    transactions.push({
      accountId: account.id,
      userId,
      amount: "-60.00",
      description: "Internet Service",
      category: "Utilities",
      type: "expense" as const,
      date: internetDate,
      categoryConfidence: 100,
      categorySource: "manual" as const,
      reviewStatus: "approved" as const,
    });
  }

  // Sort transactions by date (newest first)
  transactions.sort((a, b) => b.date.getTime() - a.date.getTime());

  // Create all transactions
  for (const transaction of transactions) {
    await storage.createTransaction(transaction);
  }

  // Create sample savings goals
  const goals = [
    {
      userId,
      name: "Emergency Fund",
      targetAmount: "5000.00",
      currentAmount: "1250.00",
      deadline: new Date(new Date().setMonth(new Date().getMonth() + 12)),
    },
    {
      userId,
      name: "Vacation to Europe",
      targetAmount: "3000.00",
      currentAmount: "650.00",
      deadline: new Date(new Date().setMonth(new Date().getMonth() + 8)),
    },
    {
      userId,
      name: "New Laptop",
      targetAmount: "1500.00",
      currentAmount: "425.00",
      deadline: new Date(new Date().setMonth(new Date().getMonth() + 4)),
    },
  ];

  for (const goal of goals) {
    await storage.createSavingsGoal(goal);
  }

  // Create sample AI suggestions
  const suggestions = [
    {
      userId,
      suggestion: "Move $25 today → reach Emergency Fund goal 2 weeks faster → safe because salary hits Friday",
      amount: "25.00",
      status: "pending" as const,
    },
    {
      userId,
      suggestion: "You spent $180 less on dining out this month. Consider moving half to your Vacation fund!",
      amount: "90.00",
      status: "pending" as const,
    },
  ];

  for (const suggestion of suggestions) {
    await storage.createAiSuggestion(suggestion);
  }

  return {
    account,
    transactionCount: transactions.length,
    goalCount: goals.length,
    suggestionCount: suggestions.length,
  };
}

export async function clearSampleData(storage: IStorage, userId: string) {
  // Get all accounts for the user
  const accounts = await storage.getAccountsByUserId(userId);
  
  // Filter to only sample accounts (not connected)
  const sampleAccounts = accounts.filter(acc => !acc.isConnected);

  // Delete all transactions from sample accounts
  for (const account of sampleAccounts) {
    const transactions = await storage.getTransactionsByAccountId(account.id);
    for (const transaction of transactions) {
      await storage.deleteTransaction(transaction.id, userId);
    }
    
    // Delete the account
    await storage.deleteAccount(account.id, userId);
  }

  // Delete sample goals (could add a flag to identify these)
  // For now, we'll skip this to avoid deleting user-created goals
  
  return { deletedAccounts: sampleAccounts.length };
}
