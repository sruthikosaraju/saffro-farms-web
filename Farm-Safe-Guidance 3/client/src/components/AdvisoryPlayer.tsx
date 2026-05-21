import { useState, useRef, useEffect } from "react";
import { Play, Square, Loader2, Volume2 } from "lucide-react";
import { useVoice } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";

interface AdvisoryPlayerProps {
  text: string;
  language: string;
}

export function AdvisoryPlayer({ text, language }: AdvisoryPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { mutate: generateVoice, isPending } = useVoice();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    // Reset audio when text changes
    setAudioUrl(null);
    setIsPlaying(false);
  }, [text, language]);

  const handlePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (audioUrl) {
      audioRef.current?.play();
      setIsPlaying(true);
    } else {
      generateVoice(
        { text, language },
        {
          onSuccess: (data) => {
            setAudioUrl(data.audioUrl);
            // Small delay to ensure state updates
            setTimeout(() => {
              if (audioRef.current) {
                audioRef.current.play();
                setIsPlaying(true);
              }
            }, 100);
          },
        }
      );
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="flex items-center gap-3 bg-secondary/50 p-3 rounded-xl border border-secondary">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={handleEnded}
          className="hidden"
        />
      )}
      
      <Button
        onClick={handlePlay}
        disabled={isPending}
        size="icon"
        className="h-10 w-10 rounded-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 shrink-0"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin text-white" />
        ) : isPlaying ? (
          <Square className="h-4 w-4 fill-current text-white" />
        ) : (
          <Play className="h-4 w-4 fill-current ml-0.5 text-white" />
        )}
      </Button>
      
      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">
          {isPending ? "Generating Audio..." : isPlaying ? "Playing Advisory..." : "Listen to Advisory"}
        </p>
        <p className="text-xs text-muted-foreground">
          AI Voice • {language}
        </p>
      </div>

      <Volume2 className="text-muted-foreground w-5 h-5 opacity-50" />
    </div>
  );
}
