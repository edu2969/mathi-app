import AnimatedAnswer from "../prefabs/AnimatedAnswer";

export default function AdvancedChallenge({
  index,
  prompt,
  isCountdownActive,
  userAnswer,
  totalQuestions,
}: {
  index: number;
  prompt: string;
  isCountdownActive: boolean;
  userAnswer: string;
  totalQuestions: number;
}) {
  return (
    <section className="w-full h-[75vh] md:w-3/5 flex flex-col px-4 md:px-0">
      <div className="flex w-full max-w-lg flex-col gap-3 mx-auto mb-2 md:flex-row md:items-start">
        <div className="flex flex-row items-center justify-start gap-3 md:flex-col md:items-start md:gap-0 md:mr-4 md:min-w-17.5">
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

        <div className="flex min-w-0 flex-col items-center flex-1">
          <div className="flex items-center justify-center min-h-28 mb-2 sm:mb-4">
            <span className="w-full break-words text-xl sm:text-2xl md:text-3xl text-black font-bold text-center leading-snug">
              {isCountdownActive ? "?" : prompt}
            </span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 bg-linear-to-b from-[#e0e0e0] to-[#b6b6b6] px-4 py-3 rounded-lg border-2 border-black shadow-inner min-w-30">
            <span className="text-2xl sm:text-4xl font-bold text-black font-mono">
              =
            </span>
            <div className="min-w-12 sm:min-w-24 text-right text-2xl sm:text-4xl font-bold text-black font-mono">
              <AnimatedAnswer
                value={isCountdownActive ? "?" : userAnswer}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
