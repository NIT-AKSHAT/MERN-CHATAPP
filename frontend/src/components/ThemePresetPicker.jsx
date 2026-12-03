import { useState } from "react";
import { PaletteIcon } from "lucide-react";
import { HERO_UI_THEME_PRESETS } from "../data/herouiThemePresets";
import { useTheme } from "../context/theme";

export function ThemePresetPicker() {
  const { themePreset, setThemePreset } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose accent colour"
        aria-expanded={open}
        className="flex size-9 items-center justify-center rounded-full text-[#8E8E93] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
      >
        <PaletteIcon className="size-4.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-20 grid w-56 grid-cols-4 gap-3 rounded-2xl border border-border bg-background p-3 shadow-xl">
          {HERO_UI_THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              title={preset.label}
              aria-label={preset.label}
              onClick={() => {
                setThemePreset(preset.id);
                setOpen(false);
              }}
              className={`size-9 rounded-full ring-offset-2 ring-offset-background transition ${
                themePreset === preset.id ? "ring-2 ring-accent" : "hover:scale-105"
              }`}
              style={{ background: preset.swatch }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
