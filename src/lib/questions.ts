import source from "@/data/data.json";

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

export type Topic = {
  id: string;
  title: string;
  questions: Question[];
};

export type Category = {
  id: string;
  title: string;
  topics: Topic[];
};

export const categories: Category[] = source.categories;

export function findTopic(id: string) {
  for (const category of categories) {
    const topic = category.topics.find((item) => item.id === id);
    if (topic) return { category, topic };
  }
}

export function categoryHref(categoryId: string) {
  return "/?category=" + encodeURIComponent(categoryId);
}

export function questionHref(topicId: string, questionId?: string) {
  const path = "/question/category/" + topicId;
  return questionId ? path + "?question=" + encodeURIComponent(questionId) : path;
}
