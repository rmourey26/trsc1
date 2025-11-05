import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Share2, Download, Trophy, Award, Star, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import { Badge } from "@/components/ui/badge";

export function ShareAchievement() {
  const { toast } = useToast();
  const [selectedAchievement, setSelectedAchievement] = useState<string>("");
  const [showBranding, setShowBranding] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const achievementRef = useRef<HTMLDivElement>(null);

  const { data: achievements } = useQuery({ queryKey: ["/api/achievements"] });
  const { data: userStats } = useQuery({ queryKey: ["/api/stats"] });

  const getAchievementIcon = (type: string) => {
    if (type.includes("streak")) return <Zap className="w-12 h-12" />;
    if (type.includes("goal")) return <Trophy className="w-12 h-12" />;
    if (type.includes("suggestion")) return <Star className="w-12 h-12" />;
    return <Award className="w-12 h-12" />;
  };

  const getAchievementColor = (type: string) => {
    if (type.includes("streak")) return "from-yellow-500 to-orange-500";
    if (type.includes("goal")) return "from-green-500 to-emerald-500";
    if (type.includes("suggestion")) return "from-purple-500 to-pink-500";
    return "from-blue-500 to-cyan-500";
  };

  const selectedAchievementData = achievements?.find(
    (a: any) => a.id === selectedAchievement
  );

  const downloadAchievement = async () => {
    if (!achievementRef.current) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(achievementRef.current, {
        scale: 2,
        backgroundColor: null,
        width: 1080,
        height: 1080,
      });

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `achievement-${selectedAchievementData?.achievementType}.png`;
      link.href = dataUrl;
      link.click();

      toast({
        title: "Achievement Downloaded!",
        description: "Your achievement graphic has been saved.",
      });
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Error",
        description: "Failed to download achievement. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const shareAchievement = async () => {
    if (!achievementRef.current) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(achievementRef.current, {
        scale: 2,
        backgroundColor: null,
        width: 1080,
        height: 1080,
      });

      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], `achievement-${selectedAchievementData?.achievementType}.png`, {
            type: "image/png",
          });

          if (navigator.share) {
            await navigator.share({
              files: [file],
              title: selectedAchievementData?.title || "My Achievement",
              text: `I just unlocked: ${selectedAchievementData?.title}! ${selectedAchievementData?.description}`,
            });

            toast({
              title: "Shared Successfully!",
              description: "Your achievement has been shared.",
            });
          } else {
            toast({
              title: "Sharing Not Supported",
              description: "Your browser doesn't support direct sharing. Try downloading instead.",
              variant: "destructive",
            });
          }
        }
      });
    } catch (error) {
      console.error("Share error:", error);
      toast({
        title: "Error",
        description: "Failed to share achievement. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Share Achievement
        </CardTitle>
        <CardDescription>
          Celebrate your financial wins by sharing your achievements on social media
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="achievement-select">Select Achievement</Label>
            <Select value={selectedAchievement} onValueChange={setSelectedAchievement}>
              <SelectTrigger id="achievement-select" data-testid="select-achievement">
                <SelectValue placeholder="Choose an achievement to share" />
              </SelectTrigger>
              <SelectContent>
                {achievements && achievements.length > 0 ? (
                  achievements.map((achievement: any) => (
                    <SelectItem key={achievement.id} value={achievement.id}>
                      {achievement.title}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No achievements yet
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Privacy Options</Label>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="show-branding" className="font-normal">
                    Show SaverFlow Branding
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Include SaverFlow logo and link
                  </p>
                </div>
                <Switch
                  id="show-branding"
                  checked={showBranding}
                  onCheckedChange={setShowBranding}
                  data-testid="switch-show-branding"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="show-stats" className="font-normal">
                    Show Statistics
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Display your level and points
                  </p>
                </div>
                <Switch
                  id="show-stats"
                  checked={showStats}
                  onCheckedChange={setShowStats}
                  data-testid="switch-show-stats"
                />
              </div>
            </div>
          </div>

          {selectedAchievementData && (
            <div className="flex justify-center py-4">
              <div
                ref={achievementRef}
                className="relative overflow-hidden rounded-2xl shadow-2xl aspect-square w-full max-w-md"
                style={{
                  background: `linear-gradient(135deg, ${getAchievementColor(
                    selectedAchievementData.achievementType
                  )})`,
                }}
                data-testid="achievement-preview"
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8 text-center">
                  <div className="mb-6 bg-white/20 rounded-full p-6">
                    {getAchievementIcon(selectedAchievementData.achievementType)}
                  </div>

                  <h2 className="text-2xl font-bold mb-2">Achievement Unlocked!</h2>

                  <h3 className="text-4xl font-bold mb-4">
                    {selectedAchievementData.title}
                  </h3>

                  <p className="text-lg opacity-90 mb-6">
                    {selectedAchievementData.description}
                  </p>

                  {showStats && userStats && (
                    <div className="flex gap-6 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold">Level {userStats.level}</div>
                        <div className="text-sm opacity-75">Level</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {selectedAchievementData.pointsAwarded}
                        </div>
                        <div className="text-sm opacity-75">Points</div>
                      </div>
                    </div>
                  )}

                  {showBranding && (
                    <Badge variant="secondary" className="text-sm px-4 py-2">
                      SaverFlow
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          )}

          {selectedAchievementData && (
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={downloadAchievement}
                disabled={isGenerating}
                className="flex-1"
                data-testid="button-download-achievement"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button
                onClick={shareAchievement}
                variant="outline"
                disabled={isGenerating}
                className="flex-1"
                data-testid="button-share-achievement"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          )}

          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Tip:</strong> Share your achievements to celebrate your progress and
              inspire others on their financial journey!
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
