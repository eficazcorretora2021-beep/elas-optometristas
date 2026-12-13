import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ImageOverridesProvider } from "@/components/SiteImage";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <ImageOverridesProvider value={s.imagens ?? {}}>
      <Header />
      <main id="conteudo">{children}</main>
      <Footer />
    </ImageOverridesProvider>
  );
}
