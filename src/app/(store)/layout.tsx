import { LegacyHashRedirect } from "@/components/layout/LegacyHashRedirect";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Overlays } from "@/components/layout/Overlays";
import { getStoreSettings } from "@/lib/settings";

export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();

  return (
    <div className="storefront">
      <LegacyHashRedirect />
      <Header
        deliveryEnabled={settings.deliveryEnabled}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
      />
      <main id="app">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat whatsapp={settings.whatsapp} />
      <Overlays delivery={settings} />
    </div>
  );
}
