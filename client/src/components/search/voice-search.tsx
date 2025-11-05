import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { parseVoiceCommand } from "@/lib/search/voice-parser";
import type { VoiceCommand } from "@/lib/search/types";
import { cn } from "@/lib/utils";

interface VoiceSearchProps {
  onCommand: (command: VoiceCommand) => void;
  onTranscript?: (text: string) => void;
  disabled?: boolean;
}

export function VoiceSearch({ onCommand, onTranscript, disabled = false }: VoiceSearchProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      setError("Voice search is not supported in your browser");
      return;
    }
    
    setIsSupported(true);
    
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcriptPart;
        } else {
          interim += transcriptPart;
        }
      }
      
      if (final) {
        setTranscript(final);
        setInterimTranscript('');
        onTranscript?.(final);
        
        const command = parseVoiceCommand(final);
        onCommand(command);
        
        setTimeout(() => {
          stopListening();
        }, 500);
      } else {
        setInterimTranscript(interim);
      }
    };
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setError(`Error: ${event.error}`);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onCommand, onTranscript]);

  const startListening = () => {
    if (!recognitionRef.current || disabled) return;
    
    setTranscript("");
    setInterimTranscript("");
    setError(null);
    
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err) {
      console.error('Failed to start recognition:', err);
      setError("Failed to start voice recognition");
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    
    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (err) {
      console.error('Failed to stop recognition:', err);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <div className="text-center p-4" data-testid="voice-not-supported">
        <MicOff className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
        <p className="text-sm text-muted-foreground">
          Voice search is not supported in your browser
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="voice-search-container">
      <div className="flex items-center justify-center gap-4">
        <Button
          size="icon"
          variant={isListening ? "default" : "outline"}
          onClick={toggleListening}
          disabled={disabled}
          className={cn(
            "relative w-16 h-16 rounded-full transition-all",
            isListening && "animate-pulse shadow-lg shadow-primary/50"
          )}
          data-testid="button-voice-toggle"
        >
          {isListening ? (
            <Volume2 className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-20"></span>
          )}
        </Button>
      </div>
      
      {isListening && (
        <Card className="bg-primary/5 border-primary/20" data-testid="listening-indicator">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Listening...</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Try saying "Show me coffee spending this month"
            </p>
          </CardContent>
        </Card>
      )}
      
      {(transcript || interimTranscript) && (
        <Card data-testid="transcript-display">
          <CardContent className="p-4">
            <div className="flex items-start gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <span className="text-sm font-medium">You said:</span>
            </div>
            <p className="text-base" data-testid="transcript-text">
              {transcript || (
                <span className="text-muted-foreground italic">
                  {interimTranscript}
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      )}
      
      {error && (
        <Card className="border-destructive" data-testid="voice-error">
          <CardContent className="p-4">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}
      
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Voice commands:</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs" data-testid="example-coffee">
            "Show me coffee spending"
          </Badge>
          <Badge variant="outline" className="text-xs" data-testid="example-groceries">
            "What did I spend on groceries"
          </Badge>
          <Badge variant="outline" className="text-xs" data-testid="example-goal">
            "Create savings goal"
          </Badge>
        </div>
      </div>
    </div>
  );
}
