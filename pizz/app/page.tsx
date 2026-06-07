import { PageLayout } from "@/components/page-layout";
import { HeroSection } from "@/components/hero-section";
import { FeaturesSection } from "@/components/features-section";

export default function HomePage() {
  return (
    <PageLayout>
      <HeroSection />
      <FeaturesSection />
    </PageLayout>
  );
}
