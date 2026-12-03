interface ChallengeTileSkeletonProps {
  /** Índice para escalonar la animación */
  index?: number;
}

export default function ChallengeTileSkeleton({ index = 0 }: ChallengeTileSkeletonProps) {
  const shimmerStyle = {
    animation: `shimmer 1.8s ease-in-out infinite ${(index % 6) * 120}ms`,
  };
  const shimmerClass =
    "absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent will-change-transform motion-reduce:hidden";

  return (
    <div className="challenge-grid-cell" aria-hidden="true">
      <div className="challenge-grid-tile relative min-h-0 min-w-0">
        <div className="relative aspect-[165/200] w-full h-full">
          {/* Base oscura apagada */}
          <div
            className="
              absolute inset-x-[1%] bottom-0 top-[40%]
              overflow-hidden rounded-b-[18%] rounded-t-[10%]
              bg-gradient-to-b from-[#3a5444] to-[#2b4034]
              shadow-[0_2px_3px_rgba(0,0,0,0.35)]
            "
          >
            <div className={shimmerClass} style={shimmerStyle} />

            {/* Placeholder de las 3 estrellas (misma posición que las reales) */}
            <div className="absolute bottom-[7%] left-1/2 flex w-full -translate-x-1/2 items-center justify-center gap-0.5">
              {Array.from({ length: 3 }, (_, i) => (
                <div
                  key={i}
                  className="w-[18%] max-w-5 aspect-square rounded-full bg-[#5f7a69]"
                />
              ))}
            </div>
          </div>

          {/* Botón dorado apagado */}
          <div
            className="
              absolute inset-x-0 top-0 aspect-square
              rounded-[24%]
              bg-gradient-to-b from-[#cfc293] via-[#b9ab7a] to-[#a39665]
              shadow-[0_0_0_1.5px_#7d7350,0_4px_0_#8f8559,0_6px_6px_rgba(0,0,0,0.3)]
            "
          >
            {/* Zona verde interior apagada */}
            <div
              className="
                absolute inset-[5.5%] overflow-hidden rounded-[19%]
                bg-gradient-to-b from-[#b4c7a1] to-[#a3b88f]
                shadow-[inset_0_0_0_1.5px_#8aa075]
              "
            >
              <div className="absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-[#c4d4b3] to-[#b5c8a3]" />
              <div className={shimmerClass} style={shimmerStyle} />
            </div>

            {/* Placeholder del símbolo (misma posición que ProportionalSymbol) */}
            <div className="absolute top-[20%] left-1/2 h-[38%] aspect-square -translate-x-1/2 rounded-lg bg-[#8fa97c]" />
          </div>
        </div>
      </div>
    </div>
  );
}