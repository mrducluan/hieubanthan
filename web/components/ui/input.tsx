import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-xl border border-line bg-surface/85 px-4 text-base text-fg placeholder:text-fg-faint shadow-sm",
        "transition-colors hover:border-jade/45 focus-visible:border-jade/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade/30",
        "disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative w-full">
      <select
        ref={ref}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-line bg-surface/85 pl-4 pr-10 text-base text-fg shadow-sm",
          "focus-visible:border-jade/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade/30",
          "disabled:opacity-50 [&>option]:bg-surface [&>option]:text-fg",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
    </div>
  ),
);
Select.displayName = "Select";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full resize-none rounded-xl border border-line bg-surface/85 px-4 py-3 text-base text-fg placeholder:text-fg-faint shadow-sm",
        "focus-visible:border-jade/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade/30",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
