import source from "@/data/cloud-foundations.json";

export type Choice = {
  id: string;
  text: string;
  translation: string;
};

export type Question = {
  id: string;
  prompt: string;
  translation: string;
  choices: Choice[];
  correctChoiceIds: string[];
  explanation: string;
};

export type Category = {
  id: string;
  title: string;
  questions: Question[];
};

export const categories: Category[] = source.categories;

export function questionHref(categoryId: string, questionId?: string) {
  const path = "/question/category/" + categoryId;
  return questionId ? path + "?question=" + encodeURIComponent(questionId) : path;
}
