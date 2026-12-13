// The list of chapters, in order.
// To add a chapter: create content/chapter-0X-name.js (copy chapter 1),
// import it below, and replace its "coming soon" entry.
import binary from "./chapter-01-binary.js";

export const CHAPTERS = [
  binary,
  { id: "letters", number: 2, title: "Secret Codes", subtitle: "How computers write letters", emoji: "🔐", color: "#22c3a6", comingSoon: true },
  { id: "pixels", number: 3, title: "Pixels & Colors", subtitle: "How computers draw pictures", emoji: "🎨", color: "#ff7a59", comingSoon: true },
  { id: "algorithms", number: 4, title: "Algorithms", subtitle: "Giving instructions step by step", emoji: "🧭", color: "#3fa9ff", comingSoon: true },
  { id: "loops", number: 5, title: "Loops", subtitle: "Repeat, repeat, repeat", emoji: "🔁", color: "#ffc53d", comingSoon: true },
  { id: "conditions", number: 6, title: "If / Else", subtitle: "Teaching computers to decide", emoji: "🔀", color: "#ff5c8a", comingSoon: true },
  { id: "variables", number: 7, title: "Variables", subtitle: "Boxes that remember things", emoji: "🗃️", color: "#9be15d", comingSoon: true },
  { id: "python", number: 8, title: "Real Code", subtitle: "Your first Python programs", emoji: "🐍", color: "#4f8cff", comingSoon: true },
];

export function findLesson(lessonId) {
  for (const chapter of CHAPTERS) {
    if (!chapter.lessons) continue;
    const index = chapter.lessons.findIndex((l) => l.id === lessonId);
    if (index !== -1) return { chapter, lesson: chapter.lessons[index], index };
  }
  return null;
}

export function allLessons() {
  return CHAPTERS.flatMap((c) => (c.lessons || []).map((l) => ({ chapter: c, lesson: l })));
}
