"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  Suspense,
} from "react";
import Image from "next/image";
import FinishedResults from "./FinishedResults";
import { useSound } from "@/app/providers/SoundProvider";
import NumericKeypad from "./NumericKeypad";
import CountDown from "./CountDown";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import challengeCatalog from "@/public/db.challenges.json";
import AdvancedChallenge from "./excercises/AdvancedChallenge";
import {
  generateAdvancedProblem,
  type AdvancedProblem,
} from "@/lib/advanced-challenges";

import ExcerciseAdditionBasic from "./excercises/level01/ExcerciseAdditionBasic";
import ExcerciseSubtractionBasic from "./excercises/level01/ExcerciseSubtractionBasic";
import ExcerciseMultiplicationBasic from "./excercises/level01/ExcerciseMultiplicationBasic";
import ExcerciseDivisionBasic from "./excercises/level01/ExcerciseDivisionBasic";
import ExcerciseDoubles from "./excercises/level01/ExcerciseDoubles";
import ExcerciseHalf from "./excercises/level01/ExcerciseHalf";

// ============================================================
// TIPOS
// ============================================================

type AdditionProblem = {
  sumandos: number[];
  correct: number;
};

type BinaryOpProblem = {
  numeros: [number, number];
  correct: number;
};

type Problem = AdditionProblem | BinaryOpProblem | AdvancedProblem;

type DigitFlight = {
  id: number;
  digit: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
};

// ============================================================
// FUNCIONES AUXILIARES PARA GENERAR PROBLEMAS
// ============================================================

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(values: T[]): T =>
  values[randomInt(0, values.length - 1)];

function createAddition(sumandos: number[]): AdditionProblem {
  return {
    sumandos,
    correct: sumandos.reduce((total, value) => total + value, 0),
  };
}

function createBinary(
  a: number,
  b: number,
  correct: number,
): BinaryOpProblem {
  return {
    numeros: [a, b],
    correct,
  };
}

// ============================================================
// GENERADOR DE PROBLEMAS
// Identificadores basados en el JSON de desafíos
// ============================================================

