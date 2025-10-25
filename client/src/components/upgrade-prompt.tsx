import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { SubscriptionTier } from "@/lib/subscription";
import { getPlanDisplayName } from "@/lib/subscription";

interface UpgradePromptProps {
  currentTier: SubscriptionTier;
  requiredTier: SubscriptionTier;
  featureName: string;
  description?: string;
  compact?: boolean;
}

export function UpgradePrompt({
  currentTier,
  requiredTier,
  featureName,
  description,
  compact = false,
}: UpgradePromptProps) {
  const currentPlanName = getPlanDisplayName(currentTier);
  const requiredPlanName = getPlanDisplayName(requiredTier);

  if (compact) {
    return (
      <div className="p-4 bg-primary/10 border border-primary/20 rounded-md">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm font-medium flex items-center gap-2">
              <Crown className="w-4 h-4 text-primary" />
              {featureName} requires {requiredPlanName}
            </p>
            {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
          </div>
          <Link href="/pricing">
            <Button size="sm" data-testid="button-upgrade">
              Upgrade
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3 gap-1">
        <CardTitle className="text-lg flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          Upgrade to {requiredPlanName}
        </CardTitle>
        <CardDescription>
          {featureName} is available on {requiredPlanName} and higher plans
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        <Link href="/pricing">
          <Button className="w-full" data-testid="button-upgrade-full">
            View pricing
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
