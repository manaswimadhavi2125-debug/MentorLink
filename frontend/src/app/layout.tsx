import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MentorLink | One-to-one learning",
  description: "Connect with mentors and grow your skills.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
