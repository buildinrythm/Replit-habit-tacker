import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md mx-4 border-none shadow-none bg-transparent">
        <CardContent className="pt-6 text-center">
          <div className="flex mb-6 justify-center">
            <div className="p-4 rounded-full bg-secondary text-primary">
              <AlertCircle className="h-12 w-12" />
            </div>
          </div>

          <h1 className="text-3xl font-display font-bold text-foreground mb-3">
            Page Not Found
          </h1>
          
          <p className="text-muted-foreground mb-8 text-lg">
            We couldn't find the page you were looking for.
          </p>

          <a href="/">
            <button className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity">
              Return Home
            </button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
