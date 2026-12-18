import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const { categories } = JSON.parse(await readFile(new URL("../src/data/cloud-foundations.json", import.meta.url), "utf8"));
assert.equal(categories.length, 12);

const questionIds = new Set();
const categoryIds = new Set();
const formats = [0, 0, 0, 0];
const nonempty = (value) => typeof value === "string" && Boolean(value.trim());
const hasThai = (value) => nonempty(value) && /[ก-๙]/.test(value);

for (const { id, title, questions } of categories) {
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!categoryIds.has(id), id);
  categoryIds.add(id);
  assert(nonempty(title), id);
  assert.equal(questions.length, 5, id);

  for (const question of questions) {
    assert(question.id.startsWith(id + "-") && !questionIds.has(question.id), question.id);
    questionIds.add(question.id);
    assert(nonempty(question.prompt) && hasThai(question.translation) && hasThai(question.explanation), question.id);

    const letters = question.choices.map((choice) => choice.id);
    const expected = question.prompt.includes("Select THREE") ? 3 : question.prompt.includes("Select TWO") ? 2 : 1;
    assert.equal(question.correctChoiceIds.length, expected, question.id);
    assert.equal(letters.join(""), "abcdef".slice(0, expected + 3), question.id);
    assert.equal(new Set(question.correctChoiceIds).size, expected, question.id);
    assert(question.correctChoiceIds.every((letter) => letters.includes(letter)), question.id);
    assert(question.choices.every((choice) => nonempty(choice.text) && hasThai(choice.translation)), question.id);
    formats[expected]++;
  }
}

assert.deepEqual(formats, [0, 40, 16, 4]);
console.log("Validated 12 categories and 60 questions with English text, Thai translations, and valid answer keys.");
