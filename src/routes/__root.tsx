import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

import appCss from "../styles.css?url";
import { useGame } from "@/lib/game-store";
import { sfx } from "@/lib/sfx";
import { useAchievements } from "@/hooks/use-achievements";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="text-7xl mb-3">🗺️</div>
        <h1 className="font-display text-5xl font-bold">Lost in the map</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This part of the adventure hasn't been discovered yet.
        </p>
        <Link to="/" className="pill-cta pill-cta-hover mt-6">Back to Adventure</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="text-6xl mb-3">😵‍💫</div>
        <h1 className="font-display text-3xl font-bold">Your companion tripped!</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Try again.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="pill-cta pill-cta-hover"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "FINNOVA — Begin Your Adventure" },
      { name: "description", content: "FINNOVA is a magical adventure that teaches kids to save, invest, and build businesses. Not a course — a journey." },
      { name: "author", content: "FINNOVA" },
      { name: "theme-color", content: "#FFD166" },
      { property: "og:title", content: "FINNOVA — Begin Your Adventure" },
      { property: "og:description", content: "FINNOVA is a magical adventure that teaches kids to save, invest, and build businesses. Not a course — a journey." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "FINNOVA — Begin Your Adventure" },
      { name: "twitter:description", content: "FINNOVA is a magical adventure that teaches kids to save, invest, and build businesses. Not a course — a journey." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <SoundSync />
      <AchievementsWatcher />
      <PageTransition>
        <Outlet />
      </PageTransition>
    </QueryClientProvider>
  );
}

/** Smooth cross-fade + slight scale between route changes */
function PageTransition({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.99 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Runs achievement checks app-wide */
function AchievementsWatcher() {
  useAchievements();
  return null;
}

function SoundSync() {
  const soundEnabled = useGame((s) => s.soundEnabled);
  useEffect(() => {
    sfx.setMuted(!soundEnabled);
  }, [soundEnabled]);
  return null;
}
