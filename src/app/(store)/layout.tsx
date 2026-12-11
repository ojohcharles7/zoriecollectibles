import { LegacyHashRedirect } from "@/components/layout/LegacyHashRedirect";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Overlays } from "@/components/layout/Overlays";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import { getStoreSettings } from "@/lib/settings";

export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();

  return (
    <div className="storefront">
      <CurrencyProvider usdRate={settings.usdRate}>
        <LegacyHashRedirect />
        <Header />
        <main id="app">{children}</main>
        <Footer settings={settings} />
        <WhatsAppFloat whatsapp={settings.whatsapp} />
        <Overlays delivery={settings} />
      </CurrencyProvider>
    </div>
  );
}
