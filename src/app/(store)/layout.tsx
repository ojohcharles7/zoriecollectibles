import { LegacyHashRedirect } from "@/components/layout/LegacyHashRedirect";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Overlays } from "@/components/layout/Overlays";
import { getStoreSettings } from "@/lib/settings";
import { isChristmasSeason } from "@/lib/holiday";

export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();
  const christmas = isChristmasSeason();

  return (
    <>
      <LegacyHashRedirect />
      <Header
        deliveryEnabled={settings.deliveryEnabled}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
        christmas={christmas}
      />
      <main id="app">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat whatsapp={settings.whatsapp} />
      <Overlays delivery={settings} />
    </>
  );
}
