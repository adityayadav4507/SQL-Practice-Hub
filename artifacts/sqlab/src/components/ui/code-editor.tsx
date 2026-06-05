import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function CodeEditor({ value, onChange, className, placeholder }: CodeEditorProps) {
  const [lines, setLines] = useState<number[]>([1]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lineCount = value.split("\n").length;
    setLines(Array.from({ length: Math.max(1, lineCount) }, (_, i) => i + 1));
  }, [value]);

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = value.substring(0, start) + "  " + value.substring(end);
      onChange(newValue);
      
      // We need to use setTimeout to allow React to update the value before we update the cursor position
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  return (
    <div className={cn("relative flex h-full min-h-[200px] w-full rounded-md border border-input bg-card shadow-sm overflow-hidden", className)}>
      <div 
        ref={lineNumbersRef}
        className="w-12 bg-muted/30 border-r border-border text-right pr-3 py-4 text-xs font-mono text-muted-foreground/50 select-none overflow-hidden"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {lines.map(line => (
          <div key={line} className="h-5 leading-5">{line}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        spellCheck={false}
        className="flex-1 w-full h-full p-4 text-sm font-mono leading-5 text-foreground bg-transparent resize-none outline-none focus:ring-0 placeholder:text-muted-foreground/40 whitespace-pre"
        style={{ tabSize: 2 }}
      />
    </div>
  );
}
