import { Link } from "wouter";
import { Database } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center px-4">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Database className="h-5 w-5 text-primary" />
          <span className="font-bold hidden sm:inline-block">SQLab</span>
        </Link>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search could go here */}
          </div>
          <nav className="flex items-center space-x-2">
            <span className="text-xs font-mono text-muted-foreground px-2 py-1 bg-muted/50 rounded-md">Top SQL 50</span>
          </nav>
        </div>
      </div>
    </header>
  );
}
