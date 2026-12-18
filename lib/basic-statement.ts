type BasicProblem =
  | { sumandos: number[] }
  | { numeros: [number, number] };

export function basicStatement(problem: BasicProblem, challengeId: string, index: number): string {
  if ("sumandos" in problem) {
    return `Calcula la suma: $$${problem.sumandos.join(" + ")}$$`;
  }

  const [a, b] = problem.numeros;
  if (challengeId === "prob_mul_1") {
    return [
      String.raw`Calcula $2 \times ${a}$.`,
      String.raw`Calcula $${a} \times 2$.`,
      `Calcula el doble de $${a}$.`,
      `Calcula dos veces $${a}$.`,
    ][(index + a) % 4];
  }
  if (challengeId === "prob_div_3") {
    return [
      String.raw`Calcula $${a} \div 2$.`,
      String.raw`Calcula $\frac{${a}}{2}$.`,
      `Calcula la mitad de $${a}$.`,
      `¿Cuál es la mitad de $${a}$?`,
    ][(index + a) % 4];
  }
  if (challengeId.startsWith("prob_sub_")) {
    return `Calcula la resta: $$${a} - ${b}$$`;
  }
  if (challengeId.startsWith("prob_mul_")) {
    return String.raw`Calcula la multiplicación: $$${a} \times ${b}$$`;
  }
  if (challengeId.startsWith("prob_div_")) {
    return String.raw`Calcula la división: $$${a} \div ${b}$$`;
  }
  throw new Error(`Desafío básico no soportado: ${challengeId}`);
}
