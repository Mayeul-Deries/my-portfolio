import * as React from "react";

import { cn } from "@/lib/utils";

// Styled native checkbox. Pass the visible label as children, or an aria-label.
function Switch({ className, children, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <label className={cn("inline-flex min-h-11 min-w-12 cursor-pointer items-center gap-3 font-medium", className)}>
      <input
        type="checkbox"
        role="switch"
        data-slot="switch"
        className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-input transition-colors after:absolute after:top-[3px] after:left-[3px] after:size-[22px] after:rounded-full after:bg-card after:transition-transform checked:bg-accent-ink checked:after:translate-x-5 disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none motion-reduce:after:transition-none"
        {...props}
      />
      {children}
    </label>
  );
}

export { Switch };
