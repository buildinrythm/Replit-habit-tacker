import { PageLayout } from "@/components/Navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles, History } from "lucide-react";
import confetti from "canvas-confetti";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const QUESTIONS = [
  {
    id: 1,
    question: "What went well this week?",
    placeholder: "I consistently drank water every morning...",
  },
  {
    id: 2,
    question: "What was challenging?",
    placeholder: "I struggled to find time for reading...",
  },
  {
    id: 3,
    question: "What will you adjust for next week?",
    placeholder: "I'll try reading before bed instead of in the morning...",
  },
];

export default function Review() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showHistory, setShowHistory] = useState(false);

  const { data: reviews } = useQuery<any[]>({
    queryKey: [api.reviews.list.path],
  });

  const mutation = useMutation({
    mutationFn: async (newReview: any) => {
      return await apiRequest("POST", api.reviews.create.path, newReview);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.list.path] });
    },
  });

  const handleNext = () => {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Finish
      const reviewData = {
        date: format(new Date(), 'yyyy-MM-dd'),
        answers: answers
      };
      mutation.mutate(reviewData);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#a7f3d0']
      });
      setStep(QUESTIONS.length);
    }
  };

  const handleReset = () => {
    setStep(0);
    setAnswers({});
    setShowHistory(false);
  };

  const currentQ = QUESTIONS[step];
  const isFinished = step >= QUESTIONS.length;

  if (showHistory) {
    return (
      <PageLayout 
        title="Review History" 
        subtitle="Look back at your past reflections."
      >
        <div className="flex justify-end mb-6">
          <Button variant="outline" onClick={() => setShowHistory(false)} className="rounded-full">
            Back to Review
          </Button>
        </div>

        <div className="space-y-6 max-w-2xl mx-auto">
          {reviews?.map((review) => (
            <Card key={review.id} className="glass-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-primary">
                  {format(new Date(review.date), 'MMMM d, yyyy')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {QUESTIONS.map((q) => (
                  <div key={q.id} className="space-y-1">
                    <p className="text-sm font-semibold text-foreground/80">{q.question}</p>
                    <p className="text-muted-foreground italic">"{review.answers[q.id] || "No response"}"</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
          {(!reviews || reviews.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
              No reviews found. Complete your first review to see it here.
            </div>
          )}
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout 
      title="Weekly Review" 
      subtitle="Reflect, adapt, and grow."
    >
      <div className="flex justify-end max-w-2xl mx-auto -mt-6 mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setShowHistory(true)}
          className="rounded-full text-primary hover:bg-primary/5"
        >
          <History className="w-4 h-4 mr-2" />
          View History
        </Button>
      </div>

      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {!isFinished ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-card border rounded-3xl p-8 shadow-sm md:p-12"
            >
              <div className="mb-6">
                <span className="text-sm font-bold text-primary tracking-widest uppercase">
                  Step {step + 1} of {QUESTIONS.length}
                </span>
                <div className="h-1 w-full bg-secondary mt-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              <h2 className="text-2xl md:text-3xl font-display font-bold mb-6 text-foreground">
                {currentQ.question}
              </h2>

              <Textarea
                className="min-h-[150px] text-lg p-4 rounded-xl bg-secondary/20 border-border focus:ring-primary/20 resize-none mb-8"
                placeholder={currentQ.placeholder}
                value={answers[currentQ.id] || ""}
                onChange={(e) => setAnswers({ ...answers, [currentQ.id]: e.target.value })}
                autoFocus
              />

              <div className="flex justify-end">
                <Button 
                  size="lg" 
                  onClick={handleNext}
                  className="rounded-full px-8 text-lg h-14 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                >
                  {step === QUESTIONS.length - 1 ? "Finish" : "Next"} <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="finish"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary animate-pulse">
                <Sparkles className="w-12 h-12" />
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 text-foreground">
                Review Complete!
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-md mx-auto">
                Great job taking time to reflect. Your insights have been saved.
              </p>
              
              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={handleReset} className="rounded-full">
                  Start Over
                </Button>
                <Button className="rounded-full" onClick={() => window.location.href = '/'}>
                  Back to Dashboard
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageLayout>
  );
}
