"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

/**
 * ThemeProvider injects a blocking <script> for flash-free theming. In React 19,
 * Sonner's Toaster must not be a child of that tree (script-in-component + hydration).
 * Keep Toaster as a sibling, not nested inside ThemeProvider.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        enableColorScheme
        storageKey="site-theme"
        disableTransitionOnChange
      >
        {children}
      </ThemeProvider>
      <Toaster richColors position="top-center" closeButton />
    </>
  );
}
