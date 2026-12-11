import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import HelpWidget from "@/components/HelpWidget";
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_INTL } from "@/lib/constants";

const display = Bricolage_Grotesque({ variable: "--font-display", weight: ["600", "800"], subsets: ["latin"] });
const body = Figtree({ variable: "--font-body", weight: ["400", "600", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ChopTask: do a task, eat for free",
  description: "Brands pay for the meal. You finish a quick task on your phone, get a code, and collect your food at a partner restaurant.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        <Nav />
        {children}
        <Footer />
        <HelpWidget phoneIntl={SUPPORT_PHONE_INTL} email={SUPPORT_EMAIL} phone={SUPPORT_PHONE} />
      </body>
    </html>
  );
}
