export type FileType = "Medical" | "Pharmacy" | "Enrollment";
export type Month = "November" | "October";
export type Person = "Dana Lee" | "Sam Ortiz";
export type Column = { name: string; rule: string; key: boolean };
export type Review = {
  owner: Person | null;
  takenAt?: string;
  reason: string;
  comment: { author: Person; at: string; text: string; source: "person" };
};
export type Entry = {
  name: string;
  type: FileType;
  month: Month;
  received: string | null;
  uploader: Person | null;
  version?: number;
  duplicateOf?: number;
  records?: number;
  failed?: number[];
  review?: Review;
  errors?: { column?: string; message: string }[];
  note?: string;
};
