import { Outlet, Link, createRootRoute, HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import appCss from "../styles.css?url";
import { Button } from "@/components/ui/button";

const GOOGLE_SITE_VERIFICATION = "c3Wirb-VlSGJmHxAAyGAzZ5NJLxtdETDyeMVjAM-OIk";
const PRELOADER_SESSION_KEY = "anmay_preloader_played";
// The preloader closes after this long even if the video stalls.
const PRELOADER_MAX_MS = 6000;

let preloaderPlayedInMemory = false;

function hasPreloaderPlayed(): boolean {
  if (preloaderPlayedInMemory) return true;
  try {
    if (window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === "1") {
      preloaderPlayedInMemory = true;
      return true;
    }
  } catch {
    // Ignore storage access errors
  }
  return false;
}

function markPreloaderPlayed(): void {
  preloaderPlayedInMemory = true;
  try {
    window.sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
  } catch {
    // Ignore storage access errors
  }
}

function GlobalPreloader() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (hasPreloaderPlayed()) {
      setVisible(false);
      return;
    }

    const video = videoRef.current;
    let exitTimer: number | undefined;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      markPreloaderPlayed();
      setExiting(true);
      exitTimer = window.setTimeout(() => setVisible(false), 260);
    };

    const play = () => {
      video?.play().catch(() => finish());
    };

    video?.addEventListener("ended", finish);
    video?.addEventListener("error", finish);
    play();
    const maxTimer = window.setTimeout(finish, PRELOADER_MAX_MS);

    return () => {
      window.clearTimeout(maxTimer);
      video?.pause();
      video?.removeEventListener("ended", finish);
      video?.removeEventListener("error", finish);
      if (exitTimer) window.clearTimeout(exitTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading Anmay Art"
      className={`fixed inset-0 z-[200] grid place-items-center bg-[#FFFFFF] transition-opacity duration-250 ${exiting ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <video
        ref={videoRef}
        src="/preloder.mp4"
        muted
        autoPlay
        playsInline
        preload="auto"
        aria-hidden="true"
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function RootComponent() {
  // The admin panel is a work tool, so it opens without the intro video.
  const isAdmin = useRouterState({ select: (s) => s.location.pathname.startsWith("/admin") });
  return (
    <>
      {!isAdmin && <GlobalPreloader />}
      <Outlet />
    </>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: GOOGLE_SITE_VERIFICATION },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: ({ children }: { children: ReactNode }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  ),
  component: RootComponent,
  notFoundComponent: () => (
    <main className="mx-auto max-w-4xl px-5 py-32 text-center">
      <h1 className="text-6xl">Page not found</h1>
      <Button asChild className="mt-8">
        <Link to="/">Return home</Link>
      </Button>
    </main>
  ),
});