function generateProblem(keyLevel: string): Problem {
  if (/^prob_(frac|irr|alg|geo|trig)_\d+$/.test(keyLevel)) {
    return generateAdvancedProblem(keyLevel);
  }

  switch (keyLevel) {
    // --------------------------------------------------------
    // SUMAS
    // --------------------------------------------------------

    case "prob_add_1": {
      // Sumatoria de dos dígitos.
      const a = randomInt(2, 9);
      const b = randomInt(2, 9);

      return createAddition([a, b]);
    }

    case "prob_add_2": {
      // Suma de ocho dígitos.
      const sumandos = Array.from(
        { length: 8 },
        () => randomInt(2, 8),
      );

      return createAddition(sumandos);
    }

    case "prob_add_3": {
      // Sumatoria entre centenas.
      const a = randomInt(100, 999);
      const b = randomInt(100, 999);

      return createAddition([a, b]);
    }

    case "prob_add_4": {
      // Sumar decenas, centenas o millares exactos.
      const a = randomInt(2, 999);
      const b = pick([10, 100, 1000]);

      return createAddition([a, b]);
    }

    case "prob_add_5": {
      // Sumar 99 o 999 mediante compensación.
      const a = randomInt(10, 999);
      const b = pick([99, 999]);

      return createAddition([a, b]);
    }

    // --------------------------------------------------------
    // RESTAS
    // --------------------------------------------------------

    case "prob_sub_1": {
      // Resta de dos dígitos sin resultado negativo.
      const minuendo = randomInt(0, 9);
      const sustraendo = randomInt(0, minuendo);

      return createBinary(
        minuendo,
        sustraendo,
        minuendo - sustraendo,
      );
    }

    case "prob_sub_2": {
      // Resta entre números de dos o tres cifras.
      const minuendo = randomInt(10, 999);
      const sustraendo = randomInt(0, minuendo);

      return createBinary(
        minuendo,
        sustraendo,
        minuendo - sustraendo,
      );
    }

    case "prob_sub_3": {
      // Restar 999 equivale a restar 1000 y sumar 1.
      const minuendo = randomInt(1000, 9999);

      return createBinary(
        minuendo,
        999,
        minuendo - 999,
      );
    }

    // --------------------------------------------------------
    // MULTIPLICACIONES
    // --------------------------------------------------------

    case "prob_mul_1": {
      // Dobles de un dígito.
      const n = randomInt(0, 9);

      return createBinary(n, 2, n * 2);
    }

    case "prob_mul_2": {
      // Dobles de números hasta cinco.
      const n = randomInt(0, 5);

      return createBinary(n, 2, n * 2);
    }

    case "prob_mul_3": {
      // Dobles de números de dos cifras.
      const n = randomInt(10, 49);

      return createBinary(n, 2, n * 2);
    }

    case "prob_mul_4": {
      // Dobles de números de dos cifras terminados en 6-9.
      const decenas = randomInt(1, 9);
      const unidades = randomInt(6, 9);
      const n = decenas * 10 + unidades;

      return createBinary(n, 2, n * 2);
    }

    case "prob_mul_5": {
      // Tablas de multiplicar del 1 al 10.
      const a = randomInt(1, 10);
      const b = randomInt(1, 10);

      return createBinary(a, b, a * b);
    }

    case "prob_mul_6": {
      // Número de dos cifras por un dígito.
      const a = randomInt(10, 99);
      const b = randomInt(2, 9);

      return createBinary(a, b, a * b);
    }

    case "prob_mul_7": {
      // Multiplicar por 10 o 100.
      const a = randomInt(1, 999);
      const b = pick([10, 100]);

      return createBinary(a, b, a * b);
    }

    case "prob_mul_8": {
      // Multiplicar por 25.
      const a = randomInt(1, 40);

      return createBinary(a, 25, a * 25);
    }

    // --------------------------------------------------------
    // DIVISIONES
    // --------------------------------------------------------

    case "prob_div_1": {
      // División exacta con números pequeños.
      const divisor = randomInt(1, 9);
      const cociente = randomInt(1, 9);
      const dividendo = divisor * cociente;

      return createBinary(dividendo, divisor, cociente);
    }

    case "prob_div_2": {
      // Divisiones exactas basadas en las tablas.
      const divisor = randomInt(2, 10);
      const cociente = randomInt(1, 10);
      const dividendo = divisor * cociente;

      return createBinary(dividendo, divisor, cociente);
    }

    case "prob_div_3": {
      // Mitades de números pares.
      const dividendo = randomInt(1, 500) * 2;

      return createBinary(
        dividendo,
        2,
        dividendo / 2,
      );
    }

    case "prob_div_4": {
      // División exacta por tres.
      const cociente = randomInt(1, 99);
      const dividendo = cociente * 3;

      return createBinary(dividendo, 3, cociente);
    }

    case "prob_div_5": {
      // División por potencias de diez.
      const divisor = pick([10, 100]);
      const cociente = randomInt(1, 999);
      const dividendo = cociente * divisor;

      return createBinary(dividendo, divisor, cociente);
    }

    case "prob_div_6": {
      // División exacta por cinco.
      const cociente = randomInt(1, 199);
      const dividendo = cociente * 5;

      return createBinary(dividendo, 5, cociente);
    }

    case "prob_div_7": {
      // División exacta por 25.
      const cociente = randomInt(1, 40);
      const dividendo = cociente * 25;

      return createBinary(dividendo, 25, cociente);
    }

    case "prob_div_8": {
      // División exacta por 90.
      const cociente = randomInt(1, 99);
      const dividendo = cociente * 90;

      return createBinary(dividendo, 90, cociente);
    }

    case "prob_div_9": {
      // División exacta por 9, 99 o 999.
      const divisor = pick([9, 99, 999]);
      const cociente = randomInt(1, 9);
      const dividendo = divisor * cociente;

      return createBinary(dividendo, divisor, cociente);
    }

    case "prob_div_10": {
      // División exacta por centenas o millares.
      const divisor = pick([100, 200, 300, 400, 500, 1000]);
      const cociente = randomInt(1, 99);
      const dividendo = divisor * cociente;

      return createBinary(dividendo, divisor, cociente);
    }

    default:
      throw new Error(
        `Nivel de desafío no soportado: ${keyLevel}`,
      );
  }
}

// ============================================================
// CONSTANTES Y FORMATO
// ============================================================

const TOTAL_QUESTIONS = 3;
const COUNTDOWN_STEPS = ["3", "2", "1", "Go!"];
const FEEDBACK_DELAY_MS = 1500;

function formatElapsedTime(timeMs: number): string {
  if (timeMs < 1000) {
    return `${Math.round(timeMs)} ms`;
  }

  return `${(timeMs / 1000).toFixed(timeMs >= 10000 ? 1 : 2)} s`;
}

