import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Pencil } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DisplayNameEditorProps {
  currentDisplayName?: string | null;
  fallbackName?: string;
}

export function DisplayNameEditor({ currentDisplayName, fallbackName }: DisplayNameEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentDisplayName || fallbackName || "");
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: async (newDisplayName: string) => {
      return apiRequest("PATCH", "/api/user/preferences", {
        displayName: newDisplayName || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
      toast({
        title: "Display name updated!",
        description: "Your display name has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update display name. Please try again.",
        variant: "destructive",
      });
      setDisplayName(currentDisplayName || fallbackName || "");
    },
  });

  const handleSave = () => {
    if (displayName.trim().length === 0) {
      toast({
        title: "Invalid name",
        description: "Display name cannot be empty.",
        variant: "destructive",
      });
      return;
    }
    updateMutation.mutate(displayName.trim());
  };

  const handleCancel = () => {
    setDisplayName(currentDisplayName || fallbackName || "");
    setIsEditing(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Display Name</CardTitle>
        <CardDescription>
          Personalize how you're greeted throughout SaverFlow
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="display-name">Your Name</Label>
              <Input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={!isEditing || updateMutation.isPending}
                placeholder={fallbackName || "Enter your name"}
                className="mt-1"
                data-testid="input-display-name"
              />
            </div>

            {!isEditing ? (
              <Button
                variant="outline"
                size="default"
                onClick={() => setIsEditing(true)}
                data-testid="button-edit-display-name"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Button>
            ) : (
              <>
                <Button
                  size="default"
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  data-testid="button-save-display-name"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="default"
                  onClick={handleCancel}
                  disabled={updateMutation.isPending}
                  data-testid="button-cancel-display-name"
                >
                  <X className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          {currentDisplayName && currentDisplayName !== fallbackName && (
            <p className="text-sm text-muted-foreground">
              Using custom name: <span className="font-medium">{currentDisplayName}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
