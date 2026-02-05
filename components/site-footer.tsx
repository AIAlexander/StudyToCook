import Link from "next/link";
import { ChefHat } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/50 py-12">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-2">
          <ChefHat className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg font-heading">StudyCook</span>
        </div>
        <p className="text-center text-sm text-muted-foreground md:text-left">
          Built by Trae. The source code is available on GitHub.
        </p>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
