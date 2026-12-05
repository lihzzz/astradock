import { useEffect, useSyncExternalStore } from "react";
import {
  Book,
  Bot,
  Box,
  Briefcase,
  Camera,
  Cloud,
  Code,
  Compass,
  Coffee,
  Cpu,
  Crown,
  Database,
  Feather,
  Flag,
  Flame,
  FolderOpen,
  Gem,
  Gift,
  Globe,
  Heart,
  Home,
  House,
  Key,
  Lamp,
  Layers,
  Map,
  Music,
  Palette,
  PenTool,
  Puzzle,
  Rocket,
  Scissors,
  Settings,
  Shapes,
  Shield,
  Sparkles,
  Star,
  Sun,
  Target,
  Terminal,
  Umbrella,
  Wand,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type LucideIconComponent = LucideIcon;

/** Curated popular icons shown by default in icon pickers and available synchronously at startup. */
export const POPULAR_LUCIDE_ICON_NAMES = [
  "Layers", "Rocket", "Code", "Terminal", "Globe", "Heart", "Star", "Zap",
  "Shield", "Target", "Compass", "Flame", "Gem", "Crown", "Coffee", "Music",
  "Camera", "Book", "Briefcase", "Cpu", "Database", "Feather", "Gift", "Home",
  "Key", "Lamp", "Map", "Palette", "PenTool", "Puzzle", "Scissors", "Settings",
  "Sparkles", "Sun", "Umbrella", "Wand", "Wrench", "Box", "Cloud", "Flag",
] as const;

const BUILTIN_LUCIDE_ICONS: Record<string, LucideIconComponent> = {
  Book,
  Bot,
  Box,
  Briefcase,
  Camera,
  Cloud,
  Code,
  Compass,
  Coffee,
  Cpu,
  Crown,
  Database,
  Feather,
  Flag,
  Flame,
  FolderOpen,
  Gem,
  Gift,
  Globe,
  Heart,
  Home,
  House,
  Key,
  Lamp,
  Layers,
  Map,
  Music,
  Palette,
  PenTool,
  Puzzle,
  Rocket,
  Scissors,
  Settings,
  Shapes,
  Shield,
  Sparkles,
  Star,
  Sun,
  Target,
  Terminal,
  Umbrella,
  Wand,
  Wrench,
  Zap,
};

let loadedCatalog: Record<string, LucideIconComponent> | null = null;
let catalogPromise: Promise<Record<string, LucideIconComponent>> | null = null;
let catalogVersion = 0;
const catalogListeners = new Set<() => void>();

function subscribeCatalog(listener: () => void): () => void {
  catalogListeners.add(listener);
  return () => {
    catalogListeners.delete(listener);
  };
}

function getCatalogVersion(): number {
  return catalogVersion;
}

function notifyCatalogLoaded(): void {
  catalogVersion += 1;
  for (const listener of catalogListeners) {
    listener();
  }
}

/**
 * Convert a kebab-case name (e.g. "pen-tool") to PascalCase ("PenTool").
 * Handles single-word names too: "rocket" -> "Rocket".
 */
function kebabToPascal(name: string): string {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function lookupIconInMap(
  name: string,
  map: Record<string, LucideIconComponent>,
): LucideIconComponent | undefined {
  if (!name) return undefined;
  if (Object.prototype.hasOwnProperty.call(map, name)) {
    return map[name];
  }
  const pascal = kebabToPascal(name);
  if (Object.prototype.hasOwnProperty.call(map, pascal)) {
    return map[pascal];
  }
  return undefined;
}

/**
 * Load the complete Lucide icon catalog lazily once on demand.
 */
export function loadLucideIconCatalog(): Promise<Record<string, LucideIconComponent>> {
  if (loadedCatalog) return Promise.resolve(loadedCatalog);
  if (!catalogPromise) {
    catalogPromise = import("./lucide-icons-catalog")
      .then((mod) => {
        loadedCatalog = mod.icons as Record<string, LucideIconComponent>;
        notifyCatalogLoaded();
        return loadedCatalog;
      })
      .catch((error) => {
        catalogPromise = null;
        throw error;
      });
  }
  return catalogPromise;
}

/**
 * Resolve a lucide icon name to its component, accepting both PascalCase keys
 * (e.g. "Rocket") and legacy kebab-case names (e.g. "rocket", "pen-tool").
 *
 * Checks the lightweight synchronous built-in map first and falls back to the
 * lazily-loaded full catalog if already loaded.
 */
export function resolveLucideIcon(name: string): LucideIconComponent | undefined {
  return (
    lookupIconInMap(name, BUILTIN_LUCIDE_ICONS)
    ?? (loadedCatalog ? lookupIconInMap(name, loadedCatalog) : undefined)
  );
}

/**
 * React hook resolving a Lucide icon synchronously for built-in/popular icons
 * and lazily loading the full icon catalog if an uncommon persisted icon name is requested.
 */
export function useLucideIcon(name: string | null | undefined): LucideIconComponent | undefined {
  useSyncExternalStore(subscribeCatalog, getCatalogVersion, getCatalogVersion);
  const icon = name ? resolveLucideIcon(name) : undefined;

  useEffect(() => {
    if (!name || icon || loadedCatalog) return;
    void loadLucideIconCatalog().catch(() => undefined);
  }, [icon, name]);

  return icon;
}

/**
 * React hook returning the icon map for icon pickers. Uses the lightweight built-in
 * subset initially and loads the complete catalog only when `loadFull` is true.
 */
export function useLucideIconCatalog(loadFull: boolean): {
  catalog: Record<string, LucideIconComponent>;
  isFullCatalogLoaded: boolean;
} {
  useSyncExternalStore(subscribeCatalog, getCatalogVersion, getCatalogVersion);

  useEffect(() => {
    if (!loadFull || loadedCatalog) return;
    void loadLucideIconCatalog().catch(() => undefined);
  }, [loadFull]);

  return {
    catalog: loadedCatalog ?? BUILTIN_LUCIDE_ICONS,
    isFullCatalogLoaded: loadedCatalog !== null,
  };
}
