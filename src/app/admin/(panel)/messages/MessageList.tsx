"use client";

import Link from "next/link";
import { deleteMessage, setMessageRead } from "../../actions/content";
import { ActionButton, Badge } from "@/components/admin/ui";
import type { AdminMessage } from "@/lib/admin/queries";

export function MessageList({ messages }: { messages: AdminMessage[] }) {
  return (
    <ul className="space-y-3">
      {messages.map((m) => (
        <li key={m.id} className={`rounded-xl border bg-white p-5 shadow-sm ${m.read ? "border-ink/10" : "border-accent/50"}`}>
          <div className="flex flex-wrap items-center gap-2">
            {!m.read && <Badge tone="amber">New</Badge>}
            <p className="font-medium">{m.name}</p>
            <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}${m.itemTitle ? ` — ${m.itemTitle}` : ""}`)}`} className="text-sm text-accent underline">
              {m.email}
            </a>
            <span className="ml-auto text-xs text-ink/50">{m.createdAt}</span>
          </div>
          <p className="mt-1 text-sm text-ink/60">
            {m.topic}
            {m.itemTitle && (
              <>
                {" · "}
                {m.itemId ? (
                  <Link href={`/admin/items/${m.itemId}`} className="underline">
                    {m.itemTitle}
                  </Link>
                ) : (
                  m.itemTitle
                )}
              </>
            )}
          </p>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
          <div className="mt-4 flex gap-1 border-t border-ink/10 pt-3">
            <ActionButton action={() => setMessageRead(m.id, !m.read)}>{m.read ? "Mark as unread" : "Mark as read"}</ActionButton>
            <ActionButton action={() => deleteMessage(m.id)} confirm={`Delete the message from ${m.name}?`}>
              Delete
            </ActionButton>
          </div>
        </li>
      ))}
    </ul>
  );
}
