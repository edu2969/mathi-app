import { useRef } from "react";
import AnimatedAnswer from "../prefabs/AnimatedAnswer";
import MathStatement from "../prefabs/MathStatement";
import type { AdvancedProblem } from "@/lib/advanced-challenges";

export default function AdvancedChallenge({
  index,
  prompt,
  diagram,
  explanation,
  isCountdownActive,
  userAnswer,
  totalQuestions,
}: {
  index: number;
  prompt: string;
  diagram?: AdvancedProblem["diagram"];
  explanation?: { name: string; explain: string };
  isCountdownActive: boolean;
  userAnswer: string;
  totalQuestions: number;
}) {
  const explanationRef = useRef<HTMLDialogElement>(null);

  return (
    <section className="relative w-full px-4 sm:px-6">
      <div className="flex w-full flex-col gap-3">
        <div className="flex flex-row items-center justify-start gap-3 md:absolute md:left-6 md:top-0 md:flex-col md:items-start md:gap-0">
          <span className="text-md sm:text-lg text-slate-700 mb-1">
            <b>Ejercicio</b>
          </span>
          <span
            className="text-4xl sm:text-6xl text-black font-bold leading-none"
            style={{ fontFamily: "var(--font-dotgothic)" }}
          >
            {index + 1}
            <small className="text-xl px-2">/</small>
            {totalQuestions}
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-lg min-w-0 flex-col items-center md:max-w-[min(32rem,calc(100%-16rem))]">
          <div className="w-full rounded-xl bg-white/90 px-4 py-3 text-center text-lg sm:text-xl text-slate-900 shadow-sm">
            <MathStatement text={isCountdownActive ? "?" : prompt} />
            {!isCountdownActive && diagram && (
              <figure className="mx-auto mt-2 w-32 max-w-full sm:w-44">
                <svg
                  viewBox="0 0 200 140"
                  role="img"
                  aria-label={`Triángulo rectángulo${diagram.showAngle ? " con ángulo theta" : ""}. ${diagram.opposite ? `Cateto ${diagram.showAngle ? "opuesto" : "vertical"}: ${diagram.opposite}. ` : ""}${diagram.adjacent ? `Cateto ${diagram.showAngle ? "adyacente" : "horizontal"}: ${diagram.adjacent}. ` : ""}${diagram.hypotenuse ? `Hipotenusa: ${diagram.hypotenuse}.` : ""}`}
                >
                  <path d="M 28 110 L 165 110 L 165 18 Z M 153 110 L 153 98 L 165 98" fill="none" stroke="currentColor" strokeWidth="2" />
                  {diagram.showAngle && <text x="54" y="104" fontSize="16">θ</text>}
                  {diagram.adjacent && <text x="95" y="132" textAnchor="middle" fontSize="16">{diagram.adjacent}</text>}
                  {diagram.opposite && <text x="175" y="70" fontSize="16">{diagram.opposite}</text>}
                  {diagram.hypotenuse && <text x="83" y="51" textAnchor="middle" fontSize="16">{diagram.hypotenuse}</text>}
                </svg>
                <figcaption className="text-xs text-slate-600">Esquema no necesariamente a escala</figcaption>
              </figure>
            )}
          </div>

          <div className="relative mt-3 flex items-center space-x-2 sm:space-x-4 bg-linear-to-b from-[#e0e0e0] to-[#b6b6b6] px-4 py-3 rounded-lg border-2 border-black shadow-inner min-w-30">
            {explanation && (
              <button
                type="button"
                aria-label="Ver explicación"
                aria-haspopup="dialog"
                onClick={() => explanationRef.current?.showModal()}
                className="absolute right-full mr-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-black bg-white text-xl font-bold text-black shadow-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                ?
              </button>
            )}
            <span className="text-sm sm:text-base font-semibold text-black">Respuesta</span>
            <div className="min-w-12 sm:min-w-24 text-right text-2xl sm:text-4xl font-bold text-black font-mono">
              <AnimatedAnswer
                value={isCountdownActive ? "?" : userAnswer}
              />
            </div>
          </div>
        </div>
      </div>
      {explanation && (
        <dialog
          ref={explanationRef}
          aria-labelledby="explanation-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-black/60 sm:p-6"
        >
          <form method="dialog">
            <div className="flex items-start justify-between gap-4">
              <h2 id="explanation-title" className="text-xl font-bold">
                {explanation.name}
              </h2>
              <button
                type="submit"
                aria-label="Cerrar explicación"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                ×
              </button>
            </div>
            <p className="mt-4 whitespace-pre-wrap leading-relaxed">{explanation.explain}</p>
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-emerald-800 px-5 py-2 font-semibold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                Aceptar
              </button>
            </div>
          </form>
        </dialog>
      )}
    </section>
  );
}
