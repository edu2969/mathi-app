"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, Suspense } from "react";
import ChallengeGrid from "./ChallengeGrid";
import LevelCarrouselSelector from "./LevelCarrouselSelector";
import { useSound } from "@/app/providers/SoundProvider";
import { useQuery } from "@tanstack/react-query";
import { ChallengesResponse, LevelsResponse } from "../types/types";

const SELECTED_LEVEL_KEY = "mathi-selected-level";

function subscribeToStoredLevel(callback: () => void) {
    window.addEventListener("storage", callback);
    return () => window.removeEventListener("storage", callback);
}

function getStoredLevel() {
    try {
        return localStorage.getItem(SELECTED_LEVEL_KEY);
    } catch (error) {
        console.error("Error al recuperar el nivel guardado:", error);
        return null;
    }
}

function getServerStoredLevel() {
    return undefined;
}

interface ChallengeCardLoaderProps {
    count?: number;
}

function ChallengeCardLoader({ count = 28 }: ChallengeCardLoaderProps) {
    const itemCount = count;
    let columns = 5;
    let rows = Math.ceil(itemCount / columns);
    while (rows > 4 && columns < itemCount) {
        columns++;
        rows = Math.ceil(itemCount / columns);
    }

    const totalSlots = columns * rows;

    return (
        <div className="h-full w-full min-h-0 min-w-0 flex items-center justify-center">
            <div
                className="grid h-full w-full min-h-0 min-w-0 gap-1 sm:gap-1.5 content-center justify-items-center items-center"
                style={{
                    gridTemplateColumns: `repeat(${columns}, 1fr)`,
                    gridTemplateRows: `repeat(${rows}, 1fr)`,
                }}
            >
                {Array.from({ length: totalSlots }).map((_, index) => (
                    <div
                        key={`loader_${index}`}
                        className="challenge-grid-cell"
                    >
                        <div className="challenge-grid-tile rounded-xl bg-black/20 animate-pulse" />
                    </div>
                ))}
            </div>
        </div>
    );
}

