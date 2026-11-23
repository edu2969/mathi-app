export interface AdvancedProblem {
  prompt: string;
  correct: string;
}

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(values: T[]): T =>
  values[randomInt(0, values.length - 1)];

const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);

const lcm = (a: number, b: number): number =>
  Math.abs((a / gcd(a, b)) * b);

function coprimePair(min: number, max: number): [number, number] {
  let a = randomInt(min, max);
  let b = randomInt(min, max);
  while (gcd(a, b) !== 1) {
    a = randomInt(min, max);
    b = randomInt(min, max);
  }
  return [a, b];
}

function reducedFraction(numerator: number, denominator: number): string {
  const divisor = gcd(numerator, denominator);
  return `${numerator / divisor}/${denominator / divisor}`;
}

function createFractionProblem(index: number): AdvancedProblem {
  switch (index) {
    case 1: {
      const numerator = randomInt(1, 8);
      const denominator = randomInt(numerator + 1, 10);
      const factor = randomInt(2, 5);
      return {
        prompt: `Completa la fracción equivalente: ${numerator}/${denominator} = ?/${denominator * factor}. Escribe el numerador.`,
        correct: String(numerator * factor),
      };
    }
    case 2: {
      const [numerator, denominator] = coprimePair(2, 9);
      const factor = randomInt(2, 5);
      return {
        prompt: `Simplifica ${numerator * factor}/${denominator * factor}. ¿Cuál es el máximo común divisor que debes usar?`,
        correct: String(factor),
      };
    }
    case 3: {
      const [numerator, denominator] =
        Math.random() < 0.5
          ? coprimePair(2, 9)
          : [randomInt(1, 4) * 2, randomInt(2, 4) * 2];
      return {
        prompt: `¿La fracción ${numerator}/${denominator} es irreducible? Escribe 1 para sí o 0 para no.`,
        correct: String(gcd(numerator, denominator) === 1 ? 1 : 0),
      };
    }
    case 4: {
      const [leftNumerator, leftDenominator] = coprimePair(2, 9);
      const [rightNumerator, rightDenominator] = coprimePair(2, 9);
      const left = leftNumerator * rightDenominator;
      const right = rightNumerator * leftDenominator;
      return {
        prompt: `Compara ${leftNumerator}/${leftDenominator} y ${rightNumerator}/${rightDenominator}. Escribe 1 si la primera es mayor, 2 si son iguales o 3 si la segunda es mayor.`,
        correct: String(left > right ? 1 : left === right ? 2 : 3),
      };
    }
    case 5: {
      const denominator = randomInt(3, 10);
      const numerator1 = randomInt(1, denominator - 1);
      const numerator2 = randomInt(1, denominator - 1);
      return {
        prompt: `Suma ${numerator1}/${denominator} + ${numerator2}/${denominator}. ¿Cuál es el numerador del resultado?`,
        correct: String(numerator1 + numerator2),
      };
    }
    case 6: {
      const denominator = randomInt(3, 10);
      const numerator1 = randomInt(2, denominator);
      const numerator2 = randomInt(1, numerator1 - 1);
      return {
        prompt: `Resta ${numerator1}/${denominator} − ${numerator2}/${denominator}. ¿Cuál es el numerador del resultado?`,
        correct: String(numerator1 - numerator2),
      };
    }
    case 7: {
      const denominator1 = randomInt(2, 9);
      let denominator2 = randomInt(2, 9);
      while (denominator1 === denominator2) {
        denominator2 = randomInt(2, 9);
      }
      const numerator1 = randomInt(1, denominator1 - 1);
      const numerator2 = randomInt(1, denominator2 - 1);
      const commonDenominator = lcm(denominator1, denominator2);
      const resultNumerator =
        numerator1 * (commonDenominator / denominator1) +
        numerator2 * (commonDenominator / denominator2);
      return {
        prompt: `Suma ${numerator1}/${denominator1} + ${numerator2}/${denominator2}. Con denominador común ${commonDenominator}, ¿cuál es el numerador antes de simplificar?`,
        correct: String(resultNumerator),
      };
    }
    case 8: {
      let numerator1 = randomInt(1, 8);
      let denominator1 = randomInt(2, 9);
      let numerator2 = randomInt(1, 8);
      let denominator2 = randomInt(2, 9);
      while (
        denominator1 === denominator2 ||
        numerator1 * denominator2 < numerator2 * denominator1
      ) {
        numerator1 = randomInt(1, 8);
        denominator1 = randomInt(2, 9);
        numerator2 = randomInt(1, 8);
        denominator2 = randomInt(2, 9);
      }
      const commonDenominator = lcm(denominator1, denominator2);
      const difference =
        numerator1 * (commonDenominator / denominator1) -
        numerator2 * (commonDenominator / denominator2);
      const divisor = gcd(difference, commonDenominator);
      return {
        prompt: `Resta ${numerator1}/${denominator1} − ${numerator2}/${denominator2} y simplifica. ¿Cuál es el numerador de la fracción final?`,
        correct: String(difference / divisor),
      };
    }
    case 9: {
      const numerator1 = randomInt(1, 8);
      const denominator1 = randomInt(numerator1 + 1, 10);
      const numerator2 = randomInt(1, 8);
      const denominator2 = randomInt(numerator2 + 1, 10);
      return {
        prompt: `Multiplica ${numerator1}/${denominator1} × ${numerator2}/${denominator2} y simplifica. Escribe el resultado como numerador/denominador.`,
        correct: reducedFraction(
          numerator1 * numerator2,
          denominator1 * denominator2,
        ),
      };
    }
    case 10: {
      const numerator1 = randomInt(1, 8);
      const denominator1 = randomInt(numerator1 + 1, 10);
      const numerator2 = randomInt(1, 8);
      const denominator2 = randomInt(numerator2 + 1, 10);
      return {
        prompt: `Divide ${numerator1}/${denominator1} ÷ ${numerator2}/${denominator2} y simplifica. Escribe el resultado como numerador/denominador.`,
        correct: reducedFraction(
          numerator1 * denominator2,
          denominator1 * numerator2,
        ),
      };
    }
    case 11: {
      const denominator = randomInt(2, 9);
      const numerator = randomInt(1, denominator - 1);
      const quotient = randomInt(2, 12);
      const amount = denominator * quotient;
      return {
        prompt: `Calcula ${numerator}/${denominator} de ${amount}: divide primero por ${denominator} y luego multiplica por ${numerator}.`,
        correct: String(quotient * numerator),
      };
    }
    case 12: {
      const denominator = pick([2, 4, 5, 8, 10, 20, 25, 40, 50, 100]);
      const numerator = randomInt(1, denominator - 1);
      return {
        prompt: `Convierte ${numerator}/${denominator} a número decimal.`,
        correct: String(numerator / denominator),
      };
    }
    case 13: {
      const numerator = randomInt(10, 99);
      const divisor = gcd(numerator, 100);
      return {
        prompt: `Convierte 0.${String(numerator).padStart(2, "0")} a fracción sobre 100 y simplifica. ¿Cuál es el numerador final?`,
        correct: String(numerator / divisor),
      };
    }
    case 14: {
      const whole = randomInt(1, 8);
      const denominator = randomInt(2, 9);
      const numerator = randomInt(1, denominator - 1);
      return {
        prompt: `Convierte el número mixto ${whole} ${numerator}/${denominator} a fracción impropia. Escribe el numerador.`,
        correct: String(whole * denominator + numerator),
      };
    }
    case 15: {
      const factor = randomInt(2, 5);
      const otherNumerator = randomInt(1, 8);
      return {
        prompt: `Resuelve la proporción ${factor}/${factor * 2} = ${otherNumerator}/?.`,
        correct: String(otherNumerator * 2),
      };
    }
    default:
      throw new Error(`Ejercicio de fracciones no soportado: ${index}`);
  }
}

