// Six-level classification, following
// https://www.queerbadmintonamsterdam.nl/badminton-playing-levels-classification-guide/
export const levelOptions = [
  { value: "C_MINUS", code: "C-", label: "C- · Foundation Level" },
  { value: "C_PLUS", code: "C+", label: "C+ · Solid Recreational" },
  { value: "C_PLUS_PLUS", code: "C++", label: "C++ · Advanced Recreational" },
  { value: "B_MINUS", code: "B-", label: "B- · Competitive Amateur" },
  { value: "B_PLUS", code: "B+", label: "B+ · High-Performance Advanced" },
  { value: "A", code: "A", label: "A · Elite / Expert" },
] as const;

export type Level = (typeof levelOptions)[number]["value"];

export const levelLabel = (v?: string | null) =>
  levelOptions.find((o) => o.value === v)?.label ?? v ?? "";