function NivelesPageContent() {
    const router = useRouter();

    const [selectedLevelOverride, setSelectedLevelIndex] = useState<number | null>(null);
    const [isNavigating, setIsNavigating] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);

    const storedLevel = useSyncExternalStore(subscribeToStoredLevel, getStoredLevel, getServerStoredLevel);
    const storedIndex = storedLevel != null ? Number(storedLevel) : 0;
    const validStoredLevel = storedLevel == null ||
        (/^(0|[1-9]\d*)$/.test(storedLevel) && Number.isSafeInteger(storedIndex));
    const selectedLevelIndex = selectedLevelOverride ??
        (storedLevel === undefined ? null : validStoredLevel ? storedIndex : 0);

    useEffect(() => {
        if (!validStoredLevel) {
            console.warn("Nivel guardado inválido:", storedLevel);
        }
    }, [storedLevel, validStoredLevel]);

    const {
        fadeOutLevelSound,
        isMuted,
        isPlaying,
        playLevelSound,
        setCurrentLevel,
        toggleMute,
    } = useSound();

    const { data: levels = [] } = useQuery<LevelsResponse[]>({
        queryKey: ["user-levels"],
        queryFn: async () => {
            const res = await fetch("/api/levels");

            if (!res.ok) {
                throw new Error("Error fetching levels");
            }

            const data = await res.json();
            return data.levels;
        },
        initialData: [],
    });

    const selectedLevel = selectedLevelIndex !== null && selectedLevelIndex < levels.length
        ? selectedLevelIndex
        : 0;
    const currentLevelId = selectedLevelIndex === null ? undefined : levels[selectedLevel]?._id;

    useEffect(() => {
        if (selectedLevelIndex !== null && levels.length > 0 && selectedLevelIndex >= levels.length) {
            console.warn("El nivel guardado ya no está disponible:", selectedLevelIndex);
        }
    }, [levels.length, selectedLevelIndex]);

    const {
        data: challenges = [],
        isFetching: isLoadingChallenges,
    } = useQuery<ChallengesResponse[]>({
        queryKey: ["user-challenges", currentLevelId],
        queryFn: async () => {
            if (!currentLevelId) {
                return [];
            }

            const res = await fetch(`/api/challenges/byId/${currentLevelId}`);

            if (!res.ok) {
                throw new Error("Error fetching challenges");
            }

            const data = await res.json();
            return data.challenges;
        },
        initialData: [],
        enabled: levels.length > 0 && !!currentLevelId,
    });

    const checkAndUnlockNextLevel = async () => {
        const currentLevelIndex = selectedLevel;
        const nextLevelIndex = currentLevelIndex + 1;

        if (nextLevelIndex >= levels.length) {
            return; // Already at the last level
        }

        const currentLevelChallenges = challenges.filter(
            (c) => levels[currentLevelIndex]?._id === c._id
        );
        const lastChallenge = currentLevelChallenges.length > 0
            ? currentLevelChallenges[currentLevelChallenges.length - 1]
            : null;

        if (lastChallenge && lastChallenge.stars >= 2) {
            try {
                // 1. Call API to unlock next level
                const res = await fetch("/api/levels/unlock", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nextLevelIndex: nextLevelIndex }),
                });

                if (!res.ok) {
                    throw new Error("Failed to unlock next level via API");
                }

                // 2. Fanfare and UI update
                playLevelSound(nextLevelIndex + 1); // Fanfare sound

                // 3. UI transition (Fadeout lock, zoomin, unlock)
                // This part requires state management/UI logic not fully visible, 
                // but we trigger the level change which should handle the UI.
                handleLevelSelect(nextLevelIndex);

                // 4. Trigger API to unlock first test of next level (if needed)
                // This might be handled by the level fetch on next render, but we can explicitly call it if the API supports it.
                // For now, rely on the next level fetch to populate challenges.

            } catch (error) {
                console.error("Error unlocking next level:", error);
            }
        }
    };

    const navigateToExercise = async (challengeId: string) => {
        const levelId = levels[selectedLevel]?._id;

        if (isNavigating || !levelId) {
            return;
        }

        setIsNavigating(true);

        try {
            await fadeOutLevelSound();
        } finally {
            router.push(`/attempt/${levelId}/${challengeId}`);
        }
    };

    const handleSignOut = async () => {
        if (isNavigating || isSigningOut) {
            return;
        }

        setIsSigningOut(true);

        try {
            await fadeOutLevelSound();
            await signOut({ callbackUrl: "/" });
        } finally {
            setIsSigningOut(false);
        }
    };

    const handleLevelSelect = (levelIndex: number) => {
        if (levelIndex < 0 || levelIndex >= levels.length) {
            return;
        }

        setSelectedLevelIndex(levelIndex);
        try {
            localStorage.setItem(SELECTED_LEVEL_KEY, String(levelIndex));
        } catch (error) {
            console.error("Error al guardar el nivel seleccionado:", error);
        }
    };

    const handleChallengeSelect = (challengeId: string) => {
        const challenge = challenges.find(
            (item) => item._id === challengeId
        );

        if (challenge?.unlocked && !isNavigating) {
            void navigateToExercise(challengeId);
        }
    };

    return (
        <div
            className="
                relative flex h-dvh w-full
                flex-col overflow-hidden
                lg:flex-row
            "
            style={{
                backgroundImage: "url('/images/bg-vertical.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}
        >
            {/* Control de audio */}
            <button
                type="button"
                onClick={toggleMute}
                className="
                    fixed right-4 top-4 z-40
                    rounded-full bg-black/50 p-3
                    backdrop-blur-sm
                    transition-colors duration-200
                    hover:bg-black/70
                "
                aria-label="Control de audio"
                aria-pressed={isMuted}
            >
                <span className="text-xl text-white">
                    {isMuted ? "🔇" : isPlaying ? "🔊" : "🔉"}
                </span>
            </button>

            {/* Selector de niveles
                Móvil: parte superior.
                Desktop: columna izquierda. */}
            <aside
                className="
                    flex w-full shrink-0
                    h-[44%] min-h-0
                    items-center justify-center
                    px-2 pt-2

                    lg:h-full
                    lg:w-[28%]
                    xl:w-[25%]
                    lg:px-3 lg:py-6
                "
            >
                <div className="flex h-full w-full min-h-0 items-center justify-center">
                    {selectedLevelIndex !== null && (
                        <LevelCarrouselSelector
                            levels={levels}
                            selectedLevelIndex={selectedLevel}
                            isNavigating={isNavigating}
                            playLevelSound={playLevelSound}
                            setCurrentLevel={setCurrentLevel}
                            onLevelSelect={handleLevelSelect}
                        />
                    )}
                </div>
            </aside>

            {/* Grilla de desafíos
                Móvil: parte inferior.
                Desktop: ocupa el ancho restante. */}
            <main
                className="
        flex min-h-0 min-w-0
        w-full flex-1
        items-center justify-center
        px-2 pb-16 pt-1

        lg:pl-4 lg:pr-20 lg:py-3
    "
            >
                {selectedLevelIndex === null || isLoadingChallenges ? (
                    <ChallengeCardLoader count={28} />
                ) : (
                    <ChallengeGrid
                        challenges={challenges}
                        isNavigating={isNavigating}
                        onChallengeSelect={handleChallengeSelect}
                    />
                )}
            </main>

            {/* Botón salir */}
            <button
                type="button"
                onClick={() => {
                    void handleSignOut();
                }}
                disabled={isSigningOut || isNavigating}
                className="
                    fixed bottom-4 right-4 z-50
                    flex flex-col items-center
                    rounded-2xl bg-black/45
                    px-3 py-2 text-white
                    shadow-lg backdrop-blur-sm
                    transition-colors duration-200
                    hover:bg-black/65
                    disabled:cursor-not-allowed
                    disabled:opacity-70
                "
                style={{ touchAction: "manipulation" }}
                aria-label="Salir"
            >
                <span className="text-3xl leading-none">⏻</span>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
                    Salir
                </span>
            </button>
        </div>
    );
}

export default function HomeLevels() {
    return (
        <Suspense
            fallback={
                <div
                    className="
                        flex h-dvh items-center justify-center
                        bg-linear-to-b from-green-800 to-green-950
                    "
                >
                    <div
                        className="
                            flex flex-col items-center gap-4
                            h-10 w-10 animate-spin rounded-full
                            border-4 border-yellow-400
                            border-t-transparent
                        "
                    />
                    <span className="text-white text-lg font-medium">
                        Cargando tarjetas de precarga...
                    </span>
                </div>
            }
        >
            <NivelesPageContent />
        </Suspense>
    );
}