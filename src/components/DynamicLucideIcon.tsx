import type { CSSProperties, ReactNode } from "react";
import { useLucideIcon } from "@/lib/icon-utils";

interface DynamicLucideIconProps {
  name: string | null | undefined;
  fallback?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Renders a persisted Lucide icon by name, lazily loading uncommon icons on demand. */
export function DynamicLucideIcon({
  name,
  fallback = null,
  className,
  style,
}: DynamicLucideIconProps) {
  const Icon = useLucideIcon(name);
  if (!Icon) return <>{fallback}</>;
  return <Icon className={className} style={style} />;
}
