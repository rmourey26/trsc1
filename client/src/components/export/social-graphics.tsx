import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Share2, Download, Copy, Trophy, Target, TrendingUp, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import { Badge } from "@/components/ui/badge";

type GraphicType = "savings" | "goal" | "streak" | "level";
type PlatformFormat = "instagram" | "twitter" | "linkedin";

export function SocialGraphics() {
  const { toast } = useToast();
  const [graphicType, setGraphicType] = useState<GraphicType>("savings");
  const [platform, setPlatform] = useState<PlatformFormat>("instagram");
  const [isGenerating, setIsGenerating] = useState(false);
  const graphicRef = useRef<HTMLDivElement>(null);

  const { data: transactions } = useQuery({ queryKey: ["/api/transactions"] });
  const { data: goals } = useQuery({ queryKey: ["/api/goals"] });
  const { data: userStats } = useQuery({ queryKey: ["/api/stats"] });

  const totalSavings = transactions?.filter((t: any) => t.type === "income")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;
  const totalExpenses = transactions?.filter((t: any) => t.type === "expense")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;
  const netSavings = totalSavings - totalExpenses;

  const dimensions = {
    instagram: { width: 1080, height: 1080 },
    twitter: { width: 1200, height: 675 },
    linkedin: { width: 1200, height: 627 },
  };

  const getGraphicContent = () => {
    switch (graphicType) {
      case "savings":
        return {
          icon: <TrendingUp className="w-16 h-16" />,
          title: "I saved this month!",
          value: `$${netSavings.toFixed(2)}`,
          subtitle: "Building wealth with SaverFlow",
        };
      case "goal":
        const goal = goals?.[0];
        const progress = goal ? (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100 : 0;
        return {
          icon: <Target className="w-16 h-16" />,
          title: goal?.name || "Savings Goal",
          value: `${progress.toFixed(0)}%`,
          subtitle: `$${goal?.currentAmount || "0"} of $${goal?.targetAmount || "0"}`,
        };
      case "streak":
        return {
          icon: <Zap className="w-16 h-16" />,
          title: "Savings Streak",
          value: `${userStats?.currentStreak || 0} days`,
          subtitle: "Consistent progress every day!",
        };
      case "level":
        return {
          icon: <Trophy className="w-16 h-16" />,
          title: "SaverFlow Level",
          value: `Level ${userStats?.level || 1}`,
          subtitle: `FlowScore: ${userStats?.flowScore || 0}/100`,
        };
    }
  };

  const content = getGraphicContent();

  const downloadGraphic = async () => {
    if (!graphicRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(graphicRef.current, {
        scale: 2,
        backgroundColor: null,
        width: dimensions[platform].width / 2,
        height: dimensions[platform].height / 2,
      });
      
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `saverflow-${graphicType}-${platform}.png`;
      link.href = dataUrl;
      link.click();
      
      toast({
        title: "Graphic Downloaded!",
        description: `Your ${graphicType} graphic has been saved.`,
      });
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Error",
        description: "Failed to download graphic. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!graphicRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(graphicRef.current, {
        scale: 2,
        backgroundColor: null,
        width: dimensions[platform].width / 2,
        height: dimensions[platform].height / 2,
      });
      
      canvas.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob })
          ]);
          
          toast({
            title: "Copied to Clipboard!",
            description: "You can now paste this graphic anywhere.",
          });
        }
      });
    } catch (error) {
      console.error("Copy error:", error);
      toast({
        title: "Error",
        description: "Failed to copy graphic. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const shareGraphic = async () => {
    if (!graphicRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(graphicRef.current, {
        scale: 2,
        backgroundColor: null,
        width: dimensions[platform].width / 2,
        height: dimensions[platform].height / 2,
      });
      
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], `saverflow-${graphicType}.png`, { type: "image/png" });
          
          if (navigator.share) {
            await navigator.share({
              files: [file],
              title: `My SaverFlow ${graphicType}`,
              text: `Check out my progress on SaverFlow! ${content.subtitle}`,
            });
            
            toast({
              title: "Shared Successfully!",
              description: "Your graphic has been shared.",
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
        description: "Failed to share graphic. Please try again.",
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
          <Share2 className="w-5 h-5" />
          Social Graphics Generator
        </CardTitle>
        <CardDescription>
          Create shareable graphics for Instagram, Twitter, and LinkedIn to celebrate your financial wins
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="graphic-type">Graphic Type</Label>
              <Select
                value={graphicType}
                onValueChange={(value: GraphicType) => setGraphicType(value)}
              >
                <SelectTrigger id="graphic-type" data-testid="select-graphic-type">
                  <SelectValue placeholder="Select graphic type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Monthly Savings</SelectItem>
                  <SelectItem value="goal">Goal Progress</SelectItem>
                  <SelectItem value="streak">Savings Streak</SelectItem>
                  <SelectItem value="level">Level Achievement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="platform">Platform Format</Label>
              <Select
                value={platform}
                onValueChange={(value: PlatformFormat) => setPlatform(value)}
              >
                <SelectTrigger id="platform" data-testid="select-platform">
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram (1:1)</SelectItem>
                  <SelectItem value="twitter">Twitter (16:9)</SelectItem>
                  <SelectItem value="linkedin">LinkedIn (1.91:1)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-center py-4">
            <div
              ref={graphicRef}
              className={cn(
                "relative overflow-hidden rounded-2xl shadow-2xl",
                platform === "instagram" && "aspect-square w-full max-w-md",
                platform === "twitter" && "aspect-video w-full max-w-2xl",
                platform === "linkedin" && "w-full max-w-2xl",
              )}
              style={{
                background: "linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)",
                aspectRatio: platform === "linkedin" ? "1.91" : undefined,
              }}
              data-testid="graphic-preview"
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8 text-center">
                <div className="mb-6 opacity-90">
                  {content.icon}
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  {content.title}
                </h2>
                <div className="text-5xl md:text-6xl font-bold mb-4 text-white">
                  {content.value}
                </div>
                <p className="text-xl md:text-2xl opacity-90 mb-8">
                  {content.subtitle}
                </p>
                <Badge variant="secondary" className="text-sm px-4 py-2">
                  SaverFlow
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              onClick={downloadGraphic}
              disabled={isGenerating}
              data-testid="button-download-graphic"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              onClick={copyToClipboard}
              variant="outline"
              disabled={isGenerating}
              data-testid="button-copy-graphic"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button
              onClick={shareGraphic}
              variant="outline"
              disabled={isGenerating}
              data-testid="button-share-graphic"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>

          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Tip:</strong> Share your financial wins on social media to inspire others and stay accountable to your goals!
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
