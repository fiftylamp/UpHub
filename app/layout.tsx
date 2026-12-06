import type { Metadata } from "next";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "UpHub — Le hub des joueurs",
  description: "Découvrez des jeux, rencontrez des joueurs et rejoignez des communautés sur UpHub.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <SiteShell demoMode={!isSupabaseConfigured()}>{children}</SiteShell>
      </body>
    </html>
  );
}
