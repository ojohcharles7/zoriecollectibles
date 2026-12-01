import { LegacyHashRedirect } from "@/components/layout/LegacyHashRedirect";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Overlays } from "@/components/layout/Overlays";

export default function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <LegacyHashRedirect />
      <Header />
      <main id="app">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <Overlays />
    </>
  );
}
