"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

export function ConfirmSubmit({
  confirmMessage,
  children,
  variant = "danger",
}: {
  confirmMessage: string;
  children: ReactNode;
  variant?: "danger" | "secondary" | "primary" | "ghost";
}) {
  return (
    <Button
      type="submit"
      variant={variant}
      size="sm"
      onClick={(e) => {
        if (!window.confirm(confirmMessage)) e.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
