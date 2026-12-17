import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  // Next has no metric overrides for this font, so no adjusted fallback is generated.
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: { default: "Ted Split", template: "%s | Ted Split" },
  description:
    "Divida as despesas do grupo pelo rateio combinado e acerte com Pix.",
  applicationName: "Ted Split",
  appleWebApp: { capable: true, title: "Ted Split", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#1c3d96",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${atkinson.variable} h-full antialiased`}>
      <body className="min-h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-[30rem] flex-col bg-paper sm:shadow-[0_0_0_1px_var(--rule)]">
          {children}
        </div>
        <Toaster theme="light" position="top-center" />
      </body>
    </html>
  );
}
