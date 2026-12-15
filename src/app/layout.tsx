import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-context";
import { getSettings } from "@/lib/data";
import { THEME_IDS } from "@/lib/themes";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TERANGA ART — L'artisanat africain à portée de main",
    template: "%s · TERANGA ART",
  },
  description:
    "Boutique en ligne d'artisanat africain : mode en wax, maroquinerie, bijoux, décoration, objets d'art et produits naturels, sélectionnés à Ziguinchor.",
  applicationName: "TERANGA ART",
};

export const viewport: Viewport = {
  themeColor: "#173f32",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  const theme = THEME_IDS.includes(settings.theme.active) ? settings.theme.active : "foret";
  return (
    <html lang="fr" data-theme={theme} className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
