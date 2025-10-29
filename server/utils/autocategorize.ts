import OpenAI from "openai";
import type { Transaction } from "@shared/schema";

const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

// Category rules for rule-based matching
const categoryRules: Record<string, string[]> = {
  "Food & Dining": ["restaurant", "cafe", "coffee", "pizza", "burger", "grocery", "supermarket", "market", "food"],
  "Transportation": ["uber", "lyft", "gas", "fuel", "parking", "metro", "transit", "taxi"],
  "Housing": ["rent", "mortgage", "apartment", "landlord", "property"],
  "Utilities": ["electric", "water", "internet", "phone", "cable", "gas company"],
  "Entertainment": ["netflix", "spotify", "movie", "theater", "concert", "game"],
  "Shopping": ["amazon", "target", "walmart", "ebay", "store"],
  "Healthcare": ["pharmacy", "doctor", "hospital", "clinic", "medical", "dental"],
  "Income": ["salary", "paycheck", "freelance", "deposit", "payment received"],
};

export function categorizeByRules(description: string): { category: string; confidence: number } | null {
  const lowerDesc = description.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryRules)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        return { category, confidence: 85 };
      }
    }
  }
  
  return null;
}

export async function categorizeByAI(description: string, amount: number): Promise<{ category: string; confidence: number }> {
  // If OpenAI is not configured, return fallback categorization
  if (!openai) {
    console.warn("AI categorization not available - OpenAI not configured");
    return { category: "Other", confidence: 50 };
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a financial transaction categorizer. Categorize transactions into: Food & Dining, Transportation, Housing, Utilities, Entertainment, Shopping, Healthcare, Income, Personal Care, Education, Insurance, Savings, Other. Respond with JSON: {\"category\": \"...\", \"confidence\": 0-100}"
        },
        {
          role: "user",
          content: `Categorize: "${description}" Amount: $${Math.abs(amount)}`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      category: result.category || "Other",
      confidence: Math.min(95, result.confidence || 70)
    };
  } catch (error) {
    console.error("AI categorization error:", error);
    return { category: "Other", confidence: 50 };
  }
}

export async function hybridCategorize(transaction: Transaction): Promise<{ category: string; confidence: number; source: string }> {
  // Try rule-based first
  const ruleMatch = categorizeByRules(transaction.description);
  if (ruleMatch && ruleMatch.confidence >= 80) {
    return { ...ruleMatch, source: "auto" };
  }
  
  // Fall back to AI
  const aiResult = await categorizeByAI(transaction.description, parseFloat(transaction.amount));
  return { ...aiResult, source: "auto" };
}

export async function batchCategorize(transactions: Transaction[]): Promise<Array<{ id: string; category: string; confidence: number; source: string }>> {
  const results = [];
  
  for (const transaction of transactions) {
    const categorization = await hybridCategorize(transaction);
    results.push({
      id: transaction.id,
      ...categorization
    });
  }
  
  return results;
}
