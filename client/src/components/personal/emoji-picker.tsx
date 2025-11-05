import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Smile } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const popularEmojis = [
  "😊", "😎", "🤩", "🥳", "😇", "🤗", "🙌", "👍", "💪", "🔥",
  "⭐", "✨", "💎", "🎯", "🚀", "💰", "💵", "🏆", "🎉", "🌟",
  "❤️", "💚", "💙", "💜", "🧡", "💛", "🎨", "🌈", "☀️", "🌙",
];

interface EmojiPickerProps {
  currentEmoji?: string | null;
  onEmojiChange?: (emoji: string) => void;
}

export function EmojiPicker({ currentEmoji, onEmojiChange }: EmojiPickerProps) {
  const [selectedEmoji, setSelectedEmoji] = useState(currentEmoji || "😊");
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: async (emoji: string) => {
      return apiRequest("PATCH", "/api/user/preferences", {
        favoriteEmoji: emoji,
      });
    },
    onSuccess: (_, emoji) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onEmojiChange?.(emoji);
      toast({
        title: "Favorite emoji updated!",
        description: `Your favorite emoji is now ${emoji}`,
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update your favorite emoji.",
        variant: "destructive",
      });
      setSelectedEmoji(currentEmoji || "😊");
    },
  });

  const handleEmojiSelect = (emoji: string) => {
    setSelectedEmoji(emoji);
    updateMutation.mutate(emoji);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Smile className="w-5 h-5 text-primary" />
          <CardTitle>Favorite Emoji</CardTitle>
        </div>
        <CardDescription>
          Pick an emoji that represents your vibe
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Currently Selected</Label>
          <div className="mt-2 flex items-center gap-3">
            <div className="text-6xl" data-testid="text-selected-emoji">
              {selectedEmoji}
            </div>
          </div>
        </div>

        <div>
          <Label>Choose Your Emoji</Label>
          <div className="mt-3 grid grid-cols-10 gap-2">
            {popularEmojis.map((emoji) => (
              <Button
                key={emoji}
                variant={selectedEmoji === emoji ? "default" : "outline"}
                size="icon"
                className="text-2xl h-12 w-12"
                onClick={() => handleEmojiSelect(emoji)}
                disabled={updateMutation.isPending}
                data-testid={`button-emoji-${emoji}`}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
