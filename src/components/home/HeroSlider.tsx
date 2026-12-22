import HeroCarrusel from "@/components/ui/HeroCarrusel";
import { heroSlides } from "@/data/heroSlides";

export default function HeroSlider() {
  return <HeroCarrusel slides={heroSlides} />;
}