function createIrrationalProblem(index: number): AdvancedProblem {
  switch (index) {
    case 1: {
      const base = randomInt(2, 15);
      return { prompt: `Calcula ${base}².`, correct: String(base ** 2) };
    }
    case 2: {
      const base = randomInt(2, 8);
      return { prompt: `Calcula ${base}³.`, correct: String(base ** 3) };
    }
    case 3: {
      const base = randomInt(2, 20);
      return { prompt: `¿Cuánto vale ${base}⁰?`, correct: "1" };
    }
    case 4: {
      const base = randomInt(2, 99);
      return { prompt: `Calcula ${base}¹.`, correct: String(base) };
    }
    case 5: {
      const base = randomInt(2, 9);
      const exponent1 = randomInt(1, 5);
      const exponent2 = randomInt(1, 5);
      return {
        prompt: `${base}^${exponent1} × ${base}^${exponent2} = ${base}^?. ¿Qué exponente resulta?`,
        correct: String(exponent1 + exponent2),
      };
    }
    case 6: {
      const base = randomInt(2, 9);
      const exponent1 = randomInt(2, 8);
      const exponent2 = randomInt(0, exponent1 - 1);
      return {
        prompt: `${base}^${exponent1} ÷ ${base}^${exponent2} = ${base}^?. ¿Qué exponente resulta?`,
        correct: String(exponent1 - exponent2),
      };
    }
    case 7: {
      const base = randomInt(2, 9);
      const exponent1 = randomInt(1, 4);
      const exponent2 = randomInt(2, 4);
      return {
        prompt: `(${base}^${exponent1})^${exponent2} = ${base}^?. ¿Qué exponente resulta?`,
        correct: String(exponent1 * exponent2),
      };
    }
    case 8: {
      const exponent = randomInt(1, 4);
      return {
        prompt: `Calcula 10^${exponent}.`,
        correct: String(10 ** exponent),
      };
    }
    case 9: {
      const root = randomInt(2, 15);
      return {
        prompt: `Calcula √${root ** 2}.`,
        correct: String(root),
      };
    }
    case 10: {
      const root = randomInt(2, 8);
      return {
        prompt: `Calcula ∛${root ** 3}.`,
        correct: String(root),
      };
    }
    case 11: {
      let radicand = randomInt(2, 100);
      while (Number.isInteger(Math.sqrt(radicand))) {
        radicand = randomInt(2, 100);
      }
      return {
        prompt: `Estima √${radicand} al entero más cercano.`,
        correct: String(Math.round(Math.sqrt(radicand))),
      };
    }
    case 12: {
      const root1 = randomInt(2, 9);
      const root2 = randomInt(2, 9);
      return {
        prompt: `Separa la raíz del producto: √(${root1 ** 2} × ${root2 ** 2}). ¿Cuál es el resultado?`,
        correct: String(root1 * root2),
      };
    }
    case 13: {
      const root1 = randomInt(2, 9);
      const root2 = randomInt(2, 9);
      const numeratorRoot = root1 * root2;
      return {
        prompt: `Simplifica √(${numeratorRoot ** 2}/${root2 ** 2}) usando la raíz del numerador y del denominador.`,
        correct: String(root1),
      };
    }
    case 14: {
      const base = randomInt(2, 12);
      return {
        prompt: `Escribe ${base}⁻¹ como fracción. ¿Qué número va en el denominador?`,
        correct: String(base),
      };
    }
    case 15: {
      const radicand = pick([2, 3, 5, 6, 7, 10]);
      return {
        prompt: `Racionaliza 1/√${radicand}. ¿Qué número queda en el denominador?`,
        correct: String(radicand),
      };
    }
    default:
      throw new Error(`Ejercicio de potencias y raíces no soportado: ${index}`);
  }
}

