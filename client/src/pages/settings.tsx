import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Settings as SettingsIcon, Download, Trash2, Save, User, CreditCard, Check, Crown } from "lucide-react";
import { useLocation } from "wouter";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  subscriptionTier: string;
  trialEndsAt: string | null;
  subscriptionStartedAt: string | null;
  billingCycle: string | null;
}

export default function Settings() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { data: user, isLoading } = useQuery<{ user: UserProfile }>({
    queryKey: ["/api/auth/user"],
  });

  useEffect(() => {
    if (user) {
      setFullName(user.user.fullName);
      setEmail(user.user.email);
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: {
      fullName?: string;
      email?: string;
      currentPassword?: string;
      newPassword?: string;
    }) => {
      return apiRequest("PATCH", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsEditing(false);
      toast({
        title: "Profile updated!",
        description: "Your changes have been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to export data");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `saverflow-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Data exported!",
        description: "Your data has been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/user/account", {});
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account has been permanently deleted.",
      });
      navigate("/");
    },
    onError: () => {
      toast({
        title: "Deletion failed",
        description: "Failed to delete account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = () => {
    if (newPassword && newPassword !== confirmPassword) {
      toast({
        title: "Password mismatch",
        description: "New passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    const updates: any = {};
    
    if (fullName !== user?.user.fullName) {
      updates.fullName = fullName;
    }
    
    if (email !== user?.user.email) {
      updates.email = email;
    }
    
    if (newPassword) {
      if (!currentPassword) {
        toast({
          title: "Current password required",
          description: "Please enter your current password to change it.",
          variant: "destructive",
        });
        return;
      }
      updates.currentPassword = currentPassword;
      updates.newPassword = newPassword;
    }

    if (Object.keys(updates).length === 0) {
      toast({
        title: "No changes",
        description: "No changes were made to your profile.",
      });
      return;
    }

    updateProfileMutation.mutate(updates);
  };

  const handleCancelEdit = () => {
    if (user) {
      setFullName(user.user.fullName);
      setEmail(user.user.email);
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Loading your account settings...</p>
        </div>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-6 bg-muted rounded w-1/3" />
                  <div className="h-10 bg-muted rounded w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account and preferences</p>
        </div>
        <SettingsIcon className="w-8 h-8 text-primary" />
      </div>

      <div className="space-y-6">
        {/* Subscription Management Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Subscription
            </CardTitle>
            <CardDescription>
              Manage your SaverFlow subscription and billing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Plan */}
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">
                      {user?.user.subscriptionTier === "free_trial" && "Free Trial"}
                      {user?.user.subscriptionTier === "plus" && "SaverFlow Plus"}
                      {user?.user.subscriptionTier === "pro" && "SaverFlow Pro"}
                      {user?.user.subscriptionTier === "business" && "SaverFlow Business"}
                    </h3>
                    {user?.user.subscriptionTier !== "free_trial" && (
                      <Crown className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user?.user.subscriptionTier === "free_trial" && user?.user.trialEndsAt && (
                      <>Trial ends {new Date(user.user.trialEndsAt).toLocaleDateString()}</>
                    )}
                    {user?.user.subscriptionTier !== "free_trial" && user?.user.billingCycle && (
                      <>Billed {user.user.billingCycle}</>
                    )}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate("/pricing")}
                  data-testid="button-view-plans"
                >
                  View plans
                </Button>
              </div>

              {/* Plan Features Preview */}
              <div className="space-y-2 pt-2">
                <p className="text-sm font-medium">Your plan includes:</p>
                <ul className="space-y-1">
                  {user?.user.subscriptionTier === "free_trial" && (
                    <>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        All Plus features unlocked
                      </li>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        90-day forecast with AI suggestions
                      </li>
                    </>
                  )}
                  {user?.user.subscriptionTier === "plus" && (
                    <>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        Unlimited bank connections
                      </li>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        90-day forecast with AI
                      </li>
                    </>
                  )}
                  {user?.user.subscriptionTier === "pro" && (
                    <>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        All Plus features + What-If scenarios
                      </li>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        Income smoothing for freelancers
                      </li>
                    </>
                  )}
                  {user?.user.subscriptionTier === "business" && (
                    <>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        All Pro features + Multi-account dashboards
                      </li>
                      <li className="text-sm text-muted-foreground flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        Tax reserve automation
                      </li>
                    </>
                  )}
                </ul>
              </div>

              {/* Trial Warning */}
              {user?.user.subscriptionTier === "free_trial" && user?.user.trialEndsAt && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-md">
                  <p className="text-sm">
                    Your free trial ends in{" "}
                    <span className="font-semibold">
                      {Math.ceil((new Date(user.user.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))}
                    </span>{" "}
                    days. Choose a plan to keep using SaverFlow.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile Information
            </CardTitle>
            <CardDescription>
              Update your personal details and password
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={user?.user.username || ""}
                  disabled
                  data-testid="input-username"
                  className="bg-muted"
                />
                <p className="text-sm text-muted-foreground">Username cannot be changed</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setIsEditing(true);
                  }}
                  data-testid="input-full-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setIsEditing(true);
                  }}
                  data-testid="input-email"
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Change Password</h4>
                
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      setIsEditing(true);
                    }}
                    data-testid="input-current-password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setIsEditing(true);
                    }}
                    data-testid="input-new-password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setIsEditing(true);
                    }}
                    data-testid="input-confirm-password"
                  />
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Data Export
            </CardTitle>
            <CardDescription>
              Download all your SaverFlow data in JSON format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Export includes your profile, accounts, transactions, savings goals, and AI suggestions.
            </p>
            <Button
              variant="outline"
              onClick={() => exportDataMutation.mutate()}
              disabled={exportDataMutation.isPending}
              data-testid="button-export-data"
            >
              <Download className="w-4 h-4 mr-2" />
              {exportDataMutation.isPending ? "Exporting..." : "Export My Data"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-5 h-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>
              Permanently delete your account and all associated data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Once you delete your account, there is no going back. All your data will be permanently removed.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  data-testid="button-delete-account-trigger"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your account
                    and remove all your data from our servers, including:
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="text-sm space-y-1 my-4">
                  <p>• Your profile and login credentials</p>
                  <p>• All connected bank accounts</p>
                  <p>• Transaction history</p>
                  <p>• Savings goals and progress</p>
                  <p>• AI suggestions and insights</p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-delete">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteAccountMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-confirm-delete"
                  >
                    Delete Account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
