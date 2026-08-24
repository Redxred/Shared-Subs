"use client";

import { MessageCircle } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { waLink } from "@/lib/whatsapp";

export function MagicLinkCard({ url, memberName, phone }: { url: string; memberName: string; phone: string | null }) {
  const message = `Hi ${memberName}! Here's your private link to check what you owe and when: ${url}`;

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-2 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted">Member view (no login needed)</p>
        <p className="truncate text-sm text-foreground">{url}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <CopyButton value={url} />
        {phone && (
          <a
            href={waLink(phone, message)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-500/25"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Send via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