function createAlgebraProblem(index: number): AdvancedProblem {
  switch (index) {
    case 1: {
      const x = randomInt(1, 9);
      const coefficient = randomInt(2, 8);
      const constant = randomInt(1, 15);
      return {
        prompt: `Evalúa  ${coefficient}x + ${constant} cuando x = ${x}.`,
        correct: String(coefficient * x + constant),
      };
    }
    case 2: {
      const coefficient1 = randomInt(1, 9);
      const coefficient2 = randomInt(1, 9);
      return {
        prompt: `Reduce ${coefficient1}x + ${coefficient2}x. Escribe el coeficiente de x.`,
        correct: String(coefficient1 + coefficient2),
      };
    }
    case 3: {
      const coefficient1 = randomInt(2, 9);
      const coefficient2 = randomInt(1, coefficient1 - 1);
      const constant1 = randomInt(1, 9);
      const constant2 = randomInt(1, 9);
      return {
        prompt: `Reduce ${coefficient1}x + ${constant1} − ${coefficient2}x + ${constant2}. ¿Cuál es el coeficiente de x?`,
        correct: String(coefficient1 - coefficient2),
      };
    }
    case 4: {
      const factor = randomInt(2, 9);
      const coefficient = randomInt(2, 9);
      const constant = randomInt(1, 9);
      return {
        prompt: `Desarrolla ${factor}(${coefficient}x + ${constant}). ¿Cuál es el coeficiente de x?`,
        correct: String(factor * coefficient),
      };
    }
    case 5: {
      const [coefficient1, coefficient2] = coprimePair(2, 9);
      const exponent1 = randomInt(1, 4);
      const exponent2 = randomInt(1, 4);
      return {
        prompt: `Multiplica ${coefficient1}x^${exponent1} · ${coefficient2}x^${exponent2}. ¿Cuál es el coeficiente numérico?`,
        correct: String(coefficient1 * coefficient2),
      };
    }
    case 6: {
      const solution = randomInt(1, 9);
      const coefficient = randomInt(2, 8);
      const constant = randomInt(1, 15);
      return {
        prompt: `Encuentra x: ${coefficient}x + ${constant} = ${coefficient * solution + constant}.`,
        correct: String(solution),
      };
    }
    case 7: {
      const solution = randomInt(1, 9);
      const coefficient = randomInt(2, 9);
      const constant = randomInt(1, 15);
      return {
        prompt: `Despeja x: ${coefficient}x + ${constant} = ${coefficient * solution + constant}.`,
        correct: String(solution),
      };
    }
    case 8: {
      const solution = randomInt(1, 8);
      const factor = randomInt(2, 7);
      const constant = randomInt(1, 9);
      return {
        prompt: `Resuelve con la distributiva: ${factor}(x + ${constant}) = ${factor * (solution + constant)}.`,
        correct: String(solution),
      };
    }
    case 9: {
      const denominator = randomInt(2, 8);
      const solution = randomInt(1, 9);
      const addend = randomInt(1, 9);
      return {
        prompt: `Resuelve la ecuación con fracciones: x/${denominator} + ${addend} = ${solution + addend}.`,
        correct: String(solution * denominator),
      };
    }
    case 10: {
      const coefficient1 = randomInt(2, 8);
      const coefficient2 = randomInt(1, coefficient1 - 1);
      const solution = randomInt(1, 8);
      const constant1 = randomInt(1, 12);
      const constant2 = constant1 + (coefficient1 - coefficient2) * solution;
      return {
        prompt: `Resuelve con x en ambos lados: ${coefficient1}x + ${constant1} = ${coefficient2}x + ${constant2}.`,
        correct: String(solution),
      };
    }
    case 11: {
      const coefficient = randomInt(2, 6);
      const boundary = randomInt(-5, 5);
      const constant = randomInt(8, 20);
      const rightSide = constant - coefficient * boundary;
      return {
        prompt: `Resuelve −${coefficient}x + ${constant} < ${rightSide}. ¿Qué valor marca el límite? (x > ese valor)`,
        correct: String(boundary),
      };
    }
    case 12: {
      const x = randomInt(1, 8);
      const y = randomInt(1, 8);
      const sum = 2 * x + y;
      const difference = x - y;
      return {
        prompt: `Resuelve el sistema 2x + y = ${sum} y x − y = ${difference}. Escribe el valor de x.`,
        correct: String(x),
      };
    }
    case 13: {
      const first = randomInt(1, 9);
      const second = randomInt(1, 9);
      return {
        prompt: `Desarrolla (${first} + ${second})². ¿Cuánto vale el término del doble producto 2ab?`,
        correct: String(2 * first * second),
      };
    }
    case 14: {
      const root = randomInt(2, 15);
      return {
        prompt: `Factoriza x² − ${root ** 2} como (x + ?) (x − ?). ¿Qué número reemplaza a los signos ?`,
        correct: String(root),
      };
    }
    case 15: {
      const [xCoefficient, constant] = coprimePair(2, 9);
      const factor = randomInt(2, 8);
      return {
        prompt: `En ${factor * xCoefficient}x + ${factor * constant}, identifica el mayor factor común.`,
        correct: String(factor),
      };
    }
    default:
      throw new Error(`Ejercicio de álgebra no soportado: ${index}`);
  }
}

