import "./globals.css";

/**
 * The real root layout (with <html lang dir>) lives in app/[locale]/layout.tsx
 * so Arabic pages render dir="rtl" and English pages dir="ltr" in static HTML.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
