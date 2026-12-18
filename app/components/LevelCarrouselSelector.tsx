import Image from "next/image";
import { useEffect } from "react";
import { LevelsResponse } from "../types/types";

interface LevelCarrouselProps {
    levels: LevelsResponse[];
    selectedLevelIndex: number;
    onLevelSelect: (levelIndex: number) => void;
    playLevelSound: (level: number) => void;
    setCurrentLevel: (level: number) => void;
    isNavigating: boolean;
}

export default function LevelCarrousel({
    levels,
    selectedLevelIndex,
    onLevelSelect,
    playLevelSound,
    setCurrentLevel,
    isNavigating,
}: LevelCarrouselProps) {
    const hasSelectedLevel = Boolean(levels[selectedLevelIndex]);

    useEffect(() => {
        if (!hasSelectedLevel) {
            return;
        }

        const newLevel = selectedLevelIndex + 1;
        setCurrentLevel(newLevel);
        playLevelSound(newLevel);
    }, [hasSelectedLevel, playLevelSound, selectedLevelIndex, setCurrentLevel]);

    return (
        <div className="flex flex-col items-center justify-center lg:justify-start w-full" style={{ minHeight: 320, height: 'min(50vw, 60vh)', maxHeight: 520 }}>
            <div className="relative h-full lg:h-[calc(100%-5rem)] w-full max-w-55 flex justify-center items-center">
                {/* Flecha izquierda */}
                {selectedLevelIndex > 0 && (
                    <button
                        type="button"
                        onClick={() => onLevelSelect(selectedLevelIndex - 1)}
                        className="absolute -left-1/3 md:-left-1/2 lg:left-0 lg:top-full z-20 bg-transparent p-2 rounded-full transition-all duration-200 hover:scale-110"
                        aria-label="Nivel anterior"
                    >
                        <Image
                            src="/images/flecha_izquierda.png"
                            alt="Anterior"
                            width={131}
                            height={100}
                            className="drop-shadow-lg w-16 h-auto"
                        />
                    </button>
                )}

                {/* Niveles */}
                <div className="relative w-full h-full">
                    {levels.map((level, index) => {
                        const isActive = index === selectedLevelIndex;
                        const isNext = index === selectedLevelIndex + 1;
                        const isPrev = index === selectedLevelIndex - 1;

                        return (
                            <div
                                key={`image_level_${index}`}
                                className={`absolute inset-0 transition-all duration-500 ${isActive
                                        ? 'opacity-100 scale-100 z-20'
                                        : isNext || isPrev
                                            ? 'opacity-30 scale-75 z-10'
                                            : 'opacity-0 scale-50 z-0'
                                    } ${isNext ? 'translate-x-8' : isPrev ? '-translate-x-8' : 'translate-x-0'
                                    }`}
                                style={{ pointerEvents: isActive ? 'auto' : 'none' }}
                            >
                                <div
                                    className={`w-full h-full flex flex-col justify-end items-center ${level.unlocked && !isNavigating ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                                    onClick={() => onLevelSelect(index)}
                                    style={{ position: 'relative', height: '100%' }}
                                >
                                    <div className="relative w-full aspect-3/4 min-h-55 sm:min-h-80 md:min-h-95 lg:min-h-0" style={{ height: '100%' }}>
                                        <Image                                        
                                            src={`/images/levels/level_0${index + 1}.png`}
                                            alt={level.title}
                                            fill
                                            sizes="(max-width: 600px) 90vw, (max-width: 900px) 60vw, 400px"
                                            className={`object-contain w-full h-full ${(level.unlocked || index === 0) ? 'drop-shadow-lg' : 'filter grayscale opacity-70'}`}
                                            loading="eager"
                                        />
                                        {/* Lock overlay */}
                                        {!level.unlocked && index > 0 && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <Image src="/images/candado.png" alt="Bloqueado" width={48} height={72} className="w-16 h-24 md:w-16 md:h-24" />
                                            </div>
                                        )}
                                        {/* Estrellas siempre fijas al fondo de la imagen */}
                                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-20 flex justify-center w-auto gap-2 z-20">
                                            {[1,2,3].map(i => (
                                                <Image
                                                    key={i}
                                                    src="/images/estrella_nivel_off.png"
                                                    alt="Estrella apagada"
                                                    width={123}
                                                    height={121}
                                                    sizes="(min-width: 768px) 40px, 32px"
                                                    className="w-8 h-auto md:w-10"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Flecha derecha */}
                {selectedLevelIndex < levels.length - 1 && (
                    <button
                        type="button"
                        onClick={() => onLevelSelect(selectedLevelIndex + 1)}
                        className="absolute -right-1/3 md:-right-1/2 lg:right-0 lg:top-full z-20 bg-transparent p-2 rounded-full transition-all duration-200 hover:scale-110"
                        aria-label="Nivel siguiente"
                    >
                        <Image
                            src="/images/flecha_derecha.png"
                            alt="Siguiente"
                            width={131}
                            height={100}
                            className="drop-shadow-lg w-16 h-auto"
                        />
                    </button>
                )}
            </div>
        </div>
    );
}
