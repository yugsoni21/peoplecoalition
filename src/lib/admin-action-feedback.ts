"use client";

import { toast } from "sonner";
import type { AdminActionResult } from "@/types/admin-action";

type AdminRouter = { push: (href: string) => void; refresh: () => void };

export function applyAdminActionResult(result: AdminActionResult, router: AdminRouter) {
  if (result.ok) {
    toast.success(result.message);
    if (result.redirectTo) router.push(result.redirectTo);
    else router.refresh();
  } else {
    toast.error(result.message);
  }
}

/** Human-readable copy when the framework rejects the request before your server action runs. */
export function getAdminSubmissionErrorMessage(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();
  if (lower.includes("body exceeded") || lower.includes("1 mb limit") || lower.includes("body size")) {
    return "This save is too large for one request. Use a smaller cover image (under 8 MB), compress images in the article, or shorten the text—then try again.";
  }
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return "We could not reach the server. Check your connection and try again.";
  }
  if (msg && msg.length < 200) {
    return msg;
  }
  return "Something went wrong while saving. Please try again.";
}

export function toastAdminSubmissionError(error: unknown) {
  toast.error(getAdminSubmissionErrorMessage(error), { duration: 10_000 });
}

/** Wrap server actions that return AdminActionResult so framework errors become toasts instead of the error overlay. */
export async function runAdminFormAction(
  action: () => Promise<AdminActionResult>,
  router: AdminRouter,
): Promise<void> {
  try {
    const result = await action();
    applyAdminActionResult(result, router);
  } catch (e) {
    console.error("Admin form submission:", e);
    toastAdminSubmissionError(e);
  }
}
