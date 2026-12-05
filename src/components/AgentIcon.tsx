import { Bot } from "lucide-react";
import { useLucideIcon } from "@/lib/icon-utils";

interface AgentIconProps {
  icon?: string;
  size?: number;
  className?: string;
}

/**
 * Renders an agent icon — supports URL (from registry CDN), emoji, or lucide name.
 * Falls back to a generic Bot icon when nothing matches.
 */
export function AgentIcon({ icon, size = 16, className }: AgentIconProps) {
  const isUrl = !!icon && (icon.startsWith("http://") || icon.startsWith("https://"));
  const isEmoji = !!icon && /^\p{Emoji}/u.test(icon);
  const Icon = useLucideIcon(icon && !isUrl && !isEmoji ? icon : null);

  if (!icon) {
    return <Bot style={{ width: size, height: size }} className={className} />;
  }

  // URL icon (from ACP registry) — render as <img>
  // dark:invert makes dark SVGs white in dark mode; dark:brightness-200 boosts faint colors
  if (isUrl) {
    return (
      <img
        src={icon}
        alt=""
        style={{ width: size, height: size }}
        className={`dark:invert dark:brightness-200 ${className ?? ""}`}
        draggable={false}
      />
    );
  }

  // Emoji icon — starts with a non-ASCII/emoji character
  if (isEmoji) {
    return <span style={{ fontSize: size - 2 }} className={className}>{icon}</span>;
  }

  // Lucide icon name (PascalCase or kebab-case)
  if (Icon) return <Icon style={{ width: size, height: size }} className={className} />;

  // Fallback
  return <Bot style={{ width: size, height: size }} className={className} />;
}
