import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium",
    "cursor-pointer select-none touch-manipulation",
    "transition-[transform,box-shadow,background-color,opacity,filter] duration-200 ease-out",
    "active:duration-100 active:ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-[var(--foreground)] text-[var(--background)]",
          "shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.08)]",
          "hover:brightness-[1.06] hover:shadow-[0_2px_6px_rgba(0,0,0,0.1)]",
          "active:scale-[0.97] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] active:brightness-[0.92]",
          "dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)] dark:active:shadow-[inset_0_2px_8px_rgba(0,0,0,0.45)]",
        ].join(" "),
        accent: [
          "bg-[var(--accent)] text-white",
          "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.12)]",
          "hover:brightness-110 hover:shadow-[0_3px_10px_rgba(0,0,0,0.15)]",
          "active:scale-[0.97] active:brightness-[0.92] active:shadow-[inset_0_2px_8px_rgba(0,0,0,0.25)]",
        ].join(" "),
        outline: [
          "border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]",
          "shadow-sm hover:bg-[var(--muted)] hover:shadow",
          "active:scale-[0.98] active:bg-[var(--muted)] active:shadow-inner",
        ].join(" "),
        ghost: [
          "text-[var(--foreground)]",
          "hover:bg-[var(--muted)]",
          "active:scale-[0.98] active:bg-[var(--muted)]/80",
        ].join(" "),
        link: "text-[var(--accent)] underline-offset-4 hover:underline active:opacity-70",
        secondary: [
          "bg-[var(--muted)] text-[var(--foreground)]",
          "shadow-sm hover:bg-[var(--border)] hover:shadow",
          "active:scale-[0.98] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.08)] dark:active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)]",
        ].join(" "),
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-full px-4 text-xs",
        lg: "h-12 rounded-full px-8 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
