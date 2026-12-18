import { motion } from "framer-motion";

interface NumericKeypadProps {
  onDigit: (digit: string, origin: DOMRect) => void;
  onDelete: () => void;
  onSubmit: () => void;
  disabled: boolean;
  allowSymbols?: boolean;
  answerMode?: "numeric" | "yes-no" | "comparison";
}

export default function NumericKeypad({
  onDigit,
  onDelete,
  onSubmit,
  disabled,
  allowSymbols = false,
  answerMode = "numeric",
}: NumericKeypadProps) {
  const keys: Array<number | string> =
    answerMode === "yes-no"
      ? ["SI", "NO", "D", "O"]
      : answerMode === "comparison"
        ? ["<", "=", ">", "D", "O"]
        : [
            1, 2, 3, 4, 5, 6, 7, 8, 9, "D", 0,
            ...(allowSymbols ? ["-", "/", "."] : []),
            "O",
          ];

  return (<section className="fixed w-full md:w-2/5 bottom-0 right-0 md:left-1/2 md:right-auto md:-translate-x-1/2 bg-black flex items-end md:items-center justify-center px-0 md:px-0 md:pb-0">
    <div className="flex flex-row flex-wrap justify-center w-full h-full px-2 py-4 bg-[#222] sm:rounded-2xl shadow-inner border-black relative md:max-w-xl md:mx-auto">
      {/* Efecto brillo superior */}
      <div className="absolute top-0 left-0 w-full h-3 bg-linear-to-b from-white/30 to-transparent rounded-t-2xl pointer-events-none" />
      {keys.map((key) => {
        const isDelete = key === "D";
        const isOk = key === "O";
        return (
          <motion.button
            key={`tecla_${key}`}
            disabled={disabled}
            onClick={(event) => {
              if (isDelete) onDelete();
              else if (isOk) onSubmit();
              else onDigit(key.toString(), event.currentTarget.getBoundingClientRect());
            }}
            whileTap={disabled ? undefined : { scale: 0.9, y: 2 }}
            transition={{ type: "spring", stiffness: 500, damping: 22 }}
            aria-label={
              isDelete ? "Borrar último carácter" : isOk ? "Confirmar respuesta" : `Ingresar ${key}`
            }
            className={`
              w-[30%] h-12 m-[1.5%] text-white text-2xl font-bold text-center
              transition-[filter,box-shadow] duration-150 shadow-lg touch-manipulation
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'}
              ${isDelete ?
                'bg-linear-to-b from-red-700 via-red-900 to-black border-b-4 border-red-900' :
                isOk ?
                  'bg-linear-to-b from-emerald-600 via-emerald-800 to-black border-b-4 border-emerald-900' :
                  'bg-linear-to-b from-black via-gray-900 to-gray-800 border-b-4 border-gray-900'
              }
              rounded-xl
              relative
              overflow-hidden
            `}
            style={{ fontFamily: 'monospace', boxShadow: '0 2px 8px #0008' }}
          >
            {/* Brillo superior botón */}
            <span className="absolute top-0 left-0 w-full h-2 bg-linear-to-b from-white/30 to-transparent rounded-t-xl pointer-events-none" />
            <span className="relative z-10">{isDelete ? '⌫' : isOk ? 'OK' : key}</span>
          </motion.button>
        );
      })}
    </div>
  </section>
  );
}