function parseNumericAnswer(value: string): number | null {
  const fraction = /^(-?\d+)\/(\d+)$/.exec(value);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator === 0
      ? null
      : Number(fraction[1]) / denominator;
  }

  if (!/^-?\d+(?:\.\d+)?$/.test(value)) {
    return null;
  }

  const answer = Number(value);
  return Number.isFinite(answer) ? answer : null;
}

function canAppendAnswerCharacter(current: string, character: string): boolean {
  if (character === "SI" || character === "NO") {
    return current.length === 0;
  }
  if (character === "<" || character === ">" || character === "=") {
    return current.length === 0;
  }
  if (current.length >= 12) return false;
  if (/^\d$/.test(character)) return true;
  if (character === "-") return current.length === 0;
  if (character === ".") {
    return !current.includes(".") && !current.includes("/") && /\d/.test(current);
  }
  if (character === "/") {
    return !current.includes("/") && !current.includes(".") && /^-?\d+$/.test(current);
  }
  return false;
}

// ============================================================
// PÁGINA DEL INTENTO
// ============================================================

function ExerciseAttemptPageContent({
  challengeId,
  levelId,
}: {
  challengeId: string;
  levelId: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const challengeInfo = challengeCatalog.find(
    (challenge) => challenge._id === challengeId,
  );

  // fadeOutLevelSound es el mismo mecanismo que ya funciona
  // en la página de niveles (navigateToExercise / handleSignOut).
  const { playLevelSound, fadeOutLevelSound, isMuted, toggleMute } =
    useSound();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [averageTimeMs, setAverageTimeMs] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const [isCountdownActive, setIsCountdownActive] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentResponseTimeMs, setCurrentResponseTimeMs] =
    useState<number | null>(null);
  const [digitFlights, setDigitFlights] = useState<DigitFlight[]>([]);

  const answerMode =
    challengeId === "prob_frac_3" || challengeId === "prob_trig_13"
      ? "yes-no"
      : challengeId === "prob_frac_4"
        ? "comparison"
        : "numeric";

  const answerTimesRef = useRef<number[]>([]);
  const questionStartTimeRef = useRef<number | null>(null);
  const nextDigitFlightIdRef = useRef(0);

  // --- Control de trabajo pendiente ---
  const timeoutRef = useRef<number | null>(null);
  // Intento vigente: se incrementa al reintentar o salir.
  const attemptIdRef = useRef(0);
  // El componente se está yendo o ya se desmontó.
  const isLeavingRef = useRef(false);
  // Evita dobles clics mientras corre el fade out (sin esperar re-render).
  const isBusyRef = useRef(false);

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Genera un problema nuevo al cambiar de pregunta o desafío.
  const problem = useMemo(
    () => generateProblem(challengeId),
    [challengeId, questionIndex],
  );

  // ----------------------------------------------------------
  // REGISTRO DEL INTENTO
  // ----------------------------------------------------------

  const attemptRegistrationMutation = useMutation({
    mutationFn: async (data: {
      score: number;
      averageTimeMs: number;
      attemptId: number;
    }) => {
      const { attemptId: _attemptId, ...body } = data;

      const res = await fetch(`/api/attempts/${challengeId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...body,
          levelId,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to register attempt");
      }

      return res.json();
    },

    onSuccess: (resp, variables) => {
      // Siempre refrescamos los datos del servidor...
      void queryClient.invalidateQueries({
        queryKey: ["user-challenges"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["user-levels"],
      });

      // ...pero solo tocamos la UI si el intento sigue vigente.
      if (
        isLeavingRef.current ||
        variables.attemptId !== attemptIdRef.current
      ) {
        return;
      }

      if (typeof resp.status?.stars === "number") {
        setStars(
          Math.max(0, Math.min(3, Math.floor(resp.status.stars))),
        );
      }

      playLevelSound(0); // Sonido de finalización del intento.
    },

    onError: (error) => {
      console.error("Error registering attempt:", error);
    },
  });

  // ----------------------------------------------------------
  // CRONÓMETRO DE RESPUESTA
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isCountdownActive && !finished && !isSubmitted) {
      questionStartTimeRef.current = performance.now();
    }
  }, [
    finished,
    isCountdownActive,
    isSubmitted,
    questionIndex,
  ]);

  // ----------------------------------------------------------
  // TECLADO NUMÉRICO
  // ----------------------------------------------------------

  const handleDigit = useCallback(
    (digit: string, origin: DOMRect) => {
      if (isCountdownActive || isSubmitted) return;
      if (!canAppendAnswerCharacter(userAnswer, digit)) return;

      setUserAnswer((previous) =>
        canAppendAnswerCharacter(previous, digit) ? previous + digit : previous,
      );

      const answerDisplay = document.querySelector<HTMLElement>(
        "[data-answer-display]",
      );
      if (answerDisplay) {
        const target = answerDisplay.getBoundingClientRect();
        const id = nextDigitFlightIdRef.current++;
        setDigitFlights((previous) => [
          ...previous.slice(-3),
          {
            id,
            digit,
            fromX: origin.left + origin.width / 2 - 10,
            fromY: origin.top + origin.height / 2 - 18,
            toX: target.left + target.width / 2 - 10,
            toY: target.top + target.height / 2 - 18,
          },
        ]);
      }
    },
    [isCountdownActive, isSubmitted, userAnswer],
  );

  const handleDelete = useCallback(() => {
    if (isCountdownActive || isSubmitted) return;

    setUserAnswer((prev) => prev.slice(0, -1));
  }, [isCountdownActive, isSubmitted]);

  const handleSubmit = useCallback(() => {
    const hasValidAnswer =
      answerMode === "yes-no"
        ? userAnswer === "SI" || userAnswer === "NO"
        : answerMode === "comparison"
          ? ["<", "=", ">"].includes(userAnswer)
          : parseNumericAnswer(userAnswer) !== null;

    if (isCountdownActive || isSubmitted || !hasValidAnswer) {
      return;
    }

    setIsSubmitted(true);

    const responseTimeMs = questionStartTimeRef.current
      ? performance.now() - questionStartTimeRef.current
      : 0;

    const updatedAnswerTimes = [
      ...answerTimesRef.current,
      responseTimeMs,
    ];

    answerTimesRef.current = updatedAnswerTimes;

    const correct =
      answerMode === "numeric"
        ? (() => {
            const enteredAnswer = parseNumericAnswer(userAnswer);
            const expectedAnswer = parseNumericAnswer(String(problem.correct));
            return (
              enteredAnswer !== null &&
              expectedAnswer !== null &&
              Math.abs(enteredAnswer - expectedAnswer) < 1e-9
            );
          })()
        : userAnswer === String(problem.correct);

    setIsCorrect(correct);
    setCurrentResponseTimeMs(responseTimeMs);

    const nextScore = correct ? score + 1 : score;

    if (correct) {
      setScore(nextScore);
    }

    // Mostrar feedback antes de avanzar (cancelable).
    clearPendingTimeout();

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;

      // Si el usuario ya salió, no hacemos nada.
      if (isLeavingRef.current) return;

      if (questionIndex + 1 >= TOTAL_QUESTIONS) {
        const avgTimeMs =
          updatedAnswerTimes.reduce(
            (total, time) => total + time,
            0,
          ) / updatedAnswerTimes.length;

        setScore(nextScore);
        setAverageTimeMs(avgTimeMs);
        setFinished(true);

        attemptRegistrationMutation.mutate({
          score: nextScore,
          averageTimeMs: avgTimeMs,
          attemptId: attemptIdRef.current,
        });
      } else {
        setQuestionIndex((index) => index + 1);
        setUserAnswer("");
        setDigitFlights([]);
        setIsSubmitted(false);
        setIsCorrect(null);
        setCurrentResponseTimeMs(null);
      }
    }, FEEDBACK_DELAY_MS);
  }, [
    attemptRegistrationMutation,
    clearPendingTimeout,
    isCountdownActive,
    isSubmitted,
    answerMode,
    userAnswer,
    questionIndex,
    problem,
    score,
  ]);

  // ----------------------------------------------------------
  // REINICIAR Y SALIR
  // ----------------------------------------------------------

  const restart = useCallback(() => {
    setQuestionIndex(0);
    setScore(0);
    setStars(0);
    setAverageTimeMs(0);
    setUserAnswer("");
    setDigitFlights([]);
    setIsSubmitted(false);
    setIsCorrect(null);
    setFinished(false);
    setIsCountdownActive(true);
    setCurrentResponseTimeMs(null);

    answerTimesRef.current = [];
    questionStartTimeRef.current = null;
  }, []);

  const handleRetry = useCallback(async () => {
    if (isBusyRef.current) return;
    isBusyRef.current = true;
    setIsNavigating(true);

    clearPendingTimeout();
    // Invalida cualquier respuesta de mutación pendiente del intento anterior.
    attemptIdRef.current += 1;

    try {
      await fadeOutLevelSound();
    } finally {
      // Si mientras tanto el usuario salió, no reiniciamos nada.
      if (!isLeavingRef.current) {
        restart();
      }

      isBusyRef.current = false;
      setIsNavigating(false);
    }
  }, [clearPendingTimeout, fadeOutLevelSound, restart]);

  const handleBackToLevels = useCallback(async () => {
    if (isBusyRef.current) return;
    isBusyRef.current = true;
    setIsNavigating(true);

    // Igual que en la página de niveles: fade out y luego navegar.
    isLeavingRef.current = true;
    attemptIdRef.current += 1;
    clearPendingTimeout();

    try {
      await fadeOutLevelSound();
    } finally {
      router.push("/levels");
    }
  }, [clearPendingTimeout, fadeOutLevelSound, router]);

  // ----------------------------------------------------------
  // RESULTADOS FINALES
  // ----------------------------------------------------------

  if (finished) {
    return (
      <FinishedResults
        stars={stars}
        score={score}
        totalQuestions={TOTAL_QUESTIONS}
        averageTimeMs={averageTimeMs}
        onRetry={() => {
          void handleRetry();
        }}
        onBack={() => {
          void handleBackToLevels();
        }}
      />
    );
  }

  // ----------------------------------------------------------
  // RENDERIZADO DEL EJERCICIO
  // ----------------------------------------------------------

  const exerciseProps = {
    index: questionIndex,
    isCountdownActive,
    totalQuestions: TOTAL_QUESTIONS,
    userAnswer,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#b6d7a8] relative">
      {/* Barra superior */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-2 sm:px-6 py-3 sm:py-4 bg-transparent">
        <button
          type="button"
          onClick={() => {
            void handleBackToLevels();
          }}
          disabled={isNavigating}
          className="flex items-center gap-2 text-xs sm:text-sm font-medium text-black hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Image
            src="/images/flecha_izquierda.png"
            alt="Volver"
            width={42}
            height={42}
            className="drop-shadow-lg w-12 h-12"
            style={{ height: "auto" }}
          />

          <span className="text-lg sm:text-2xl">Salir</span>
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Activar sonido" : "Silenciar"}
          className="bg-black/50 backdrop-blur-sm p-2 sm:p-3 rounded-full transition-all duration-200 hover:bg-black/70"
        >
          <span className="text-white text-xl">
            {isMuted ? "🔇" : "🔉"}
          </span>
        </button>
          {challengeInfo && (
            <details className="absolute top-full left-2 right-14 z-30 mx-auto max-w-3xl sm:left-20 sm:right-20">
              <summary className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-white/90 px-3 py-2 text-sm text-slate-900 shadow-lg">
                <span className="truncate font-bold">{challengeInfo.name}</span>
                <span className="shrink-0 text-xs font-semibold text-slate-600">
                  Ver explicación
                </span>
              </summary>
              <p className="mt-1 max-h-40 overflow-y-auto rounded-lg bg-white/95 p-3 text-sm leading-relaxed text-slate-800 shadow-lg">
                {challengeInfo.explain}
              </p>
            </details>
          )}
      </header>

      {/* Ejercicio y teclado */}
      <main
        data-answer-state={
          isCorrect === null ? "idle" : isCorrect ? "correct" : "incorrect"
        }
        className="flex flex-col md:flex-row w-full pt-32 pb-0 md:pb-0 gap-2 md:gap-0"
      >
          {"prompt" in problem ? (
            <AdvancedChallenge
              {...exerciseProps}
              prompt={problem.prompt}
            />
          ) : challengeId.startsWith("prob_add_") ? (
          <ExcerciseAdditionBasic
            {...exerciseProps}
            problem={problem as AdditionProblem}
          />
          ) : challengeId.startsWith("prob_sub_") ? (
          <ExcerciseSubtractionBasic
            {...exerciseProps}
            problem={problem as BinaryOpProblem}
          />
          ) : challengeId === "prob_mul_1" ? (
          <ExcerciseDoubles
            {...exerciseProps}
            problem={problem as BinaryOpProblem}
          />
          ) : challengeId.startsWith("prob_mul_") ? (
            <ExcerciseMultiplicationBasic
              {...exerciseProps}
              problem={problem as BinaryOpProblem}
            />
          ) : challengeId === "prob_div_3" ? (
          <ExcerciseHalf
            {...exerciseProps}
            problem={problem as BinaryOpProblem}
          />
          ) : challengeId.startsWith("prob_div_") ? (
            <ExcerciseDivisionBasic
              {...exerciseProps}
              problem={problem as BinaryOpProblem}
            />
          ) : null}

        <NumericKeypad
          onDigit={handleDigit}
          onDelete={handleDelete}
          onSubmit={handleSubmit}
          allowSymbols={"prompt" in problem}
          answerMode={answerMode}
          disabled={isCountdownActive || isSubmitted || isNavigating}
        />
      </main>

      <AnimatePresence>
          {digitFlights.map((flight) => (
            <motion.span
              key={flight.id}
              initial={{
                x: flight.fromX,
                y: flight.fromY,
                scale: 1.45,
                opacity: 0.9,
              }}
              animate={{
                x: flight.toX,
                y: flight.toY,
                scale: 0.65,
                opacity: 0.08,
              }}
              transition={{ duration: 0.34, ease: "easeIn" }}
              onAnimationComplete={() =>
                setDigitFlights((current) =>
                  current.filter((item) => item.id !== flight.id),
                )
              }
              aria-hidden="true"
              className="pointer-events-none fixed left-0 top-0 z-50 font-mono text-3xl font-bold text-black"
            >
              {flight.digit}
            </motion.span>
          ))}
      </AnimatePresence>

      {/* Cuenta regresiva */}
      {isCountdownActive && (
        <CountDown
          steps={COUNTDOWN_STEPS}
          onFinish={() => setIsCountdownActive(false)}
        />
      )}

      {/* Feedback de respuesta */}
      <AnimatePresence>
        {isCorrect !== null && (
          <motion.div
            key="feedback-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.35, y: 28 }}
              animate={{ scale: [0.35, 1.12, 1], y: [28, -6, 0] }}
              exit={{ scale: 0.8, y: -16 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="flex max-w-[70vw] flex-col items-center text-center"
            >
              <motion.svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className={`h-24 w-24 sm:h-32 sm:w-32 ${
                  isCorrect ? "text-lime-300" : "text-red-500"
                }`}
                style={{
                  filter: isCorrect
                    ? "drop-shadow(0 0 18px rgba(217, 249, 157, 0.95))"
                    : "drop-shadow(0 0 18px rgba(239, 68, 68, 0.95))",
                }}
              >
                {isCorrect ? (
                  <motion.path
                    d="m5 12 4 4L19 6"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, delay: 0.15 }}
                  />
                ) : (
                  <motion.path
                    d="m6 6 12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                  />
                )}
              </motion.svg>

              <p
                className={`feedback-text-outline mt-2 text-3xl font-black sm:text-4xl ${
                  isCorrect ? "text-lime-300" : "text-red-500"
                }`}
                style={{
                  textShadow: isCorrect
                    ? "0 0 12px rgba(217, 249, 157, 0.95)"
                    : "0 0 12px rgba(239, 68, 68, 0.95)",
                }}
              >
                {isCorrect ? "¡Correcto!" : "Incorrecto"}
              </p>

              {!isCorrect && (
                <p className="feedback-text-outline mt-1 text-xl font-bold text-red-300">
                  Respuesta correcta:
                  <span className="feedback-text-outline ml-2 inline-block text-3xl font-black sm:text-4xl">
                    {problem.correct}
                  </span>
                </p>
              )}

              {currentResponseTimeMs !== null && (
                <p
                  className={`feedback-text-outline mt-2 text-xl font-bold sm:text-2xl ${
                    isCorrect ? "text-lime-200" : "text-red-300"
                  }`}
                  style={{
                    textShadow: isCorrect
                      ? "0 0 10px rgba(217, 249, 157, 0.85)"
                      : "0 0 10px rgba(239, 68, 68, 0.85)",
                  }}
                >
                  {formatElapsedTime(currentResponseTimeMs)}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================
// COMPONENTE EXPORTADO
// Se conserva el nombre ExcerciseAttemp para compatibilidad
// ============================================================

export default function ExcerciseAttemp({
  challengeId,
  levelId,
}: {
  challengeId: string;
  levelId: string;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-[#b6d7a8]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-yellow-400 border-t-transparent" />
        </div>
      }
    >
      <ExerciseAttemptPageContent
        challengeId={challengeId}
        levelId={levelId}
      />
    </Suspense>
  );
}
