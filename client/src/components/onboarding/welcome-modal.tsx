import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Target, TrendingUp, Shield, Database, PlayCircle, ChevronRight } from "lucide-react";

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTutorial?: () => void;
  onUseSampleData?: () => void;
  userName?: string;
}

export function WelcomeModal({ 
  isOpen, 
  onClose, 
  onStartTutorial,
  onUseSampleData,
  userName 
}: WelcomeModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: `Welcome to SaverFlow${userName ? `, ${userName}` : ""}!`,
      subtitle: "Your AI-powered financial companion",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">AI Insights</h3>
              <p className="text-sm text-muted-foreground">
                Get personalized savings suggestions powered by AI
              </p>
            </Card>

            <Card className="p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-chart-3 to-chart-4 flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Smart Goals</h3>
              <p className="text-sm text-muted-foreground">
                Track progress with automated savings triggers
              </p>
            </Card>

            <Card className="p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Forecasting</h3>
              <p className="text-sm text-muted-foreground">
                See your financial future with AI predictions
              </p>
            </Card>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 via-chart-2/10 to-chart-3/10 border border-primary/20">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Bank-Level Security</h4>
                <p className="text-sm text-muted-foreground">
                  Your data is encrypted with 256-bit AES encryption. We never share your personal information.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Get Started in Minutes",
      subtitle: "Choose how you'd like to begin",
      content: (
        <div className="space-y-4">
          <Card 
            className="p-6 cursor-pointer hover-elevate active-elevate-2 border-2 border-primary/20"
            onClick={onStartTutorial}
            data-testid="card-start-tutorial"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center flex-shrink-0">
                <PlayCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Take a Quick Tour</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  2-minute interactive tutorial showing you the key features
                </p>
                <div className="flex items-center gap-2 text-primary text-sm font-medium">
                  <span>Start Tutorial</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover-elevate active-elevate-2 border-2 border-chart-3/20"
            onClick={onUseSampleData}
            data-testid="card-use-sample-data"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-chart-3 to-chart-4 flex items-center justify-center flex-shrink-0">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Try with Sample Data</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Explore SaverFlow with 3 months of realistic transaction data
                </p>
                <div className="flex items-center gap-2 text-chart-3 text-sm font-medium">
                  <span>Load Sample Data</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Card>

          <div className="text-center pt-2">
            <Button
              variant="ghost"
              onClick={onClose}
              data-testid="button-explore-on-my-own"
            >
              Skip and explore on my own
            </Button>
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl" data-testid="dialog-welcome-modal">
        <DialogHeader>
          <DialogTitle className="sr-only">
            {slides[currentSlide].title}
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 py-4"
          >
            {/* Title */}
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">
                {slides[currentSlide].title}
              </h2>
              <p className="text-lg text-muted-foreground">
                {slides[currentSlide].subtitle}
              </p>
            </div>

            {/* Content */}
            <div className="min-h-[300px]">
              {slides[currentSlide].content}
            </div>

            {/* Progress dots */}
            <div className="flex items-center justify-center gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentSlide
                      ? "w-8 bg-primary"
                      : "w-2 bg-muted-foreground/30"
                  }`}
                  data-testid={`dot-slide-${index}`}
                />
              ))}
            </div>

            {/* Navigation - only show on first slide */}
            {currentSlide === 0 && (
              <div className="flex justify-end">
                <Button
                  onClick={handleNext}
                  data-testid="button-next-slide"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
