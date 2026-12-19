// Chapter 2: Secret Codes — how computers write letters.
// How to write exercises: see README.md ("Adding exercises").
// Extra fields used here: `table` ("az", "ascii", "caesar" + `shift`) and `code` (lines of code).

export default {
  id: "letters",
  number: 2,
  title: "Secret Codes",
  subtitle: "How computers write letters",
  emoji: "🔐",
  color: "#22c3a6",
  lessons: [
    // ─────────────────────────────── Lesson 1
    {
      id: "letters-1",
      title: "Letters are Numbers",
      emoji: "🔤",
      goal: "Turn letters into numbers, and numbers into letters.",
      exercises: [
        {
          type: "lesson",
          title: "Bit has a problem 🤔",
          text: `Computers only know <b>numbers</b> (made of 0s and 1s).<br><br>
                 But you can read words on a screen. So how do computers write <b>letters</b>?<br>
                 The trick: give every letter a <b>number</b>!`,
          table: "az",
          caption: "Our first code: A = 1, B = 2, C = 3…",
        },
        {
          type: "choice",
          question: "A = 1 and B = 2. What is C?",
          options: ["3", "4", "1"],
          answer: 0,
          explain: "A, B, C… 1, 2, 3! C is the third letter, so C = 3.",
        },
        {
          type: "number",
          question: "What number is the letter E?",
          table: "az",
          answer: 5,
          explain: "A B C D E: E is the 5th letter, so E = 5.",
        },
        {
          type: "text",
          question: "Decode this word: <code>8 9</code>",
          table: "az",
          answer: "HI",
          explain: "8 = H and 9 = I. It says HI! 👋",
        },
        {
          type: "funfact",
          text: `A code is like a <b>promise</b>: everyone agrees that 1 means A.<br><br>
                 If your friend knows the code too, you can send each other <b>secret messages</b>! 🤫`,
        },
        {
          type: "text",
          question: "Decode this word: <code>3 1 20</code>",
          table: "az",
          answer: "CAT",
          explain: "3 = C, 1 = A, 20 = T. It's a CAT! 🐱",
        },
        {
          type: "choice",
          question: "How do you write the word BAD in our code?",
          table: "az",
          options: ["2 1 4", "2 4 1", "1 2 4"],
          answer: 0,
          explain: "B = 2, A = 1, D = 4. So BAD is 2 1 4. The order matters!",
        },
        {
          type: "number",
          question: "Z is the last letter. What number is it?",
          answer: 26,
          hint: "How many letters are there in the alphabet?",
          explain: "There are 26 letters, so Z = 26.",
        },
        {
          type: "text",
          question: "Who am I? Decode: <code>2 9 20</code>",
          table: "az",
          answer: "BIT",
          explain: "2 = B, 9 = I, 20 = T. That's my name: BIT! 🤖",
        },
        {
          type: "number",
          question: "No table this time! What number is D?",
          answer: 4,
          hint: "Count on your fingers: A, B, C, D…",
          explain: "A = 1, B = 2, C = 3, D = 4.",
        },
      ],
    },

    // ─────────────────────────────── Lesson 2
    {
      id: "letters-2",
      title: "The Computer's Alphabet",
      emoji: "💻",
      goal: "Meet ASCII, the real code computers use for letters.",
      exercises: [
        {
          type: "lesson",
          title: "The real code: ASCII",
          text: `Real computers use a code called <b>ASCII</b> (say "<b>ask-ee</b>").<br><br>
                 In ASCII, <b>A is 65</b>! Then B = 66, C = 67… and Z = 90.`,
          table: "ascii",
        },
        {
          type: "choice",
          question: "In ASCII, A = 65. What is B?",
          options: ["2", "66", "65"],
          answer: 1,
          explain: "Each letter is one more than the one before: A = 65, so B = 66.",
        },
        {
          type: "number",
          question: "What is D in ASCII?",
          table: "ascii",
          answer: 68,
          explain: "A = 65, B = 66, C = 67, D = 68.",
        },
        {
          type: "text",
          question: "Decode this ASCII word: <code>72 73</code>",
          table: "ascii",
          answer: "HI",
          explain: "72 = H and 73 = I. HI again, the computer way!",
        },
        {
          type: "lesson",
          title: "Big and small letters",
          text: `Small letters have <b>other</b> numbers!<br><br>
                 <code>A</code> = 65 but <code>a</code> = 97.<br>
                 For a computer, <b>A</b> and <b>a</b> are two different letters.`,
        },
        {
          type: "choice",
          question: "For a computer, are A and a the same?",
          options: ["Yes, they are the same letter", "No: A is 65 and a is 97"],
          answer: 1,
          shuffle: false,
          explain: "They have different numbers, so for a computer they are different!",
        },
        {
          type: "funfact",
          text: `Every key on a keyboard has a number. Even the <b>space</b> bar: it's <b>32</b>! ⌨️<br><br>
                 And emojis have numbers too. 😀 is number <b>128,512</b>!`,
        },
        {
          type: "text",
          question: "Decode this ASCII word: <code>67 79 68 69</code>",
          table: "ascii",
          answer: "CODE",
          explain: "67 = C, 79 = O, 68 = D, 69 = E. CODE! 💻",
        },
        {
          type: "number",
          question: "What is Z in ASCII?",
          table: "ascii",
          answer: 90,
          explain: "Z is the last letter: Z = 90.",
        },
        {
          type: "choice",
          question: "What does ASCII give to every letter?",
          options: ["A number", "A color", "A sound"],
          answer: 0,
          explain: "ASCII gives every letter a number. Then the computer stores the number in binary!",
        },
      ],
    },

    // ─────────────────────────────── Lesson 3
    {
      id: "letters-3",
      title: "Letters in Binary",
      emoji: "💡",
      goal: "Read and write letters with 8 bulbs.",
      exercises: [
        {
          type: "lesson",
          title: "A in binary",
          text: `The computer stores <b>65</b> in a byte (8 bulbs).<br><br>
                 64 + 1 = 65, so the letter <b>A</b> is <code>01000001</code>.`,
          bits: "01000001", showLabels: true,
          caption: "This byte is the letter A",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "01000010", showLabels: true,
          answer: 66,
          explain: "64 + 2 = 66.",
        },
        {
          type: "choice",
          question: "01000010 is 66. What letter is it?",
          bits: "01000010", showLabels: true,
          options: ["A", "B", "C"],
          answer: 1,
          explain: "A = 65, so 66 is B!",
        },
        {
          type: "lesson",
          title: "Spy trick 🕵️",
          text: `All big letters start with <code>010</code>.<br><br>
                 Then the <b>last 5 bulbs</b> tell the letter's place in the alphabet!<br>
                 <code>010 00011</code> → 3 → the 3rd letter: <b>C</b>.`,
          bits: "01000011", showLabels: true,
        },
        {
          type: "bits",
          question: "Make the letter C (67).",
          size: 8, target: 67, showLabels: true,
          explain: "64 + 2 + 1 = 67. So C is 01000011.",
        },
        {
          type: "text",
          question: "What letter is this?",
          bits: "01000101", showLabels: true,
          answer: "E",
          hint: "Read the last 5 bulbs: 4 + 1 = ? Then find that letter.",
          explain: "The last 5 bulbs make 4 + 1 = 5. The 5th letter is E.",
        },
        {
          type: "text",
          question: "What letter is this? No helper numbers!",
          bits: "01001000", showLabels: false,
          answer: "H",
          hint: "The last 5 bulbs are 01000. From the right: 1, 2, 4, 8, 16…",
          explain: "The last 5 bulbs are 01000 = 8. The 8th letter is H.",
        },
        {
          type: "funfact",
          text: `Your name in binary! Each letter is one byte:<br><br>
                 <code>A 01000001</code><br><code>U 01010101</code><br><code>R 01010010</code><br>
                 <code>Y 01011001</code><br><code>N 01001110</code><br><br>
                 That's 40 bits for AURYN! 🤩`,
        },
        {
          type: "bits",
          question: "Make the letter A (65).",
          size: 8, target: 65, showLabels: true,
          explain: "64 + 1 = 65. A is 01000001.",
        },
        {
          type: "text",
          question: "Decode this word. One line = one letter.",
          code: ["01001000", "01001001"],
          answer: "HI",
          hint: "Look at the last 5 bits of each line: 01000 and 01001.",
          explain: "01000 = 8 = H and 01001 = 9 = I. HI in binary! 👋",
        },
        {
          type: "choice",
          question: "How many bits does the word CAT need?",
          options: ["3", "8", "24"],
          answer: 2,
          explain: "3 letters × 8 bits = 24 bits.",
        },
      ],
    },

    // ─────────────────────────────── Lesson 4
    {
      id: "letters-4",
      title: "Caesar's Secret",
      emoji: "🏛️",
      goal: "Hide messages by shifting letters.",
      exercises: [
        {
          type: "lesson",
          title: "A very old secret code",
          text: `2,000 years ago, the Roman leader <b>Julius Caesar</b> sent secret messages.<br><br>
                 His trick: <b>shift</b> every letter. With a shift of 1, A becomes B, B becomes C…`,
          table: "caesar", shift: 1,
        },
        {
          type: "choice",
          question: "With a shift of 1, what does A become?",
          table: "caesar", shift: 1,
          options: ["B", "Z", "C"],
          answer: 0,
          explain: "A moves one step forward: A → B.",
        },
        {
          type: "text",
          question: "Hide the word <code>CAT</code> with a shift of 1.",
          table: "caesar", shift: 1,
          answer: "DBU",
          explain: "C → D, A → B, T → U. CAT becomes DBU. Nobody can guess it! 🤫",
        },
        {
          type: "lesson",
          title: "Reading a secret message",
          text: `To read a secret message, go <b>backwards</b>!<br><br>
                 Shift 1: <code>B</code> → A, <code>J</code> → I…<br>
                 Find the letter in the <b>bottom</b> row, then read the letter <b>above</b> it.`,
          table: "caesar", shift: 1,
        },
        {
          type: "text",
          question: "Decode this message (shift 1): <code>IJ</code>",
          table: "caesar", shift: 1,
          answer: "HI",
          hint: "Find I and J in the bottom row. Which letters are above them?",
          explain: "I ← H and J ← I. It says HI!",
        },
        {
          type: "funfact",
          text: `Caesar liked a shift of <b>3</b>. 🏛️<br><br>
                 At the end, the alphabet goes round like a wheel: with shift 3, <b>X → A</b>, <b>Y → B</b>, <b>Z → C</b>.`,
        },
        {
          type: "choice",
          question: "Shift 1: what does Z become?",
          table: "caesar", shift: 1,
          options: ["A", "Y", "Nothing"],
          answer: 0,
          explain: "After Z, we go back to the start like a wheel: Z → A.",
        },
        {
          type: "text",
          question: "Harder! Decode (shift 3): <code>FDW</code>",
          table: "caesar", shift: 3,
          answer: "CAT",
          hint: "Find F, D and W in the bottom row. Read the letters above them.",
          explain: "F ← C, D ← A, W ← T. It's a CAT again! 🐱",
        },
        {
          type: "video",
          title: "Encryption: secret codes on the Internet",
          youtubeId: "ZghMPWGXexs",
          channel: "Code.org",
          intro: "The first 2 minutes show Caesar's code. The rest is for big kids: you can stop when you want! Tip: turn on subtitles with the CC button.",
        },
        {
          type: "text",
          question: "Decode (shift 1): <code>IFMMP</code>",
          table: "caesar", shift: 1,
          answer: "HELLO",
          explain: "I ← H, F ← E, M ← L, M ← L, P ← O. HELLO! 👋",
        },
        {
          type: "choice",
          question: "Why do we use secret codes on the Internet?",
          options: [
            "So only the right person can read the message",
            "To make messages shorter",
            "To make the computer faster",
          ],
          answer: 0,
          explain: "Secret codes keep messages safe, like passwords and bank cards. 🔒",
        },
      ],
    },

    // ─────────────────────────────── Lesson 5
    {
      id: "letters-5",
      title: "Code Breaker",
      emoji: "🏆",
      goal: "A speed game, then crack Bit's secret message.",
      exercises: [
        {
          type: "lesson",
          title: "Final mission! 🕶️",
          text: `First, a <b>speed game</b>: read the letters hidden in the bulbs. ⚡<br><br>
                 Then, crack <b>Bit's secret message</b>!`,
        },
        {
          type: "game",
          game: "code-breaker",
          title: "Code Breaker",
          seconds: 60,
          doneText: "Every letter you found was a secret code cracked!",
        },
        {
          type: "number",
          question: "What is C in ASCII?",
          answer: 67,
          hint: "A = 65. Count up: B, C…",
          explain: "A = 65, B = 66, C = 67.",
        },
        {
          type: "text",
          question: "What letter is this?",
          bits: "01000111", showLabels: false,
          answer: "G",
          hint: "The last 5 bulbs are 00111 = 4 + 2 + 1.",
          explain: "The last 5 bulbs make 7. The 7th letter is G.",
        },
        {
          type: "choice",
          question: "A computer stores the letter A as…",
          options: ["01000001", "A", "00000001"],
          answer: 0,
          explain: "A = 65 in ASCII, and 65 in binary is 01000001.",
        },
        {
          type: "text",
          question: "Decode (shift 1): <code>DPEF</code>",
          table: "caesar", shift: 1,
          answer: "CODE",
          explain: "D ← C, P ← O, E ← D, F ← E. CODE!",
        },
        {
          type: "text",
          question: "🔐 Bit's secret message (shift 1):<br><code>BVSZO SPDLT</code>",
          table: "caesar", shift: 1,
          answer: "AURYN ROCKS",
          hint: "Go letter by letter. The first word is a name you know very well!",
          explain: "AURYN ROCKS! 🎸 You cracked the code!",
        },
        {
          type: "lesson",
          title: "You are a Code Breaker! 🎉",
          text: `You finished Chapter 2. Brilliant work, Auryn!<br><br>
                 Next, we'll discover how computers use numbers to draw <b>pictures</b> and <b>colors</b>. 🎨`,
        },
      ],
    },
  ],
};
