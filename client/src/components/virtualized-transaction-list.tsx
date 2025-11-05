import { FixedSizeList as List } from "react-window";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@shared/schema";
import { format } from "date-fns";
import { 
  UtensilsCrossed, 
  ShoppingBag, 
  Car, 
  Zap, 
  Home, 
  GraduationCap, 
  Heart, 
  Wallet,
  TrendingUp,
  TrendingDown 
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

const CATEGORY_ICONS: Record<string, any> = {
  "Food & Dining": UtensilsCrossed,
  "Shopping": ShoppingBag,
  "Transportation": Car,
  "Bills & Utilities": Zap,
  "Housing": Home,
  "Education": GraduationCap,
  "Healthcare": Heart,
  "Personal": Wallet,
  "Other": Wallet,
};

interface VirtualizedTransactionListProps {
  transactions: Transaction[];
  height?: number;
  onTransactionClick?: (transaction: Transaction) => void;
}

export function VirtualizedTransactionList({ 
  transactions, 
  height = 600,
  onTransactionClick 
}: VirtualizedTransactionListProps) {
  const isMobile = useIsMobile();
  const itemHeight = isMobile ? 80 : 72;

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const transaction = transactions[index];
    const Icon = CATEGORY_ICONS[transaction.category] || Wallet;
    const isExpense = transaction.type === "expense";

    return (
      <div style={style} className="px-2">
        <Card 
          className="mb-2 cursor-pointer hover-elevate active-elevate-2 transition-all"
          onClick={() => onTransactionClick?.(transaction)}
          data-testid={`transaction-item-${transaction.id}`}
        >
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-3">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                isExpense 
                  ? "bg-destructive/10 text-destructive" 
                  : "bg-primary/10 text-primary"
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium truncate" data-testid={`transaction-description-${transaction.id}`}>
                    {transaction.description}
                  </p>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {isExpense ? (
                      <TrendingDown className="w-4 h-4 text-destructive" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-primary" />
                    )}
                    <span className={`font-semibold ${
                      isExpense ? "text-destructive" : "text-primary"
                    }`} data-testid={`transaction-amount-${transaction.id}`}>
                      {isExpense ? "-" : "+"}${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {transaction.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(transaction.date), "MMM d, yyyy")}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No transactions to display
      </div>
    );
  }

  return (
    <List
      height={height}
      itemCount={transactions.length}
      itemSize={itemHeight}
      width="100%"
      overscanCount={5}
    >
      {Row}
    </List>
  );
}
