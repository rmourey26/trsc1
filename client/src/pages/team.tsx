import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import {
  Users,
  UserPlus,
  Crown,
  Trash2,
  Mail,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

interface Organization {
  id: string;
  name: string;
  ownerId: string;
  subscriptionTier: string;
  subscriptionStatus: string;
  billingCycle: string;
  maxSeats: number;
  usedSeats: number;
}

interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  status: string;
  invitedAt: string;
  joinedAt: string | null;
  user?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

interface UserData {
  id: string;
  email: string;
  organizationId: string | null;
}

export default function Team() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [inviteEmail, setInviteEmail] = useState("");
  const [memberToRemove, setMemberToRemove] = useState<OrganizationMember | null>(null);

  // Fetch user data
  const { data: user, isLoading: isLoadingUser } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
  });

  // Fetch organization
  // Only fetch if user data is loaded and user has an organizationId
  const { data: organization, isLoading: isLoadingOrg, error: orgError } = useQuery<Organization>({
    queryKey: ["/api/organizations/me"],
    enabled: !!user && !!user.organizationId,
  });

  // Redirect to /pricing if organization query completes with 404 (not found)
  // Only redirect after loading is complete - don't redirect while still loading
  if (!isLoadingUser && !isLoadingOrg && user && !user.organizationId) {
    navigate("/pricing");
    return null;
  }

  // Also redirect if organization fetch fails with 404
  if (!isLoadingOrg && orgError && (orgError as any).message?.includes("404")) {
    navigate("/pricing");
    return null;
  }

  // Fetch organization members
  const { data: members, isLoading: isLoadingMembers } = useQuery<OrganizationMember[]>({
    queryKey: ["/api/organizations", organization?.id, "members"],
    enabled: !!organization?.id,
  });

  // Invite member mutation
  const inviteMemberMutation = useMutation({
    mutationFn: async (email: string) => {
      return apiRequest("POST", `/api/organizations/${organization?.id}/members/invite`, { email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations", organization?.id, "members"] });
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/me"] });
      toast({
        title: "Invitation sent!",
        description: `An invitation has been sent to ${inviteEmail}`,
      });
      setInviteEmail("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send invitation",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      return apiRequest("DELETE", `/api/organizations/${organization?.id}/members/${memberId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations", organization?.id, "members"] });
      queryClient.invalidateQueries({ queryKey: ["/api/organizations/me"] });
      toast({
        title: "Member removed",
        description: "The team member has been removed successfully.",
      });
      setMemberToRemove(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to remove member",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleInviteMember = () => {
    if (!inviteEmail || !inviteEmail.includes("@")) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    inviteMemberMutation.mutate(inviteEmail);
  };

  const handleRemoveMember = (member: OrganizationMember) => {
    setMemberToRemove(member);
  };

  const confirmRemoveMember = () => {
    if (memberToRemove) {
      removeMemberMutation.mutate(memberToRemove.id);
    }
  };

  const getDisplayName = (member: OrganizationMember) => {
    if (member.user?.firstName || member.user?.lastName) {
      return `${member.user.firstName || ""} ${member.user.lastName || ""}`.trim();
    }
    return member.user?.email || "Unknown User";
  };

  const isSeatsAvailable = organization && organization.usedSeats < organization.maxSeats;
  const isOwner = organization && user && organization.ownerId === user.id;

  if (isLoadingOrg) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-5 w-96 mt-2" />
          </div>
          <Skeleton className="w-8 h-8" />
        </div>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage your team members and organization settings
          </p>
        </div>
        <Users className="w-8 h-8 text-primary" />
      </div>

      {/* Organization Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            {organization?.name}
          </CardTitle>
          <CardDescription>Organization details and subscription</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Seat Usage */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Seat Usage</Label>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-semibold" data-testid="text-seat-usage">
                  {organization?.usedSeats}/{organization?.maxSeats}
                </p>
                <Badge variant={isSeatsAvailable ? "default" : "destructive"} data-testid="badge-seats-status">
                  {isSeatsAvailable ? "Available" : "Full"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {isSeatsAvailable
                  ? `${organization.maxSeats - organization.usedSeats} seat${organization.maxSeats - organization.usedSeats !== 1 ? 's' : ''} remaining`
                  : "No seats available"}
              </p>
            </div>

            {/* Subscription Tier */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Subscription Plan</Label>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-semibold capitalize" data-testid="text-subscription-tier">
                  {organization?.subscriptionTier === "business" ? "Business" : organization?.subscriptionTier}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                SaverFlow Business Plan
              </p>
            </div>

            {/* Billing Cycle */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Billing Cycle</Label>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-semibold capitalize" data-testid="text-billing-cycle">
                  {organization?.billingCycle}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                Billed {organization?.billingCycle === "monthly" ? "every month" : "annually"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invite Member Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Invite Team Member
          </CardTitle>
          <CardDescription>
            Send an invitation to add a new member to your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isSeatsAvailable && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="w-4 h-4 text-destructive" />
              <p className="text-sm text-destructive" data-testid="text-seats-full-warning">
                All seats are currently in use. Remove a member or upgrade your plan to invite more team members.
              </p>
            </div>
          )}

          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                disabled={!isSeatsAvailable || inviteMemberMutation.isPending}
                data-testid="input-invite-email"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && isSeatsAvailable) {
                    handleInviteMember();
                  }
                }}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleInviteMember}
                disabled={!isSeatsAvailable || inviteMemberMutation.isPending || !inviteEmail}
                data-testid="button-invite-member"
              >
                <Mail className="w-4 h-4 mr-2" />
                {inviteMemberMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            Manage your organization's team members and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingMembers ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !members || members.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground" data-testid="text-no-members">
                No team members yet. Invite someone to get started!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => {
                    const isCurrentOwner = member.userId === organization?.ownerId;
                    const canRemove = isOwner && !isCurrentOwner && member.role !== "admin";

                    return (
                      <TableRow key={member.id} data-testid={`row-member-${member.id}`}>
                        <TableCell className="font-medium" data-testid={`text-member-name-${member.id}`}>
                          {getDisplayName(member)}
                          {isCurrentOwner && (
                            <Crown className="w-4 h-4 text-primary inline-block ml-2" />
                          )}
                        </TableCell>
                        <TableCell data-testid={`text-member-email-${member.id}`}>
                          {member.user?.email || "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={member.role === "admin" ? "default" : "secondary"}
                            data-testid={`badge-role-${member.id}`}
                          >
                            {member.role === "admin" ? "Admin" : "Member"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={member.status === "active" ? "default" : "outline"}
                            data-testid={`badge-status-${member.id}`}
                          >
                            {member.status === "active" ? (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <Mail className="w-3 h-3 mr-1" />
                                Invited
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {canRemove ? (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveMember(member)}
                                  data-testid={`button-remove-${member.id}`}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to remove {getDisplayName(member)} from your organization?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel data-testid="button-cancel-remove">Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={confirmRemoveMember}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    data-testid="button-confirm-remove"
                                  >
                                    Remove Member
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled
                              data-testid={`button-remove-disabled-${member.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-muted-foreground/50" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