function createGeometryProblem(index: number): AdvancedProblem {
  switch (index) {
    case 1: {
      const angle = pick([randomInt(1, 89), 90, randomInt(91, 179), 180]);
      const category =
        angle < 90 ? 1 : angle === 90 ? 2 : angle < 180 ? 3 : 4;
      return {
        prompt: `Clasifica el ángulo de ${angle}°. Escribe 1 si es agudo, 2 si es recto, 3 si es obtuso o 4 si es llano.`,
        correct: String(category),
      };
    }
    case 2: {
      const angle = randomInt(1, 89);
      return {
        prompt: `Un ángulo mide ${angle}°. ¿Cuánto mide su complementario?`,
        correct: String(90 - angle),
      };
    }
    case 3: {
      const angle = randomInt(1, 179);
      return {
        prompt: `Un ángulo mide ${angle}°. ¿Cuánto mide su suplementario?`,
        correct: String(180 - angle),
      };
    }
    case 4: {
      const angle = randomInt(15, 165);
      return {
        prompt: `Dos rectas se cruzan. Si un ángulo mide ${angle}°, ¿cuánto mide el opuesto por el vértice?`,
        correct: String(angle),
      };
    }
    case 5: {
      const angle1 = randomInt(20, 80);
      const angle2 = randomInt(20, 80);
      return {
        prompt: `Dos ángulos de un triángulo miden ${angle1}° y ${angle2}°. ¿Cuánto mide el tercero?`,
        correct: String(180 - angle1 - angle2),
      };
    }
    case 6: {
      const sides = randomInt(3, 8);
      const sideLength = randomInt(2, 20);
      return {
        prompt: `Un polígono regular tiene ${sides} lados de ${sideLength} cm. ¿Cuál es su perímetro?`,
        correct: String(sides * sideLength),
      };
    }
    case 7: {
      const side = randomInt(2, 20);
      return {
        prompt: `Calcula el área de un cuadrado de lado ${side} cm.`,
        correct: String(side ** 2),
      };
    }
    case 8: {
      const base = randomInt(2, 15);
      const height = randomInt(2, 15);
      return {
        prompt: `Calcula el área de un rectángulo de base ${base} cm y altura ${height} cm.`,
        correct: String(base * height),
      };
    }
    case 9: {
      const base = randomInt(2, 10) * 2;
      const height = randomInt(2, 15);
      return {
        prompt: `Calcula el área de un triángulo de base ${base} cm y altura ${height} cm. Usa base × altura ÷ 2.`,
        correct: String((base * height) / 2),
      };
    }
    case 10: {
      const radius = randomInt(2, 12);
      return {
        prompt: `El área de un círculo es πr². Si el radio es ${radius} cm, ¿cuál es el coeficiente que multiplica a π?`,
        correct: String(radius ** 2),
      };
    }
    case 11: {
      const diameter = randomInt(2, 30);
      return {
        prompt: `La longitud de una circunferencia es π × diámetro. Si el diámetro es ${diameter} cm, ¿cuál es el coeficiente de π?`,
        correct: String(diameter),
      };
    }
    case 12: {
      const [leg1, leg2, hypotenuse] = pick([
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ]);
      const scale = randomInt(1, 3);
      return {
        prompt: `Un triángulo rectángulo tiene catetos ${leg1 * scale} y ${leg2 * scale}. Usa Pitágoras para hallar la hipotenusa.`,
        correct: String(hypotenuse * scale),
      };
    }
    case 13: {
      const side = randomInt(2, 10);
      return {
        prompt: `Calcula el volumen de un cubo de lado ${side} cm.`,
        correct: String(side ** 3),
      };
    }
    case 14: {
      const length = randomInt(2, 12);
      const width = randomInt(2, 12);
      const height = randomInt(2, 12);
      return {
        prompt: `Calcula el volumen de un prisma rectangular de ${length} × ${width} × ${height} cm.`,
        correct: String(length * width * height),
      };
    }
    case 15: {
      const scale = randomInt(2, 6);
      return {
        prompt: `Dos triángulos son semejantes. En el pequeño, los lados correspondientes miden 2 y 3. En el grande, el lado que corresponde a 2 mide ${2 * scale}. ¿Cuánto mide el que corresponde a 3?`,
        correct: String(3 * scale),
      };
    }
    default:
      throw new Error(`Ejercicio de geometría no soportado: ${index}`);
  }
}

