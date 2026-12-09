import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import WinterSnow from "@/components/home/WinterSnow";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigation />
      <WinterSnow fixed dotCount={9} flakeCount={2} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
