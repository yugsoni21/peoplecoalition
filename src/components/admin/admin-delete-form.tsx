"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { applyAdminActionResult } from "@/lib/admin-action-feedback";
import type { AdminActionResult } from "@/types/admin-action";

export function AdminDeleteForm({
  action,
  id,
  label = "Delete",
  buttonClassName,
}: {
  action: (formData: FormData) => Promise<AdminActionResult>;
  id: string;
  label?: string;
  buttonClassName?: string;
}) {
  const router = useRouter();
  return (
    <form
      action={async (formData) => {
        const result = await action(formData);
        applyAdminActionResult(result, router);
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="outline" size="sm" className={buttonClassName}>
        {label}
      </Button>
    </form>
  );
}
