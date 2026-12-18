import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import katex from "katex";

const directory = path.dirname(fileURLToPath(import.meta.url));

function loadTypeScript(file) {
  const filename = path.resolve(directory, "..", "lib", file);
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  const loaded = new Module(filename);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const { parseMathStatement } = loadTypeScript("math-statement.ts");
const { basicStatement } = loadTypeScript("basic-statement.ts");
const { generateAdvancedProblem } = loadTypeScript("advanced-challenges.ts");

function checkFormulas(statement) {
  const parts = parseMathStatement(statement);
  for (const part of parts) {
    if (part.type === "math") {
      assert.doesNotThrow(() => katex.renderToString(part.value, {
        displayMode: part.display,
        throwOnError: true,
        trust: false,
      }), `Invalid formula in: ${statement}`);
    } else {
      assert.ok(!part.value.includes("$"), `Unmatched delimiter in: ${statement}`);
    }
  }
}

test("separates text, inline formulas and display formulas without losing text", () => {
  assert.deepEqual(parseMathStatement("Sea $x^2$ y $$\\frac{1}{2}$$ final."), [
    { type: "text", value: "Sea " },
    { type: "math", value: "x^2", display: false },
    { type: "text", value: " y " },
    { type: "math", value: "\\frac{1}{2}", display: true },
    { type: "text", value: " final." },
  ]);
  assert.deepEqual(parseMathStatement("Falta $x"), [
    { type: "text", value: "Falta $x" },
  ]);
});

test("basic templates preserve operands in all operation and wording variants", () => {
  const cases = [
    [{ sumandos: [2, 4, 6] }, "prob_add_1"],
    [{ numeros: [8, 3] }, "prob_sub_1"],
    [{ numeros: [8, 3] }, "prob_mul_2"],
    [{ numeros: [8, 2] }, "prob_div_1"],
  ];
  for (const [problem, id] of cases) checkFormulas(basicStatement(problem, id, 0));
  for (let index = 0; index < 4; index++) {
    for (const id of ["prob_mul_1", "prob_div_3"]) {
      const statement = basicStatement({ numeros: [8, 2] }, id, index);
      assert.match(statement, /8/);
      checkFormulas(statement);
    }
  }
});

test("every advanced template renders valid formulas for generated values", () => {
  for (const group of ["frac", "irr", "alg", "geo", "trig"]) {
    for (let index = 1; index <= 15; index++) {
      for (let sample = 0; sample < 20; sample++) {
        const problem = generateAdvancedProblem(`prob_${group}_${index}`);
        assert.ok(problem.prompt);
        assert.ok(problem.correct);
        checkFormulas(problem.prompt);
      }
    }
  }
});

test("triangle diagrams show the stated sides without revealing missing values", () => {
  assert.deepEqual(generateAdvancedProblem("prob_trig_9").diagram, {
    opposite: "3", hypotenuse: "5", showAngle: true,
  });
  assert.deepEqual(generateAdvancedProblem("prob_trig_10").diagram, {
    adjacent: "4", hypotenuse: "5", showAngle: true,
  });
  assert.deepEqual(generateAdvancedProblem("prob_trig_11").diagram, {
    opposite: "4", adjacent: "3", showAngle: true,
  });
  const problem = generateAdvancedProblem("prob_trig_15");
  assert.equal(problem.diagram.opposite, "?");
  assert.notEqual(problem.diagram.hypotenuse, problem.correct);
});
