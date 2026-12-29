import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KRALICE — A little ritual. A lot of you.",
  description: "A fashion and lifestyle edit by Kralice. Curated beauty collections and everyday clothing, delivered nationwide in Nigeria.",
  metadataBase: new URL("https://kralice.vercel.app"),
  openGraph: {
    title: "KRALICE — A little ritual. A lot of you.",
    description: "Curated beauty collections and everyday essentials.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}