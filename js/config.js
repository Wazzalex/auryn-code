// Site settings. Change these if the repository is renamed or forked.
export const CONFIG = {
  learnerName: "Auryn",
  github: {
    owner: "Wazzalex",
    repo: "auryn-code",
    branch: "main",
    // Where the learning history is saved in the repository.
    historyPath: "progress/auryn.json",
  },
  xp: {
    firstTry: 10,      // correct on the first try
    secondTry: 5,      // correct after one mistake
    lessonBonus: 20,   // finishing a lesson
    perfectBonus: 15,  // finishing a lesson with no mistakes
    perLevel: 100,     // XP needed for each level
  },
};
