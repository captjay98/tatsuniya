import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { registerServiceWorker } from "../lib/sw-register";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Fonts-only policy (READ-R2.1). The full CSP and its headers belong to DEPLOY 4.4; a meta policy works on any host.
      { httpEquiv: "Content-Security-Policy", content: "font-src 'self'" },
      { name: "theme-color", content: "#09070a" },
      { title: "Tatsuniya" },
    ],
    links: [{ rel: "manifest", href: "/manifest.webmanifest" }, { rel: "icon", type: "image/png", href: "/icons/icon-192.png" }, { rel: "apple-touch-icon", href: "/icons/icon-192.png" }],
  }),
  component: RootComponent,
});

function RootComponent() {
  // LIB 3.2: the offline shell. Production only (sw-register.ts).
  useEffect(() => { void registerServiceWorker(typeof navigator === "undefined" ? undefined : navigator, import.meta.env.PROD); }, []);
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
