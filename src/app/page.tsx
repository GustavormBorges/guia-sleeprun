import { CapitulosTemporadas } from "@/components/CapitulosTemporadas";
import { HeroSpeedrun } from "@/components/HeroSpeedrun";
import { montarCapitulos } from "@/lib/capitulos";
import { montarSplits } from "@/lib/splits";

export default function Home() {
  const splits = montarSplits();
  return (
    <>
      <HeroSpeedrun splits={splits} />
      <CapitulosTemporadas capitulos={montarCapitulos(splits)} />
    </>
  );
}
