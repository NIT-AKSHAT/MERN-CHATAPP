import { UserButton } from "@clerk/react";
import { APP_NAME, AppLogo } from "../components/AppLogo";
import { ThemePresetPicker } from "../components/ThemePresetPicker";
import { ThemeToggle } from "../components/ThemeToggle";
import { WallpaperPicker } from "../components/WallpaperPicker";
import { useWallpaper } from "../context/wallpaper";

function ChatPage() {
  const { frameStyle } = useWallpaper();

  return (
    <div className="box-border flex min-h-dvh flex-col p-3 sm:p-5 md:p-8" style={frameStyle}>
      <div className="mx-auto flex w-full max-w-368 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-background text-foreground">
        <header className="flex shrink-0 items-center gap-2 border-b border-black/10 bg-[#F6F6F6]/95 px-3 py-2 dark:border-white/10 dark:bg-[#1C1C1E]/95">
          <div className="flex flex-1 items-center gap-2.5 px-1">
            <AppLogo size={30} className="rounded-[7px]" alt="" />
            <p className="text-[15px] font-semibold">{APP_NAME}</p>
          </div>
          <WallpaperPicker />
          <ThemePresetPicker />
          <ThemeToggle />
          <UserButton />
        </header>

        <main className="flex flex-1 items-center justify-center p-6 text-[#8E8E93]">
          Select a conversation to start messaging.
        </main>
      </div>
    </div>
  );
}
export default ChatPage;