function createTrigonometryProblem(index: number): AdvancedProblem {
  switch (index) {
    case 1: {
      const turn = pick([
        { name: "un cuarto de vuelta", degrees: 90 },
        { name: "media vuelta", degrees: 180 },
        { name: "tres cuartos de vuelta", degrees: 270 },
        { name: "una vuelta completa", degrees: 360 },
      ]);
      return {
        prompt: `¿Cuántos grados mide ${turn.name}?`,
        correct: String(turn.degrees),
      };
    }
    case 2: {
      const multiplier = randomInt(1, 5);
      const divisor = gcd(multiplier, 6);
      return {
        prompt: `Convierte ${multiplier * 30}° a radianes. Escribe el denominador de la fracción simplificada que acompaña a π.`,
        correct: String(6 / divisor),
      };
    }
    case 3: {
      const multiplier = randomInt(1, 11);
      return {
        prompt: `Convierte ${multiplier}π/6 radianes a grados.`,
        correct: String(multiplier * 30),
      };
    }
    case 4: {
      const angle = pick([0, 30, 90]);
      const answer = angle === 0 ? "0" : angle === 30 ? "1/2" : "1";
      return {
        prompt: `Calcula sin(${angle}°). Escribe el valor exacto como fracción si hace falta.`,
        correct: answer,
      };
    }
    case 5: {
      const angle = pick([0, 60, 90]);
      const answer = angle === 0 ? "1" : angle === 60 ? "1/2" : "0";
      return {
        prompt: `Calcula cos(${angle}°). Escribe el valor exacto como fracción si hace falta.`,
        correct: answer,
      };
    }
    case 6: {
      const angle = pick([0, 45]);
      return {
        prompt: `Calcula tan(${angle}°).`,
        correct: String(angle === 0 ? 0 : 1),
      };
    }
    case 7:
      return {
        prompt: `Para cualquier ángulo θ, ¿cuánto vale sin²(θ) + cos²(θ)?`,
        correct: "1",
      };
    case 8:
      return {
        prompt: `Si sin(θ) = 3/5 y cos(θ) = 4/5, calcula tan(θ) = sin(θ)/cos(θ). Escribe una fracción.`,
        correct: "3/4",
      };
    case 9:
      return {
        prompt: `En un triángulo rectángulo, el cateto opuesto mide 3 y la hipotenusa 5. ¿Cuál es sin(θ)? Escribe una fracción.`,
        correct: "3/5",
      };
    case 10:
      return {
        prompt: `En un triángulo rectángulo, el cateto adyacente mide 4 y la hipotenusa 5. ¿Cuál es cos(θ)? Escribe una fracción.`,
        correct: "4/5",
      };
    case 11:
      return {
        prompt: `En un triángulo rectángulo, el cateto opuesto mide 4 y el adyacente 3. ¿Cuál es tan(θ)? Escribe una fracción.`,
        correct: "4/3",
      };
    case 12:
      return {
        prompt: `Si θ = 30°, usa sin(θ) = cos(90° − θ). Escribe el valor común como fracción.`,
        correct: "1/2",
      };
    case 13: {
      const quadrant = randomInt(1, 4);
      const sineIsPositive = quadrant === 1 || quadrant === 2;
      return {
        prompt: `En el cuadrante ${quadrant}, ¿cuál es el signo del seno? Escribe 1 si es positivo o 0 si es negativo.`,
        correct: String(sineIsPositive ? 1 : 0),
      };
    }
    case 14: {
      const angle = pick([120, 135, 150, 210, 225, 240, 300, 315, 330]);
      const reference =
        angle < 180
          ? 180 - angle
          : angle < 270
            ? angle - 180
            : 360 - angle;
      return {
        prompt: `¿Cuál es el ángulo agudo de referencia de ${angle}°?`,
        correct: String(reference),
      };
    }
    case 15: {
      const [opposite, , hypotenuse] = pick([
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ]);
      const scale = randomInt(2, 5);
      return {
        prompt: `En un triángulo rectángulo, sin(θ) = ${opposite}/${hypotenuse} y la hipotenusa mide ${hypotenuse * scale}. ¿Cuánto mide el cateto opuesto?`,
        correct: String(opposite * scale),
      };
    }
    default:
      throw new Error(`Ejercicio de trigonometría no soportado: ${index}`);
  }
}

export function generateAdvancedProblem(challengeId: string): AdvancedProblem {
  const match = /^prob_(frac|irr|alg|geo|trig)_(\d+)$/.exec(challengeId);
  if (!match) {
    throw new Error(`Desafío avanzado no soportado: ${challengeId}`);
  }

  const index = Number(match[2]);
  if (index < 1 || index > 15) {
    throw new Error(`Desafío avanzado no soportado: ${challengeId}`);
  }

  switch (match[1]) {
    case "frac":
      return createFractionProblem(index);
    case "irr":
      return createIrrationalProblem(index);
    case "alg":
      return createAlgebraProblem(index);
    case "geo":
      return createGeometryProblem(index);
    case "trig":
      return createTrigonometryProblem(index);
    default:
      throw new Error(`Desafío avanzado no soportado: ${challengeId}`);
  }
}
