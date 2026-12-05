import { useState, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { loadLucideIconCatalog, POPULAR_LUCIDE_ICON_NAMES, useLucideIconCatalog } from "@/lib/icon-utils";

const CURATED_EMOJIS = [
  // Faces & People
  "😀", "😎", "🤓", "🧑‍💻", "👾", "🤖", "👻", "💀",
  // Nature
  "🌟", "⭐", "🔥", "💧", "🌈", "🌊", "🍀", "🌸",
  // Objects
  "🚀", "💎", "🎯", "🎨", "🎵", "📦", "🔮", "💡",
  "⚡", "🔔", "🏆", "🎮", "🎲", "📌", "🔑", "🛡️",
  // Symbols
  "❤️", "💜", "💙", "💚", "💛", "🧡", "🩷", "🖤",
  "✨", "💫", "🌀", "♾️", "⚙️", "🔧", "📐", "🧪",
  // Animals
  "🐱", "🐶", "🦊", "🐻", "🐼", "🦁", "🐸", "🦋",
  // Food
  "☕", "🍕", "🍔", "🌮", "🍩", "🧁", "🍎", "🍑",
  // Travel
  "🏠", "🏔️", "🌍", "🏝️", "🌙", "☀️", "⛈️", "🌤️",
  // Misc
  "📚", "💻", "🖥️", "📱", "🎪", "🏗️", "🧲", "🔬",
  "🎭", "🎬", "📡", "🧬", "🔒", "🏴‍☠️", "🚩", "🏁",
];

interface IconPickerProps {
  value: string;
  iconType: "emoji" | "lucide";
  onChange: (icon: string, type: "emoji" | "lucide") => void;
}

export function IconPicker({ value, iconType, onChange }: IconPickerProps) {
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const tab = iconType === "emoji" ? "emoji" : "icons";
  const { catalog } = useLucideIconCatalog(searchFocused || search.trim().length > 0);

  const filteredIcons = useMemo(() => {
    if (!search) {
      return POPULAR_LUCIDE_ICON_NAMES.filter((name) => Object.prototype.hasOwnProperty.call(catalog, name));
    }
    const q = search.toLowerCase();
    return Object.keys(catalog).filter((n) => n.toLowerCase().includes(q)).slice(0, 80);
  }, [catalog, search]);

  return (
    <Tabs defaultValue={tab} className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="emoji">Emoji</TabsTrigger>
        <TabsTrigger value="icons">Icons</TabsTrigger>
      </TabsList>

      <TabsContent value="emoji">
        <ScrollArea className="h-48">
          <div className="grid grid-cols-8 gap-1 p-1">
            {CURATED_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => onChange(emoji, "emoji")}
                className={`flex h-8 w-8 items-center justify-center rounded text-lg hover:bg-accent ${
                  value === emoji && iconType === "emoji" ? "bg-accent ring-1 ring-ring" : ""
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </ScrollArea>
      </TabsContent>

      <TabsContent value="icons" className="space-y-2">
        <Input
          placeholder="Search icons..."
          value={search}
          onFocus={() => {
            setSearchFocused(true);
            void loadLucideIconCatalog().catch(() => undefined);
          }}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 text-sm"
        />
        <ScrollArea className="h-48">
          <div className="grid grid-cols-8 gap-1 p-1">
            {filteredIcons.map((name) => {
              const Icon = Object.prototype.hasOwnProperty.call(catalog, name) ? catalog[name] : undefined;
              if (!Icon) return null;
              return (
                <button
                  key={name}
                  onClick={() => onChange(name, "lucide")}
                  title={name}
                  className={`flex h-8 w-8 items-center justify-center rounded hover:bg-accent ${
                    iconType === "lucide" && value.toLowerCase() === name.toLowerCase() ? "bg-accent ring-1 ring-ring" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </TabsContent>
    </Tabs>
  );
}
