import Hero from "../../components/public/landing/hero";
import { HomeSections } from "../../components/public/home-sections";
import { FeatureSection } from "../../components/public/landing/feature-section";

export default function Home() {
  return (
    <>
      <Hero />
      <HomeSections />
      <FeatureSection />
    </>
  );
}
