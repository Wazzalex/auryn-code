// Chapter 1: Binary.
// How to write exercises: see README.md ("Adding exercises").
// Exercise types: lesson, choice, number, bits, funfact, video, game.

export default {
  id: "binary",
  number: 1,
  title: "Binary",
  subtitle: "The secret language of computers",
  emoji: "💡",
  color: "#7c5cff",
  lessons: [
    // ─────────────────────────────── Lesson 1
    {
      id: "binary-1",
      title: "On and Off",
      emoji: "🔌",
      goal: "Learn what a bit is.",
      exercises: [
        {
          type: "lesson",
          title: "Hi Auryn! I'm Bit 🤖",
          text: `Computers are full of tiny <b>switches</b>. Billions of them!<br><br>
                 A switch can only be <b>OFF</b> or <b>ON</b>. Nothing else.`,
          bits: "01", showLabels: false,
          caption: "OFF and ON",
        },
        {
          type: "choice",
          question: "A light switch can be…",
          options: ["Only ON or OFF", "Red, green or blue", "Any number from 1 to 100"],
          answer: 0,
          explain: "Yes! A switch has only two positions: ON or OFF. Computers work the same way.",
        },
        {
          type: "lesson",
          title: "0 and 1",
          text: `Computers write OFF as <b class="c0">0</b> and ON as <b class="c1">1</b>.<br><br>
                 One <b>0</b> or one <b>1</b> is called a <b>bit</b>.`,
          bits: "0", showLabels: false,
          caption: "This bulb is OFF, so this bit is 0",
        },
        {
          type: "bits",
          question: "Tap the bulb to turn it ON. Make a 1!",
          size: 1, target: 1, showLabels: false,
          explain: "ON means 1. You just made your very first bit! 🎉",
        },
        {
          type: "choice",
          question: "Which of these is a bit?",
          options: ["7", "1", "A"],
          answer: 1,
          explain: "A bit can only be 0 or 1. So 1 is a bit. 7 and A are not bits.",
        },
        {
          type: "funfact",
          text: `<b>BIT</b> is short for <b>BI</b>nary digi<b>T</b>.<br><br>
                 "<b>Bi</b>nary" means "made of <b>two</b>" — like a <b>bi</b>cycle has two wheels! 🚲`,
        },
        {
          type: "choice",
          question: "A bulb that is OFF means…",
          bits: "0", showLabels: false,
          options: ["0", "1", "2"],
          answer: 0,
          explain: "OFF = 0 and ON = 1. Easy!",
        },
        {
          type: "number",
          question: "How many bulbs are ON?",
          bits: "1011", showLabels: false,
          answer: 3,
          explain: "Three bulbs are ON (they are the 1s) and one is OFF (the 0).",
        },
        {
          type: "choice",
          question: "Why do computers use only 0 and 1?",
          options: [
            "Because their switches are only ON or OFF",
            "Because computers can't count to 2",
            "Because 0 and 1 are the prettiest numbers",
          ],
          answer: 0,
          explain: "Inside a computer, every switch is ON (1) or OFF (0). So everything is made of 0s and 1s!",
        },
        {
          type: "video",
          title: "What makes a computer a computer?",
          youtubeId: "mCq8-xTH7jA",
          channel: "Code.org",
          intro: "A short video about what computers do. Tip: you can turn on subtitles with the CC button.",
        },
      ],
    },

    // ─────────────────────────────── Lesson 2
    {
      id: "binary-2",
      title: "Counting with Bits",
      emoji: "🔢",
      goal: "Read and make numbers with 4 bulbs.",
      exercises: [
        {
          type: "lesson",
          title: "More bulbs = bigger numbers",
          text: `With more bulbs, we can count higher!<br><br>
                 Each bulb has a <b>value</b>. From the <b>right</b>: <b>1, 2, 4, 8</b>.<br>
                 Each value is <b>double</b> the one before.`,
          bits: "0000", showLabels: true,
          caption: "Look at the numbers under the bulbs",
        },
        {
          type: "choice",
          question: "What comes next?  1, 2, 4, 8, …",
          options: ["10", "16", "12"],
          answer: 1,
          explain: "Each number is double the one before: 8 + 8 = 16.",
        },
        {
          type: "lesson",
          title: "How to read binary",
          text: `Add the values of the bulbs that are <b>ON</b>.<br><br>
                 Here, the <b>4</b> and the <b>1</b> are ON.<br>
                 4 + 1 = <b>5</b>. So <code>0101</code> is <b>5</b>!`,
          bits: "0101", showLabels: true,
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "0011", showLabels: true,
          answer: 3,
          explain: "The 2 and the 1 are ON. 2 + 1 = 3.",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "0110", showLabels: true,
          answer: 6,
          explain: "The 4 and the 2 are ON. 4 + 2 = 6.",
        },
        {
          type: "bits",
          question: "Turn bulbs ON to make the number 4.",
          size: 4, target: 4, showLabels: true,
          explain: "Only the 4 bulb is ON: 0100 = 4.",
        },
        {
          type: "bits",
          question: "Now make 7.",
          size: 4, target: 7, showLabels: true,
          explain: "4 + 2 + 1 = 7. So 7 is 0111.",
        },
        {
          type: "video",
          title: "Binary & Data",
          youtubeId: "USCBCmwMCDA",
          channel: "Code.org",
          intro: "Watch how computers store numbers with bits. Tip: turn on subtitles with the CC button.",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "1000", showLabels: true,
          answer: 8,
          explain: "Only the 8 is ON. So 1000 = 8. (In binary, 1000 is not one thousand!)",
        },
        {
          type: "bits",
          question: "Make the number 10.",
          size: 4, target: 10, showLabels: true,
          explain: "8 + 2 = 10. So 10 is 1010.",
        },
        {
          type: "funfact",
          text: `You can count to <b>31</b> on <b>one hand</b> with binary! ✋<br><br>
                 Each finger is a bit: thumb = 1, pointer = 2, middle = 4, ring = 8, pinky = 16.<br>
                 Finger up = 1, finger down = 0. Try it!`,
        },
        {
          type: "number",
          question: "All bulbs are ON. What number is this?",
          bits: "1111", showLabels: true,
          answer: 15,
          explain: "8 + 4 + 2 + 1 = 15.",
        },
        {
          type: "choice",
          question: "What is the biggest number you can make with 4 bulbs?",
          options: ["8", "15", "16"],
          answer: 1,
          explain: "With all 4 bulbs ON: 8 + 4 + 2 + 1 = 15. That's the biggest!",
        },
      ],
    },

    // ─────────────────────────────── Lesson 3
    {
      id: "binary-3",
      title: "Bytes",
      emoji: "📦",
      goal: "Use 8 bulbs and learn what a byte is.",
      exercises: [
        {
          type: "lesson",
          title: "Even more bulbs!",
          text: `Let's use <b>8</b> bulbs. We keep doubling:<br><br>
                 <b>1, 2, 4, 8, 16, 32, 64, 128</b>`,
          bits: "00000000", showLabels: true,
        },
        {
          type: "choice",
          question: "What comes after 64?",
          options: ["100", "128", "96"],
          answer: 1,
          explain: "64 + 64 = 128. Always double!",
        },
        {
          type: "lesson",
          title: "A byte",
          text: `<b>8 bits</b> together are called a <b>byte</b>.<br><br>
                 A byte is like a little box with 8 switches inside. 📦`,
          bits: "10110010", showLabels: false,
          caption: "This is one byte",
        },
        {
          type: "choice",
          question: "How many bits are in a byte?",
          options: ["4", "8", "10"],
          answer: 1,
          explain: "1 byte = 8 bits.",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "00010001", showLabels: true,
          answer: 17,
          explain: "The 16 and the 1 are ON. 16 + 1 = 17.",
        },
        {
          type: "bits",
          question: "Make the number 20.",
          size: 8, target: 20, showLabels: true,
          explain: "16 + 4 = 20. So 20 is 00010100.",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "10000000", showLabels: true,
          answer: 128,
          explain: "Only the 128 bulb is ON. So it's 128.",
        },
        {
          type: "funfact",
          text: `One byte can store <b>one letter</b>.<br><br>
                 The name <b>AURYN</b> has 5 letters, so it needs 5 bytes. That's <b>40 bits</b>! 🤯`,
        },
        {
          type: "bits",
          question: "Make the number 33.",
          size: 8, target: 33, showLabels: true,
          explain: "32 + 1 = 33.",
        },
        {
          type: "number",
          question: "All 8 bulbs are ON. What number is this?",
          bits: "11111111", showLabels: true,
          answer: 255,
          explain: "128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. Wow!",
        },
        {
          type: "choice",
          question: "What is the biggest number one byte can hold?",
          options: ["128", "255", "256"],
          answer: 1,
          explain: "255, when all 8 bits are ON. A byte can hold the numbers 0 to 255.",
        },
        {
          type: "funfact",
          text: `A photo on a phone can use about <b>3,000,000 bytes</b>.<br><br>
                 That's about <b>24 million</b> bits — 24 million tiny ON/OFF switches for one picture! 📸`,
        },
        {
          type: "bits",
          question: "Big one! Make the number 100.",
          size: 8, target: 100, showLabels: true,
          explain: "64 + 32 + 4 = 100. Great job!",
        },
      ],
    },

    // ─────────────────────────────── Lesson 4
    {
      id: "binary-4",
      title: "Binary Detective",
      emoji: "🕵️",
      goal: "Read binary without the helper numbers.",
      exercises: [
        {
          type: "lesson",
          title: "Detective time! 🕵️",
          text: `Now the bulbs have <b>no numbers</b> under them.<br><br>
                 Remember the values from the <b>right</b>: <b>1, 2, 4, 8, 16, 32…</b>`,
          bits: "0101", showLabels: false,
          caption: "Can you read this one in your head?",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "0101", showLabels: false,
          answer: 5,
          explain: "From the right: 1 is ON, 4 is ON. 4 + 1 = 5.",
        },
        {
          type: "choice",
          question: "If the bulb on the far RIGHT is ON, the number is…",
          options: ["even (0, 2, 4, 6…)", "odd (1, 3, 5, 7…)"],
          answer: 1,
          explain: "The right bulb is worth 1. All the others are even (2, 4, 8…). So if the 1 is ON, the number is odd!",
        },
        {
          type: "choice",
          question: "Is 1100 even or odd?",
          bits: "1100", showLabels: false,
          options: ["even", "odd"],
          answer: 0,
          explain: "The right bulb is OFF, so it's even. (1100 = 8 + 4 = 12.)",
        },
        {
          type: "bits",
          question: "Make 13. No helper numbers!",
          size: 5, target: 13, showLabels: false,
          explain: "8 + 4 + 1 = 13. So 13 is 01101.",
        },
        {
          type: "lesson",
          title: "Magic trick ✨",
          text: `Add a <b>0</b> on the right, and the number <b>doubles</b>!<br><br>
                 <code>11</code> = 3 → <code>110</code> = 6 → <code>1100</code> = 12`,
        },
        {
          type: "choice",
          question: "101 is 5. What is 1010?",
          options: ["10", "6", "50"],
          answer: 0,
          explain: "We added a 0 on the right, so 5 doubles: 10!",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "10010", showLabels: false,
          answer: 18,
          explain: "From the right: 2 is ON and 16 is ON. 16 + 2 = 18.",
        },
        {
          type: "funfact",
          text: `In 1977, the <b>Voyager</b> space probes left Earth carrying a <b>golden record</b>. 🚀<br><br>
                 The drawings on its cover use <b>binary</b>, so that aliens could read them!`,
        },
        {
          type: "choice",
          question: "Which binary number is 9?",
          options: ["1001", "1100", "0111"],
          answer: 0,
          explain: "1001 = 8 + 1 = 9. (1100 is 12 and 0111 is 7.)",
        },
        {
          type: "bits",
          question: "Make 42. No helper numbers!",
          size: 6, target: 42, showLabels: false,
          explain: "32 + 8 + 2 = 42. So 42 is 101010.",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "11001", showLabels: false,
          answer: 25,
          explain: "16 + 8 + 1 = 25.",
        },
      ],
    },

    // ─────────────────────────────── Lesson 5
    {
      id: "binary-5",
      title: "Binary Boss",
      emoji: "🏆",
      goal: "A speed game, then the final challenge.",
      exercises: [
        {
          type: "lesson",
          title: "Final challenge!",
          text: `First, a <b>speed game</b>: make as many numbers as you can in 60 seconds. ⚡<br><br>
                 Then, answer the <b>boss questions</b>!`,
        },
        {
          type: "game",
          game: "binary-blitz",
          title: "Binary Blitz",
          seconds: 60,
          size: 5,
        },
        {
          type: "choice",
          question: "What does a computer use to store everything?",
          options: ["0s and 1s", "Letters from A to Z", "Tiny pictures"],
          answer: 0,
          explain: "Numbers, letters, pictures, music, games… everything is stored as 0s and 1s!",
        },
        {
          type: "number",
          question: "What number is this?",
          bits: "10110", showLabels: false,
          answer: 22,
          explain: "16 + 4 + 2 = 22.",
        },
        {
          type: "bits",
          question: "Make 77.",
          size: 8, target: 77, showLabels: true,
          explain: "64 + 8 + 4 + 1 = 77.",
        },
        {
          type: "choice",
          question: "How many different numbers can you make with 3 bulbs?",
          options: ["3", "6", "8"],
          answer: 2,
          explain: "From 000 (0) to 111 (7): that's 0, 1, 2, 3, 4, 5, 6, 7 → 8 numbers!",
        },
        {
          type: "number",
          question: "Last one! What number is this?",
          bits: "111", showLabels: false,
          answer: 7,
          explain: "4 + 2 + 1 = 7.",
        },
        {
          type: "lesson",
          title: "You speak binary! 🎉",
          text: `You finished Chapter 1. Amazing work, Auryn!<br><br>
                 Next, we'll discover how computers use binary to write <b>letters</b> and <b>secret codes</b>. 🔐`,
        },
      ],
    },
  ],
};
