"use client";

import { cn } from "@/lib/utils";

export function AgentAvatar({
  agentId,
  name,
  className,
}: {
  agentId: string;
  name: string;
  className?: string;
}) {
  const seed = encodeURIComponent(agentId);
  return (
    <img
      src={`https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${seed}`}
      alt={name}
      className={cn("size-12 rounded-full border bg-muted", className)}
      loading="lazy"
    />
  );
}
