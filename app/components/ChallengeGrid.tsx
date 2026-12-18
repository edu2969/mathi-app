"use client";

import Image from "next/image";
import { ChallengesResponse } from "../types/types";
import ProportionalSymbol from "./prefabs/ProportionalSymbol";
import ChallengeTileBack from "./prefabs/ChallengeTileBack";
import ChallengeTileSkeleton from "./ChallengeSkeleton";

interface ChallengeGridProps {
challenges: ChallengesResponse[];
isNavigating: boolean;
onChallengeSelect: (challengeId: string, index: number) => void;
}

export default function ChallengeGrid({
challenges,
isNavigating,
onChallengeSelect,
}: ChallengeGridProps) {
const visibleChallenges = challenges.slice(0, 28);

  // Calcular columnas dinámicamente para acomodar hasta 4 filas máximo
  // Preferir 5 columnas; si las filas exceden 4, aumentar columnas
  const itemCount = visibleChallenges.length;
  let columns = 5;
  let rows = Math.ceil(itemCount / columns);
  while (rows > 4 && columns < itemCount) {
    columns++;
    rows = Math.ceil(itemCount / columns);
  }

  // Tarjetas de precarga para llenar espacios vacíos en la última fila
  const totalSlots = columns * rows;
  const preloadCount = totalSlots - itemCount;

  return (
    <div className="h-full w-full min-h-0 min-w-0 flex items-center justify-center">
      <div
        className="isolate grid h-full w-full min-h-0 min-w-0 gap-1 sm:gap-1.5 content-center justify-items-center items-center"
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`          
        }}
      >
        {visibleChallenges.map((challenge, index) => (
          <div className="challenge-grid-cell" key={`problema_${challenge._id}`}>
            <button
              type="button"
              onClick={() => {
                if (challenge.unlocked && !isNavigating) {
                  onChallengeSelect(challenge._id, index);
                }
              }}
              disabled={!challenge.unlocked || isNavigating}
              aria-label={`${challenge.name}${challenge.unlocked ? "" : ", bloqueado"}`}
              className={`challenge-grid-tile relative min-h-0 min-w-0 rounded-xl transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${challenge.unlocked && !isNavigating ? "cursor-pointer hover:scale-[1.03] active:scale-[0.98]" : "cursor-not-allowed opacity-60"}`}
              style={{
                zIndex: index + 50,
              }}
            >
              <ChallengeTileBack className="w-full h-full">
                <div className="absolute top-[20%] left-1/2 -translate-x-1/2 flex items-center justify-center text-black">
                  <ProportionalSymbol symbol={challenge.symbol} />
                </div>
              </ChallengeTileBack>

              <div className="absolute bottom-[7%] left-1/2 -translate-x-1/2 flex items-center justify-center gap-0.5 w-full">
                {Array.from({ length: 3 }, (_, starIndex) => (
                  <Image
                    key={starIndex}
                    src={
                      starIndex < challenge.stars
                        ? "/images/estrella_nivel_on.png"
                        : "/images/estrella_nivel_off.png"
                    }
                    alt=""
                    aria-hidden="true"
                    width={starIndex < challenge.stars ? 117 : 123}
                    height={starIndex < challenge.stars ? 111 : 121}
                    sizes="20px"
                    className="w-[18%] max-w-5 h-auto drop-shadow-md"
                  />
                ))}
              </div>

              {!challenge.unlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-4xl">
                  <Image src="/images/candado.png" alt="" aria-hidden="true" width={50} height={67} className="w-[42%] h-auto" />
                </div>
              )}
            </button>
          </div>
        ))}

        {/* Tarjetas de precarga (skeleton placeholders) para llenar la grilla */}
        {Array.from({ length: preloadCount }).map((_, index) => (
          <ChallengeTileSkeleton key={`preload_${index}`} index={index} />
        ))}
      </div>
    </div>
  );

}