import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { WALLPAPERS, WALLPAPER_SECTIONS } from "../data/wallpapers";
import { useWallpaper } from "../context/wallpaper";

export function WallpaperPicker() {
  const { wallpaperId, setWallpaperId } = useWallpaper();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose wallpaper"
        aria-expanded={open}
        className="flex size-9 items-center justify-center rounded-full text-[#8E8E93] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
      >
        <ImageIcon className="size-4.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-20 max-h-96 w-72 overflow-y-auto rounded-2xl border border-border bg-background p-3 shadow-xl">
          {WALLPAPER_SECTIONS.map((section) => (
            <div key={section.id} className="mb-3 last:mb-0">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8E8E93]">
                {section.title}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPERS.filter((w) => w.category === section.id).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    title={w.label}
                    aria-label={w.label}
                    onClick={() => {
                      setWallpaperId(w.id);
                      setOpen(false);
                    }}
                    className={`aspect-video rounded-lg bg-cover bg-center ring-offset-2 ring-offset-background ${
                      wallpaperId === w.id ? "ring-2 ring-accent" : "hover:opacity-80"
                    }`}
                    style={{ backgroundImage: `url("${w.url}")` }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
