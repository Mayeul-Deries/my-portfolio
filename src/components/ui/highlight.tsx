import * as React from "react";

import { cn } from "@/lib/utils";

// Hand-drawn marker under part of a title. Drawn once, static under reduced motion (styles in globals.css).
function Highlight({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="highlight" className={cn("marker-stroke", className)} {...props} />;
}

export { Highlight };
