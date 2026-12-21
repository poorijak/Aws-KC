import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const { categories } = JSON.parse(await readFile(new URL("../src/data/data.json", import.meta.url), "utf8"));
assert.deepEqual(
  categories.map(({ id, title, topics }) => [id, title, topics.length]),
  [["cloud-foundations", "Cloud Foundations", 12], ["linux", "Linux", 14]],
);

const questionIds = new Set();
const topicIds = new Set();
const formats = [0, 0, 0, 0];
const nonempty = (value) => typeof value === "string" && Boolean(value.trim());
const hasThai = (value) => nonempty(value) && /[ก-๙]/.test(value);

for (const { id, title, questions } of categories.flatMap(({ topics }) => topics)) {
  assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!topicIds.has(id), id);
  topicIds.add(id);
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

assert.deepEqual(formats, [0, 97, 27, 6]);
console.log("Validated 2 categories, 26 topics, and 130 questions with English text, Thai translations, and valid answer keys.");
