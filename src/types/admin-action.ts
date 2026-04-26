export type AdminActionResult =
  | { ok: true; message: string; redirectTo?: string }
  | { ok: false; message: string };
