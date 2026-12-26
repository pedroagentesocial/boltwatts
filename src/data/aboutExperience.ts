export type AboutValueId =
  | "transparency"
  | "coordination"
  | "safety-first"
  | "quality-craft"
  | "jobsite-respect"
  | "clear-scope";

export type AboutValueItem = {
  id: AboutValueId;
};

export const aboutValues: AboutValueItem[] = [
  { id: "transparency" },
  { id: "coordination" },
  { id: "safety-first" },
  { id: "quality-craft" },
  { id: "jobsite-respect" },
  { id: "clear-scope" },
];
