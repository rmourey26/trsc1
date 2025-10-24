import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { Link } from "wouter";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  actionOnClick?: () => void;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  testId?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  actionOnClick,
  secondaryActionLabel,
  secondaryActionHref,
  testId = "empty-state",
}: EmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center" data-testid={testId}>
        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-sm leading-relaxed">
          {description}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          {actionLabel && (actionHref || actionOnClick) && (
            actionHref ? (
              <Link href={actionHref}>
                <Button data-testid={`${testId}-action`}>
                  {actionLabel}
                </Button>
              </Link>
            ) : (
              <Button onClick={actionOnClick} data-testid={`${testId}-action`}>
                {actionLabel}
              </Button>
            )
          )}
          {secondaryActionLabel && secondaryActionHref && (
            <Link href={secondaryActionHref}>
              <Button variant="outline" data-testid={`${testId}-secondary-action`}>
                {secondaryActionLabel}
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
