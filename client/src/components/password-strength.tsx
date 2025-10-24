import { useMemo } from "react";
import { Check, X } from "lucide-react";

interface PasswordStrengthProps {
  password: string;
  showRequirements?: boolean;
}

export function PasswordStrength({ password, showRequirements = true }: PasswordStrengthProps) {
  const requirements = useMemo(() => {
    return {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
    };
  }, [password]);

  const strength = useMemo(() => {
    const checks = Object.values(requirements).filter(Boolean).length;
    if (checks === 0) return { label: "", color: "", width: "0%" };
    if (checks <= 1) return { label: "Weak", color: "bg-destructive", width: "25%" };
    if (checks === 2) return { label: "Fair", color: "bg-orange-500", width: "50%" };
    if (checks === 3) return { label: "Good", color: "bg-yellow-500", width: "75%" };
    return { label: "Strong", color: "bg-chart-4", width: "100%" };
  }, [requirements]);

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        {strength.label && <span className="font-medium">{strength.label}</span>}
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${strength.color} transition-all duration-300`}
          style={{ width: strength.width }}
        />
      </div>
      
      {showRequirements && password.length > 0 && (
        <div className="space-y-1 text-xs">
          <RequirementItem met={requirements.minLength} text="At least 8 characters" />
          <RequirementItem met={requirements.hasUpperCase} text="One uppercase letter" />
          <RequirementItem met={requirements.hasLowerCase} text="One lowercase letter" />
          <RequirementItem met={requirements.hasNumber} text="One number" />
        </div>
      )}
    </div>
  );
}

function RequirementItem({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      {met ? (
        <Check className="w-3 h-3 text-chart-4" data-testid={`requirement-met-${text}`} />
      ) : (
        <X className="w-3 h-3 text-muted-foreground" data-testid={`requirement-unmet-${text}`} />
      )}
      <span className={met ? "text-foreground" : "text-muted-foreground"}>{text}</span>
    </div>
  );
}
