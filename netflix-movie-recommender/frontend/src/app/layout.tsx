import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "CineMatch | Discover your next movie", description: "Semantic movie recommendations powered by embeddings." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
