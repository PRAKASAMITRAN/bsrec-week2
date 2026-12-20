(() => {
  "use strict";

  const STORAGE_KEY = "bsrec_cbt_engine_state_v1";
  const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

  // Embedded offline samples so file:// opening works without network or CORS issues.
  const BUILTIN_SAMPLES = {
    pcm15: {
      title: "Sample PCM Mock Test (15 Questions)",
      subtitle: "Physics, Chemistry & Mathematics · Harmless Practice Set",
      durationMinutes: 30,
      sections: [
        { id: "physics", name: "Physics", positiveMarks: 4, negativeMarks: 1 },
        { id: "chemistry", name: "Chemistry", positiveMarks: 4, negativeMarks: 1 },
        { id: "maths", name: "Mathematics", positiveMarks: 4, negativeMarks: 1 }
      ],
      questions: [
        {
          id: "p1",
          sectionId: "physics",
          prompt: "What is the SI unit of electric charge?",
          options: ["Volt", "Coulomb", "Ohm", "Tesla"],
          correctIndex: 1,
          explanation: "Electric charge is measured in coulombs (C), equal to 1 ampere-second."
        },
        {
          id: "p2",
          sectionId: "physics",
          prompt: "According to Ohm's law at constant temperature, the current through a metallic conductor is directly proportional to:",
          options: [
            "Potential difference across its ends",
            "Square of resistance",
            "Length of the conductor",
            "Magnetic flux"
          ],
          correctIndex: 0,
          explanation: "V = I × R implies I ∝ V when resistance R is constant."
        },
        {
          id: "p3",
          sectionId: "physics",
          prompt: "What is the approximate escape velocity from the surface of the Earth?",
          options: ["7.9 km/s", "9.8 km/s", "11.2 km/s", "16.5 km/s"],
          correctIndex: 2,
          explanation: "Escape velocity v_e = sqrt(2gR) ≈ 11.2 km/s for Earth."
        },
        {
          id: "p4",
          sectionId: "physics",
          prompt: "Which optical phenomenon directly demonstrates the transverse nature of light waves?",
          options: ["Refraction", "Interference", "Diffraction", "Polarisation"],
          correctIndex: 3,
          explanation: "Only transverse waves can be polarised because their oscillations are perpendicular to propagation."
        },
        {
          id: "p5",
          sectionId: "physics",
          prompt: "A body of mass 2 kg moves with a uniform speed of 3 m/s. What is its kinetic energy?",
          options: ["6 J", "9 J", "12 J", "18 J"],
          correctIndex: 1,
          explanation: "KE = 1/2 × m × v² = 0.5 × 2 × 3² = 9 J."
        },
        {
          id: "c1",
          sectionId: "chemistry",
          prompt: "What is the pH of pure neutral water at 25 °C?",
          options: ["0", "5", "7", "14"],
          correctIndex: 2,
          explanation: "At 25 °C, [H⁺] = 10⁻⁷ M in pure water, so pH = 7."
        },
        {
          id: "c2",
          sectionId: "chemistry",
          prompt: "Which element has the highest electronegativity on the Pauling scale?",
          options: ["Fluorine", "Oxygen", "Chlorine", "Nitrogen"],
          correctIndex: 0,
          explanation: "Fluorine has a Pauling electronegativity of 3.98, the highest of all elements."
        },
        {
          id: "c3",
          sectionId: "chemistry",
          prompt: "What is the hybridisation of the carbon atom in methane (CH₄)?",
          options: ["sp", "sp³", "sp²", "dsp²"],
          correctIndex: 1,
          explanation: "Carbon forms four equivalent sigma bonds in a tetrahedral geometry using sp³ hybrid orbitals."
        },
        {
          id: "c4",
          sectionId: "chemistry",
          prompt: "Which gas is evolved when zinc granules react with dilute hydrochloric acid?",
          options: ["Oxygen", "Nitrogen", "Chlorine", "Hydrogen"],
          correctIndex: 3,
          explanation: "Zn + 2HCl → ZnCl₂ + H₂↑."
        },
        {
          id: "c5",
          sectionId: "chemistry",
          prompt: "Avogadro's constant (number of entities per mole) is approximately:",
          options: [
            "6.022 × 10²³ mol⁻¹",
            "1.602 × 10⁻¹⁹ mol⁻¹",
            "9.109 × 10⁻³¹ mol⁻¹",
            "3.000 × 10⁸ mol⁻¹"
          ],
          correctIndex: 0,
          explanation: "One mole contains 6.02214076 × 10²³ elementary entities."
        },
        {
          id: "m1",
          sectionId: "maths",
          prompt: "What is the derivative of sin(x) with respect to x?",
          options: ["cos(x)", "-cos(x)", "tan(x)", "-sin(x)"],
          correctIndex: 0,
          explanation: "d/dx [sin(x)] = cos(x)."
        },
        {
          id: "m2",
          sectionId: "maths",
          prompt: "A fair six-sided die is rolled once. What is the probability of obtaining an even number?",
          options: ["1/6", "1/3", "1/2", "2/3"],
          correctIndex: 2,
          explanation: "Even outcomes are {2, 4, 6}, giving 3/6 = 1/2."
        },
        {
          id: "m3",
          sectionId: "maths",
          prompt: "What is the sum of the first 10 positive integers (1 + 2 + ... + 10)?",
          options: ["45", "55", "60", "65"],
          correctIndex: 1,
          explanation: "n(n + 1)/2 = 10 × 11 / 2 = 55."
        },
        {
          id: "m4",
          sectionId: "maths",
          prompt: "What is the value of log₁₀(1000)?",
          options: ["1", "2", "3", "10"],
          correctIndex: 2,
          explanation: "10³ = 1000, therefore log₁₀(1000) = 3."
        },
        {
          id: "m5",
          sectionId: "maths",
          prompt: "A triangle has sides of lengths 3 cm, 4 cm, and 5 cm. What is its area?",
          options: ["12 cm²", "10 cm²", "7.5 cm²", "6 cm²"],
          correctIndex: 3,
          explanation: "3-4-5 is a right triangle, so Area = 1/2 × 3 × 4 = 6 cm²."
        }
      ]
    },
    cs10: {
      title: "CS & Quantitative Aptitude Mock (10 Questions)",
      subtitle: "Variable Section Marking · Second Question File Demo",
      durationMinutes: 15,
      sections: [
        { id: "cs", name: "Computer Science", positiveMarks: 4, negativeMarks: 1 },
        { id: "quant", name: "Quantitative Aptitude", positiveMarks: 2, negativeMarks: 0.5 }
      ],
      questions: [
        {
          id: "cs1",
          sectionId: "cs",
          prompt: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
          correctIndex: 1,
          explanation: "Each comparison halves the remaining search interval, taking at most O(log n) steps."
        },
        {
          id: "cs2",
          sectionId: "cs",
          prompt: "Which data structure operates strictly on a First-In, First-Out (FIFO) principle?",
          options: ["Stack", "Queue", "Binary Heap", "Hash Table"],
          correctIndex: 1,
          explanation: "A queue inserts at the rear and removes from the front (FIFO)."
        },
        {
          id: "cs3",
          sectionId: "cs",
          prompt: "Which HTTP status code indicates that a requested resource was not found on the server?",
          options: ["200", "301", "404", "500"],
          correctIndex: 2,
          explanation: "404 Not Found is the standard client error status for missing resources."
        },
        {
          id: "cs4",
          sectionId: "cs",
          prompt: "In relational databases, which SQL clause is used to filter grouped rows after aggregation?",
          options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
          correctIndex: 2,
          explanation: "WHERE filters individual rows before grouping; HAVING filters groups created by GROUP BY."
        },
        {
          id: "cs5",
          sectionId: "cs",
          prompt: "How many bits make one byte?",
          options: ["4", "8", "16", "32"],
          correctIndex: 1,
          explanation: "One standard byte consists of 8 bits."
        },
        {
          id: "q1",
          sectionId: "quant",
          prompt: "A train travels 180 km in 3 hours at constant speed. What is its speed?",
          options: ["45 km/h", "50 km/h", "60 km/h", "90 km/h"],
          correctIndex: 2,
          explanation: "Speed = Distance / Time = 180 / 3 = 60 km/h."
        },
        {
          id: "q2",
          sectionId: "quant",
          prompt: "What is 15% of 200?",
          options: ["20", "25", "30", "35"],
          correctIndex: 2,
          explanation: "0.15 × 200 = 30."
        },
        {
          id: "q3",
          sectionId: "quant",
          prompt: "If 5 notebooks cost ₹125, how much do 8 notebooks cost at the same rate?",
          options: ["₹175", "₹200", "₹225", "₹250"],
          correctIndex: 1,
          explanation: "Each notebook costs ₹25, so 8 notebooks cost 8 × 25 = ₹200."
        },
        {
          id: "q4",
          sectionId: "quant",
          prompt: "What is the next number in the arithmetic sequence: 7, 13, 19, 25, ...?",
          options: ["29", "30", "31", "33"],
          correctIndex: 2,
          explanation: "Each term increases by 6: 25 + 6 = 31."
        },
        {
          id: "q5",
          sectionId: "quant",
          prompt: "The average of 12, 18, and 24 is:",
          options: ["16", "18", "20", "21"],
          correctIndex: 1,
          explanation: "(12 + 18 + 24) / 3 = 54 / 3 = 18."
        }
      ]
    },
    bio5csv: [
      "section,positiveMarks,negativeMarks,prompt,optionA,optionB,optionC,optionD,correct,explanation",
      'Biology,4,1,"Which organelle is known as the powerhouse of the cell?","Ribosome","Mitochondrion","Golgi apparatus","Lysosome",B,"Mitochondria generate most of the cell\'s ATP via aerobic respiration."',
      'Biology,4,1,"Which pigment gives green leaves their colour and absorbs light for photosynthesis?","Haemoglobin","Melanin","Chlorophyll","Carotene",C,"Chlorophyll absorbs red and blue wavelengths and reflects green light."',
      'Biology,4,1,"In humans, normal oxygenated blood is carried from the lungs to the heart by the:","Pulmonary vein","Pulmonary artery","Superior vena cava","Aorta",A,"Pulmonary veins carry oxygen-rich blood from the lungs to the left atrium."',
      'Biology,4,1,"Which vitamin is primarily synthesised in human skin upon exposure to sunlight?","Vitamin A","Vitamin C","Vitamin D","Vitamin K",C,"UVB rays convert 7-dehydrocholesterol in skin to vitamin D3."',
      'Biology,4,1,"DNA nucleotides pair specifically across the double helix. Adenine (A) pairs with:","Cytosine (C)","Guanine (G)","Uracil (U)","Thymine (T)",D,"In DNA, A pairs with T via two hydrogen bonds."'
    ].join("\n")
  };

  /* -------------------- Pure Utility & Parsing Functions -------------------- */

  function roundMarks(val) {
    return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
  }

  function formatMarks(val) {
    const rounded = roundMarks(val);
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, "");
  }

  function formatDuration(totalSeconds) {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const rem = sec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
  }

  function parseCsvRows(text) {
    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;
    const src = String(text || "").replace(/^\uFEFF/, "");

    for (let i = 0; i < src.length; i += 1) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            currentField += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          currentField += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && src[i + 1] === "\n") i += 1;
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += ch;
      }
    }
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell !== "")) rows.push(currentRow);
    return rows;
  }

  function resolveCorrectIndex(rawValue, options) {
    if (typeof rawValue === "number" && Number.isInteger(rawValue)) {
      if (rawValue >= 0 && rawValue < options.length) return rawValue;
      if (rawValue >= 1 && rawValue <= options.length) return rawValue - 1;
    }
    const str = String(rawValue ?? "").trim();
    if (!str) return -1;
    if (/^\d+$/.test(str)) {
      const num = parseInt(str, 10);
      if (num >= 0 && num < options.length) return num;
      if (num >= 1 && num <= options.length) return num - 1;
    }
    const upper = str.toUpperCase();
    const letterIdx = OPTION_LETTERS.indexOf(upper);
    if (letterIdx >= 0 && letterIdx < options.length) return letterIdx;
    const textIdx = options.findIndex((opt) => opt.trim().toLowerCase() === str.toLowerCase());
    return textIdx;
  }

  function csvToRawTest(text, fileName) {
    const rows = parseCsvRows(text);
    if (rows.length < 2) {
      throw new Error("CSV file must include a header row and at least one question row.");
    }
    const headers = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
    const idxOf = (...names) => {
      for (const name of names) {
        const idx = headers.indexOf(name);
        if (idx !== -1) return idx;
      }
      return -1;
    };

    const promptIdx = idxOf("prompt", "question", "questiontext");
    const optCols = [
      idxOf("optiona", "a", "opt1"),
      idxOf("optionb", "b", "opt2"),
      idxOf("optionc", "c", "opt3"),
      idxOf("optiond", "d", "opt4"),
      idxOf("optione", "e", "opt5")
    ].filter((i) => i !== -1);
    const correctIdx = idxOf("correct", "answer", "correctindex", "correctoption");
    const secIdx = idxOf("section", "subject", "sectionname");
    const posIdx = idxOf("positivemarks", "positive", "rightmarks");
    const negIdx = idxOf("negativemarks", "negative", "wrongmarks");
    const expIdx = idxOf("explanation", "solution", "note");

    if (promptIdx === -1 || optCols.length < 2 || correctIdx === -1) {
      throw new Error("CSV must have prompt/question, at least two option columns (optionA, optionB...), and a correct column.");
    }

    const questions = rows.slice(1).map((row, i) => {
      const options = optCols.map((c) => row[c] || "").filter((v) => v !== "");
      return {
        id: `csv_${i + 1}`,
        section: secIdx !== -1 && row[secIdx] ? row[secIdx] : "General",
        positiveMarks: posIdx !== -1 && row[posIdx] !== "" ? Number(row[posIdx]) : 4,
        negativeMarks: negIdx !== -1 && row[negIdx] !== "" ? Math.abs(Number(row[negIdx])) : 1,
        prompt: row[promptIdx] || "",
        options,
        correct: row[correctIdx],
        explanation: expIdx !== -1 ? row[expIdx] || "" : ""
      };
    });

    const baseTitle = fileName ? fileName.replace(/\.[^.]+$/, "") : "Imported CSV Mock Test";
    return {
      title: baseTitle,
      subtitle: "Imported from CSV question file",
      durationMinutes: Math.max(5, questions.length * 2),
      questions
    };
  }

  function normalizeTestSpec(rawInput, fallbackTitle = "Custom Mock Test") {
    if (!rawInput || (typeof rawInput !== "object" && !Array.isArray(rawInput))) {
      throw new Error("Invalid question file format.");
    }

    const raw = Array.isArray(rawInput)
      ? { title: fallbackTitle, durationMinutes: Math.max(5, rawInput.length * 2), questions: rawInput }
      : rawInput;

    if (!Array.isArray(raw.questions) || raw.questions.length === 0) {
      throw new Error("Question file contains no questions.");
    }

    const sectionMap = new Map();
    if (Array.isArray(raw.sections)) {
      for (const sec of raw.sections) {
        if (!sec || !sec.name) continue;
        const id = String(sec.id || sec.name).trim();
        sectionMap.set(id.toLowerCase(), {
          id,
          name: String(sec.name).trim(),
          positiveMarks: Number.isFinite(Number(sec.positiveMarks)) ? Number(sec.positiveMarks) : 4,
          negativeMarks: Number.isFinite(Number(sec.negativeMarks)) ? Math.abs(Number(sec.negativeMarks)) : 1
        });
      }
    }

    const normalizedQuestions = raw.questions.map((q, idx) => {
      if (!q || typeof q !== "object") {
        throw new Error(`Question #${idx + 1} is malformed.`);
      }
      const prompt = String(q.prompt || q.question || "").trim();
      if (!prompt) {
        throw new Error(`Question #${idx + 1} is missing a prompt.`);
      }

      const options = Array.isArray(q.options)
        ? q.options.map((o) => String(o).trim()).filter(Boolean)
        : [q.optionA, q.optionB, q.optionC, q.optionD, q.optionE]
            .filter((o) => o !== undefined && o !== null && String(o).trim() !== "")
            .map((o) => String(o).trim());

      if (options.length < 2) {
        throw new Error(`Question #${idx + 1} ("${prompt.slice(0, 32)}...") needs at least 2 options.`);
      }

      const correctVal = q.correctIndex !== undefined ? q.correctIndex : (q.correct !== undefined ? q.correct : q.answer);
      const correctIndex = resolveCorrectIndex(correctVal, options);
      if (correctIndex < 0 || correctIndex >= options.length) {
        throw new Error(`Question #${idx + 1} has an invalid correct answer reference.`);
      }

      const rawSecKey = String(q.sectionId || q.section || q.subject || "General").trim();
      let section = sectionMap.get(rawSecKey.toLowerCase());
      if (!section) {
        // Also check by section display name
        for (const existing of sectionMap.values()) {
          if (existing.name.toLowerCase() === rawSecKey.toLowerCase()) {
            section = existing;
            break;
          }
        }
      }
      if (!section) {
        section = {
          id: rawSecKey,
          name: rawSecKey,
          positiveMarks: Number.isFinite(Number(q.positiveMarks)) ? Number(q.positiveMarks) : 4,
          negativeMarks: Number.isFinite(Number(q.negativeMarks)) ? Math.abs(Number(q.negativeMarks)) : 1
        };
        sectionMap.set(rawSecKey.toLowerCase(), section);
      }

      return {
        id: String(q.id || `q_${idx + 1}`),
        sectionId: section.id,
        prompt,
        options,
        correctIndex,
        explanation: q.explanation ? String(q.explanation).trim() : ""
      };
    });

    const orderedSections = [];
    const groupedQuestions = [];
    for (const sec of sectionMap.values()) {
      const secQuestions = normalizedQuestions.filter((q) => q.sectionId === sec.id);
      if (secQuestions.length > 0) {
        orderedSections.push(sec);
        groupedQuestions.push(...secQuestions);
      }
    }

    const durationMinutes = Number(raw.durationMinutes);
    return {
      title: String(raw.title || fallbackTitle).trim(),
      subtitle: String(raw.subtitle || `${groupedQuestions.length} Questions · ${orderedSections.length} Section(s)`).trim(),
      durationMinutes: Number.isFinite(durationMinutes) && durationMinutes > 0
        ? Math.round(durationMinutes)
        : Math.max(5, groupedQuestions.length * 2),
      sections: orderedSections,
      questions: groupedQuestions
    };
  }

  function parseQuestionText(text, fileName = "") {
    const trimmed = String(text || "").trim();
    if (!trimmed) throw new Error("The selected file is empty.");
    const isCsv = fileName.toLowerCase().endsWith(".csv") || (!trimmed.startsWith("{") && !trimmed.startsWith("["));
    if (isCsv) {
      const raw = csvToRawTest(trimmed, fileName);
      return normalizeTestSpec(raw, raw.title);
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      throw new Error(`Invalid JSON syntax: ${err.message}`);
    }
    const baseName = fileName ? fileName.replace(/\.[^.]+$/, "") : "Custom Mock Test";
    return normalizeTestSpec(parsed, baseName);
  }

  function getQuestionStatus(session, qId) {
    const hasAnswer = session.answers[qId] !== undefined && session.answers[qId] !== null;
    const isMarked = Boolean(session.marked[qId]);
    const isVisited = Boolean(session.visited[qId]);
    if (hasAnswer && isMarked) return "answered-marked";
    if (hasAnswer) return "answered";
    if (isMarked) return "marked";
    if (isVisited) return "not-answered";
    return "not-visited";
  }

  function computeResults(testSpec, session) {
    const secById = new Map(testSpec.sections.map((s) => [s.id, s]));
    const sectionBuckets = new Map(
      testSpec.sections.map((s) => [
        s.id,
        {
          section: s,
          totalQuestions: 0,
          correct: 0,
          wrong: 0,
          unattempted: 0,
          score: 0,
          maxMarks: 0,
          timeSpent: 0
        }
      ])
    );

    let totalScore = 0;
    let maxMarks = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    let totalQuestionTime = 0;

    const itemResults = testSpec.questions.map((q, index) => {
      const sec = secById.get(q.sectionId);
      const bucket = sectionBuckets.get(q.sectionId);
      const selectedIndex = session.answers[q.id] !== undefined ? session.answers[q.id] : null;
      const isMarked = Boolean(session.marked[q.id]);
      const timeSpent = Math.max(0, Number(session.timeSpent[q.id]) || 0);

      let outcome = "unattempted";
      let marksAwarded = 0;

      if (selectedIndex !== null && selectedIndex !== undefined) {
        if (selectedIndex === q.correctIndex) {
          outcome = "correct";
          marksAwarded = sec.positiveMarks;
          correct += 1;
          bucket.correct += 1;
        } else {
          outcome = "wrong";
          marksAwarded = -sec.negativeMarks;
          wrong += 1;
          bucket.wrong += 1;
        }
      } else {
        unattempted += 1;
        bucket.unattempted += 1;
      }

      bucket.totalQuestions += 1;
      bucket.score = roundMarks(bucket.score + marksAwarded);
      bucket.maxMarks = roundMarks(bucket.maxMarks + sec.positiveMarks);
      bucket.timeSpent += timeSpent;

      totalScore = roundMarks(totalScore + marksAwarded);
      maxMarks = roundMarks(maxMarks + sec.positiveMarks);
      totalQuestionTime += timeSpent;

      return {
        index,
        question: q,
        section: sec,
        selectedIndex,
        isMarked,
        timeSpent,
        outcome,
        marksAwarded: roundMarks(marksAwarded)
      };
    });

    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? roundMarks((correct / attempted) * 100) : 0;
    const percentage = maxMarks > 0 ? roundMarks((totalScore / maxMarks) * 100) : 0;
    const elapsedTotal = Math.max(
      totalQuestionTime,
      (session.totalDurationSeconds || 0) - (session.remainingSeconds || 0)
    );

    const sectionSummaries = Array.from(sectionBuckets.values()).map((b) => {
      const secAttempted = b.correct + b.wrong;
      return {
        ...b,
        accuracy: secAttempted > 0 ? roundMarks((b.correct / secAttempted) * 100) : 0
      };
    });

    return {
      totalScore,
      maxMarks,
      percentage,
      accuracy,
      correct,
      wrong,
      unattempted,
      attempted,
      totalQuestions: testSpec.questions.length,
      totalTimeSeconds: elapsedTotal,
      avgTimePerQuestion: testSpec.questions.length > 0
        ? Math.round(elapsedTotal / testSpec.questions.length)
        : 0,
      sectionSummaries,
      itemResults
    };
  }

  /* -------------------- Browser Application Controller -------------------- */

  if (typeof document !== "undefined") {
    const els = {
      headerTitle: document.getElementById("headerTitle"),
      headerSubtitle: document.getElementById("headerSubtitle"),
      saveIndicator: document.getElementById("saveIndicator"),
      topResetBtn: document.getElementById("topResetBtn"),

      setupScreen: document.getElementById("setupScreen"),
      dropZone: document.getElementById("dropZone"),
      fileInput: document.getElementById("fileInput"),
      loadError: document.getElementById("loadError"),
      loadSample1Btn: document.getElementById("loadSample1Btn"),
      loadSample2Btn: document.getElementById("loadSample2Btn"),
      loadSample3Btn: document.getElementById("loadSample3Btn"),
      downloadTemplateBtn: document.getElementById("downloadTemplateBtn"),

      previewCard: document.getElementById("previewCard"),
      previewTitle: document.getElementById("previewTitle"),
      previewSubtitle: document.getElementById("previewSubtitle"),
      durationOverrideInput: document.getElementById("durationOverrideInput"),
      startTestBtn: document.getElementById("startTestBtn"),
      previewQCount: document.getElementById("previewQCount"),
      previewSecCount: document.getElementById("previewSecCount"),
      previewMaxMarks: document.getElementById("previewMaxMarks"),
      previewSectionsBody: document.getElementById("previewSectionsBody"),

      examScreen: document.getElementById("examScreen"),
      sectionTabs: document.getElementById("sectionTabs"),
      timerBox: document.getElementById("timerBox"),
      timerDisplay: document.getElementById("timerDisplay"),
      openSubmitModalBtn: document.getElementById("openSubmitModalBtn"),

      qSectionLabel: document.getElementById("qSectionLabel"),
      qNumberLabel: document.getElementById("qNumberLabel"),
      qMarkingBadge: document.getElementById("qMarkingBadge"),
      qTimeBadge: document.getElementById("qTimeBadge"),
      qReviewTag: document.getElementById("qReviewTag"),
      qPromptText: document.getElementById("qPromptText"),
      optionsContainer: document.getElementById("optionsContainer"),

      clearBtn: document.getElementById("clearBtn"),
      markToggleBtn: document.getElementById("markToggleBtn"),
      markNextBtn: document.getElementById("markNextBtn"),
      prevBtn: document.getElementById("prevBtn"),
      nextBtn: document.getElementById("nextBtn"),

      paletteFilterSelect: document.getElementById("paletteFilterSelect"),
      paletteGridWrap: document.getElementById("paletteGridWrap"),
      cntAnswered: document.getElementById("cntAnswered"),
      cntNotAnswered: document.getElementById("cntNotAnswered"),
      cntMarked: document.getElementById("cntMarked"),
      cntAnsMarked: document.getElementById("cntAnsMarked"),
      cntNotVisited: document.getElementById("cntNotVisited"),

      resultScreen: document.getElementById("resultScreen"),
      submitModeBadge: document.getElementById("submitModeBadge"),
      resultTitle: document.getElementById("resultTitle"),
      resultSubmeta: document.getElementById("resultSubmeta"),
      retakeBtn: document.getElementById("retakeBtn"),
      loadAnotherBtn: document.getElementById("loadAnotherBtn"),
      exportResultBtn: document.getElementById("exportResultBtn"),
      printResultBtn: document.getElementById("printResultBtn"),

      kpiScore: document.getElementById("kpiScore"),
      kpiPercent: document.getElementById("kpiPercent"),
      kpiAccuracy: document.getElementById("kpiAccuracy"),
      kpiAttemptSummary: document.getElementById("kpiAttemptSummary"),
      kpiBreakdown: document.getElementById("kpiBreakdown"),
      kpiTime: document.getElementById("kpiTime"),
      kpiAvgTime: document.getElementById("kpiAvgTime"),
      sectionResultsBody: document.getElementById("sectionResultsBody"),
      reviewFilters: document.getElementById("reviewFilters"),
      reviewList: document.getElementById("reviewList"),

      submitModal: document.getElementById("submitModal"),
      modalSummaryGrid: document.getElementById("modalSummaryGrid"),
      cancelSubmitBtn: document.getElementById("cancelSubmitBtn"),
      confirmSubmitBtn: document.getElementById("confirmSubmitBtn")
    };

    const appState = {
      loadedSpec: null,
      activeSpec: null,
      session: null,
      timerHandle: null,
      reviewFilter: "all"
    };

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function savePersistedState() {
      if (!appState.activeSpec || !appState.session) return;
      try {
        appState.session.lastSavedAt = Date.now();
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            testSpec: appState.activeSpec,
            session: appState.session
          })
        );
        els.saveIndicator.hidden = false;
      } catch (err) {
        console.warn("Unable to save CBT state:", err);
      }
    }

    function clearPersistedState() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {
        // Ignore storage errors
      }
      els.saveIndicator.hidden = true;
    }

    function showScreen(screenName) {
      els.setupScreen.hidden = screenName !== "setup";
      els.examScreen.hidden = screenName !== "exam";
      els.resultScreen.hidden = screenName !== "result";
      els.topResetBtn.hidden = screenName === "setup";
    }

    function stopTimer() {
      if (appState.timerHandle) {
        clearInterval(appState.timerHandle);
        appState.timerHandle = null;
      }
    }

    function startTimer() {
      stopTimer();
      appState.timerHandle = setInterval(() => {
        const sess = appState.session;
        const spec = appState.activeSpec;
        if (!sess || !spec || sess.status !== "in_progress") {
          stopTimer();
          return;
        }
        const currentQ = spec.questions[sess.currentIndex];
        if (currentQ) {
          sess.timeSpent[currentQ.id] = (sess.timeSpent[currentQ.id] || 0) + 1;
        }
        sess.remainingSeconds = Math.max(0, sess.remainingSeconds - 1);
        savePersistedState();
        updateTimerUi();

        if (sess.remainingSeconds <= 0) {
          submitTest(true);
        }
      }, 1000);
    }

    function updateTimerUi() {
      const sess = appState.session;
      const spec = appState.activeSpec;
      if (!sess || !spec) return;
      const rem = sess.remainingSeconds;
      els.timerDisplay.textContent = formatDuration(rem);
      els.timerBox.classList.toggle("warning", rem > 60 && rem <= 300);
      els.timerBox.classList.toggle("critical", rem <= 60);

      const q = spec.questions[sess.currentIndex];
      if (q) {
        els.qTimeBadge.textContent = `Time: ${formatDuration(sess.timeSpent[q.id] || 0)}`;
      }
    }

    function setLoadedSpec(spec) {
      appState.loadedSpec = spec;
      els.loadError.hidden = true;
      els.previewCard.hidden = false;
      els.previewTitle.textContent = spec.title;
      els.previewSubtitle.textContent = spec.subtitle;
      els.durationOverrideInput.value = String(spec.durationMinutes);
      els.previewQCount.textContent = String(spec.questions.length);
      els.previewSecCount.textContent = String(spec.sections.length);

      let totalMax = 0;
      els.previewSectionsBody.innerHTML = spec.sections
        .map((sec) => {
          const count = spec.questions.filter((q) => q.sectionId === sec.id).length;
          const secMax = roundMarks(count * sec.positiveMarks);
          totalMax = roundMarks(totalMax + secMax);
          return `
            <tr>
              <td><strong>${escapeHtml(sec.name)}</strong></td>
              <td>${count}</td>
              <td>+${formatMarks(sec.positiveMarks)}</td>
              <td>−${formatMarks(sec.negativeMarks)}</td>
              <td>${formatMarks(secMax)}</td>
            </tr>
          `;
        })
        .join("");

      els.previewMaxMarks.textContent = formatMarks(totalMax);
    }

    function showLoadError(msg) {
      els.loadError.textContent = msg;
      els.loadError.hidden = false;
    }

    function createFreshSession(spec, durationMinutesOverride) {
      const mins = Number(durationMinutesOverride) > 0 ? Number(durationMinutesOverride) : spec.durationMinutes;
      const totalSeconds = Math.round(mins * 60);
      const firstQ = spec.questions[0];
      return {
        status: "in_progress",
        currentIndex: 0,
        remainingSeconds: totalSeconds,
        totalDurationSeconds: totalSeconds,
        answers: {},
        marked: {},
        visited: firstQ ? { [firstQ.id]: true } : {},
        timeSpent: {},
        startedAt: Date.now(),
        submittedAt: null,
        autoSubmitted: false,
        lastSavedAt: Date.now()
      };
    }

    function beginTest(spec, durationOverride) {
      appState.activeSpec = spec;
      appState.session = createFreshSession(spec, durationOverride);
      savePersistedState();
      enterExamView();
    }

    function enterExamView() {
      const spec = appState.activeSpec;
      const sess = appState.session;
      els.headerTitle.textContent = spec.title;
      els.headerSubtitle.textContent = `${spec.questions.length} Questions · ${spec.sections.length} Section(s) · Offline Auto-Saved`;
      showScreen("exam");
      renderExamScreen();
      startTimer();
    }

    function goToQuestion(index) {
      const spec = appState.activeSpec;
      const sess = appState.session;
      if (!spec || !sess) return;
      const bounded = Math.max(0, Math.min(spec.questions.length - 1, index));
      sess.currentIndex = bounded;
      const q = spec.questions[bounded];
      if (q) sess.visited[q.id] = true;
      savePersistedState();
      renderExamScreen();
    }

    function renderExamScreen() {
      const spec = appState.activeSpec;
      const sess = appState.session;
      const q = spec.questions[sess.currentIndex];
      const sec = spec.sections.find((s) => s.id === q.sectionId);
      sess.visited[q.id] = true;

      // Section tabs
      els.sectionTabs.innerHTML = spec.sections
        .map((s) => {
          const secQs = spec.questions.filter((item) => item.sectionId === s.id);
          const isActive = s.id === sec.id;
          return `
            <button type="button" class="sec-tab ${isActive ? "active" : ""}" data-sec-id="${escapeHtml(s.id)}">
              <span>${escapeHtml(s.name)}</span>
              <span class="sec-tab-count">(${secQs.length})</span>
            </button>
          `;
        })
        .join("");

      els.sectionTabs.querySelectorAll(".sec-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.dataset.secId;
          const firstIdx = spec.questions.findIndex((item) => item.sectionId === targetId);
          if (firstIdx !== -1) goToQuestion(firstIdx);
        });
      });

      // Active question header & prompt
      els.qSectionLabel.textContent = sec.name;
      els.qNumberLabel.textContent = `Question ${sess.currentIndex + 1} of ${spec.questions.length}`;
      els.qMarkingBadge.textContent = `+${formatMarks(sec.positiveMarks)} right, −${formatMarks(sec.negativeMarks)} wrong`;
      els.qReviewTag.hidden = !sess.marked[q.id];
      els.qPromptText.textContent = q.prompt;

      // Options
      const selected = sess.answers[q.id];
      els.optionsContainer.innerHTML = q.options
        .map((opt, idx) => {
          const isSelected = selected === idx;
          return `
            <button type="button" class="option-card ${isSelected ? "selected" : ""}" role="radio" aria-checked="${isSelected}" data-opt-idx="${idx}">
              <span class="opt-key">${OPTION_LETTERS[idx] || idx + 1}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `;
        })
        .join("");

      els.optionsContainer.querySelectorAll(".option-card").forEach((card) => {
        card.addEventListener("click", () => {
          const idx = Number(card.dataset.optIdx);
          sess.answers[q.id] = idx;
          savePersistedState();
          renderExamScreen();
        });
      });

      // Footer buttons state
      const isMarked = Boolean(sess.marked[q.id]);
      els.markToggleBtn.classList.toggle("active", isMarked);
      els.markToggleBtn.textContent = isMarked ? "Unmark Review" : "Mark for Review";
      els.clearBtn.disabled = selected === undefined || selected === null;
      els.prevBtn.disabled = sess.currentIndex === 0;
      els.nextBtn.textContent = sess.currentIndex === spec.questions.length - 1 ? "Save" : "Save & Next →";

      updateTimerUi();
      renderPalette(sec.id);
    }

    function renderPalette(activeSectionId) {
      const spec = appState.activeSpec;
      const sess = appState.session;
      const filterMode = els.paletteFilterSelect.value;

      const counts = {
        answered: 0,
        "not-answered": 0,
        marked: 0,
        "answered-marked": 0,
        "not-visited": 0
      };

      spec.questions.forEach((q) => {
        const st = getQuestionStatus(sess, q.id);
        counts[st] += 1;
      });

      els.cntAnswered.textContent = String(counts.answered);
      els.cntNotAnswered.textContent = String(counts["not-answered"]);
      els.cntMarked.textContent = String(counts.marked);
      els.cntAnsMarked.textContent = String(counts["answered-marked"]);
      els.cntNotVisited.textContent = String(counts["not-visited"]);

      const visibleSections = filterMode === "current"
        ? spec.sections.filter((s) => s.id === activeSectionId)
        : spec.sections;

      els.paletteGridWrap.innerHTML = visibleSections
        .map((sec) => {
          const btns = spec.questions
            .map((q, idx) => ({ q, idx }))
            .filter(({ q }) => q.sectionId === sec.id)
            .map(({ q, idx }) => {
              const st = getQuestionStatus(sess, q.id);
              const isCurrent = idx === sess.currentIndex;
              return `
                <button type="button" class="pal-btn st-${st} ${isCurrent ? "current" : ""}" data-q-idx="${idx}" title="Question ${idx + 1} (${st})">
                  ${idx + 1}
                </button>
              `;
            })
            .join("");

          return `
            <div>
              <div class="palette-sec-title">
                <span>${escapeHtml(sec.name)}</span>
                <span>+${formatMarks(sec.positiveMarks)} / −${formatMarks(sec.negativeMarks)}</span>
              </div>
              <div class="palette-grid">${btns}</div>
            </div>
          `;
        })
        .join("");

      els.paletteGridWrap.querySelectorAll(".pal-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          goToQuestion(Number(btn.dataset.qIdx));
        });
      });
    }

    function openSubmitModal() {
      const spec = appState.activeSpec;
      const sess = appState.session;
      const counts = {
        answered: 0,
        "answered-marked": 0,
        marked: 0,
        "not-answered": 0,
        "not-visited": 0
      };
      spec.questions.forEach((q) => {
        counts[getQuestionStatus(sess, q.id)] += 1;
      });

      els.modalSummaryGrid.innerHTML = `
        <div class="modal-stat"><span>Answered</span><strong>${counts.answered}</strong></div>
        <div class="modal-stat"><span>Ans &amp; Marked (Evaluated)</span><strong>${counts["answered-marked"]}</strong></div>
        <div class="modal-stat"><span>Marked Only (0 marks)</span><strong>${counts.marked}</strong></div>
        <div class="modal-stat"><span>Not Answered</span><strong>${counts["not-answered"]}</strong></div>
        <div class="modal-stat"><span>Not Visited</span><strong>${counts["not-visited"]}</strong></div>
        <div class="modal-stat"><span>Time Left</span><strong>${formatDuration(sess.remainingSeconds)}</strong></div>
      `;
      els.submitModal.hidden = false;
    }

    function submitTest(autoSubmitted = false) {
      stopTimer();
      els.submitModal.hidden = true;
      const sess = appState.session;
      if (!sess) return;
      sess.status = "submitted";
      sess.submittedAt = Date.now();
      sess.autoSubmitted = Boolean(autoSubmitted);
      savePersistedState();
      enterResultView();
    }

    function enterResultView() {
      const spec = appState.activeSpec;
      const sess = appState.session;
      const res = computeResults(spec, sess);

      els.headerTitle.textContent = `${spec.title} — Results`;
      els.headerSubtitle.textContent = `Score ${formatMarks(res.totalScore)} / ${formatMarks(res.maxMarks)} · Accuracy ${res.accuracy}%`;
      showScreen("result");

      els.submitModeBadge.textContent = sess.autoSubmitted
        ? "TIME EXPIRED · AUTO-SUBMITTED"
        : "TEST SUBMITTED";
      els.resultTitle.textContent = spec.title;
      els.resultSubmeta.textContent = `Completed ${new Date(sess.submittedAt || Date.now()).toLocaleString()} · ${res.totalQuestions} Questions`;

      els.kpiScore.textContent = `${formatMarks(res.totalScore)} / ${formatMarks(res.maxMarks)}`;
      els.kpiPercent.textContent = `${res.percentage}% of maximum marks`;
      els.kpiAccuracy.textContent = `${res.accuracy}%`;
      els.kpiAttemptSummary.textContent = `${res.attempted} of ${res.totalQuestions} attempted`;
      els.kpiBreakdown.textContent = `${res.correct}R · ${res.wrong}W · ${res.unattempted}U`;
      els.kpiTime.textContent = formatDuration(res.totalTimeSeconds);
      els.kpiAvgTime.textContent = `Avg ${formatDuration(res.avgTimePerQuestion)} / question`;

      els.sectionResultsBody.innerHTML = res.sectionSummaries
        .map((s) => `
          <tr>
            <td><strong>${escapeHtml(s.section.name)}</strong></td>
            <td>+${formatMarks(s.section.positiveMarks)} / −${formatMarks(s.section.negativeMarks)}</td>
            <td>${s.totalQuestions}</td>
            <td>${s.correct}</td>
            <td>${s.wrong}</td>
            <td>${s.unattempted}</td>
            <td><strong>${formatMarks(s.score)}</strong> / ${formatMarks(s.maxMarks)}</td>
            <td>${s.accuracy}%</td>
            <td>${formatDuration(s.timeSpent)}</td>
          </tr>
        `)
        .join("");

      renderReviewList(res);
    }

    function renderReviewList(results) {
      const filter = appState.reviewFilter;
      const filtered = results.itemResults.filter((item) => {
        if (filter === "all") return true;
        if (filter === "marked") return item.isMarked;
        return item.outcome === filter;
      });

      if (filtered.length === 0) {
        els.reviewList.innerHTML = `<p class="muted">No questions match this filter.</p>`;
        return;
      }

      els.reviewList.innerHTML = filtered
        .map((item) => {
          const marksStr = item.marksAwarded > 0
            ? `+${formatMarks(item.marksAwarded)}`
            : formatMarks(item.marksAwarded);
          const outcomeLabel = item.outcome === "correct"
            ? "Correct"
            : item.outcome === "wrong"
              ? "Wrong"
              : "Unattempted";

          const optsHtml = item.question.options
            .map((opt, idx) => {
              const classes = ["rev-opt"];
              if (idx === item.question.correctIndex) classes.push("is-correct");
              else if (idx === item.selectedIndex && item.outcome === "wrong") classes.push("is-wrong-pick");
              const tag = idx === item.question.correctIndex
                ? " ✓"
                : idx === item.selectedIndex
                  ? " (Your choice)"
                  : "";
              return `<div class="${classes.join(" ")}"><strong>${OPTION_LETTERS[idx]}.</strong> ${escapeHtml(opt)}${tag}</div>`;
            })
            .join("");

          return `
            <article class="review-item">
              <div class="review-item-top">
                <div class="review-badges">
                  <strong>Q${item.index + 1}</strong>
                  <span class="q-section-pill">${escapeHtml(item.section.name)}</span>
                  <span class="outcome-pill outcome-${item.outcome}">${outcomeLabel} (${marksStr})</span>
                  ${item.isMarked ? `<span class="review-tag">Marked</span>` : ""}
                </div>
                <span class="time-badge">Time spent: ${formatDuration(item.timeSpent)}</span>
              </div>
              <p class="review-prompt">${escapeHtml(item.question.prompt)}</p>
              <div class="review-options">${optsHtml}</div>
              ${item.question.explanation ? `<p class="review-exp"><strong>Explanation:</strong> ${escapeHtml(item.question.explanation)}</p>` : ""}
            </article>
          `;
        })
        .join("");
    }

    function handleFileUpload(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const spec = parseQuestionText(reader.result, file.name);
          setLoadedSpec(spec);
        } catch (err) {
          showLoadError(err.message || "Could not parse question file.");
        }
      };
      reader.onerror = () => showLoadError("Failed to read file from disk.");
      reader.readAsText(file);
    }

    function downloadTextFile(filename, content, mimeType) {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }

    function resetToSetup() {
      stopTimer();
      clearPersistedState();
      appState.activeSpec = null;
      appState.session = null;
      appState.reviewFilter = "all";
      els.headerTitle.textContent = "CBT Mock Test Engine";
      els.headerSubtitle.textContent = "Computer-based exam simulator · Runs any JSON or CSV question file locally";
      showScreen("setup");
      if (!appState.loadedSpec) {
        setLoadedSpec(normalizeTestSpec(BUILTIN_SAMPLES.pcm15));
      }
    }

    /* -------------------- Event Bindings -------------------- */

    els.fileInput.addEventListener("change", (e) => {
      handleFileUpload(e.target.files[0]);
      e.target.value = "";
    });

    els.dropZone.addEventListener("click", (e) => {
      if (e.target.tagName !== "LABEL") els.fileInput.click();
    });
    els.dropZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        els.fileInput.click();
      }
    });
    els.dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      els.dropZone.classList.add("drag-over");
    });
    els.dropZone.addEventListener("dragleave", () => {
      els.dropZone.classList.remove("drag-over");
    });
    els.dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      els.dropZone.classList.remove("drag-over");
      handleFileUpload(e.dataTransfer.files[0]);
    });

    els.loadSample1Btn.addEventListener("click", () => {
      setLoadedSpec(normalizeTestSpec(BUILTIN_SAMPLES.pcm15));
    });
    els.loadSample2Btn.addEventListener("click", () => {
      setLoadedSpec(normalizeTestSpec(BUILTIN_SAMPLES.cs10));
    });
    els.loadSample3Btn.addEventListener("click", () => {
      setLoadedSpec(parseQuestionText(BUILTIN_SAMPLES.bio5csv, "sample-biology-5q.csv"));
    });
    els.downloadTemplateBtn.addEventListener("click", () => {
      downloadTextFile(
        "cbt-sample-template.json",
        JSON.stringify(BUILTIN_SAMPLES.pcm15, null, 2),
        "application/json"
      );
    });

    els.startTestBtn.addEventListener("click", () => {
      if (!appState.loadedSpec) return;
      beginTest(appState.loadedSpec, els.durationOverrideInput.value);
    });

    els.clearBtn.addEventListener("click", () => {
      const q = appState.activeSpec.questions[appState.session.currentIndex];
      delete appState.session.answers[q.id];
      savePersistedState();
      renderExamScreen();
    });

    els.markToggleBtn.addEventListener("click", () => {
      const q = appState.activeSpec.questions[appState.session.currentIndex];
      appState.session.marked[q.id] = !appState.session.marked[q.id];
      savePersistedState();
      renderExamScreen();
    });

    els.markNextBtn.addEventListener("click", () => {
      const spec = appState.activeSpec;
      const sess = appState.session;
      const q = spec.questions[sess.currentIndex];
      sess.marked[q.id] = true;
      if (sess.currentIndex < spec.questions.length - 1) {
        goToQuestion(sess.currentIndex + 1);
      } else {
        savePersistedState();
        renderExamScreen();
      }
    });

    els.prevBtn.addEventListener("click", () => {
      goToQuestion(appState.session.currentIndex - 1);
    });

    els.nextBtn.addEventListener("click", () => {
      const spec = appState.activeSpec;
      const sess = appState.session;
      if (sess.currentIndex < spec.questions.length - 1) {
        goToQuestion(sess.currentIndex + 1);
      } else {
        savePersistedState();
        renderExamScreen();
      }
    });

    els.paletteFilterSelect.addEventListener("change", () => {
      const q = appState.activeSpec.questions[appState.session.currentIndex];
      renderPalette(q.sectionId);
    });

    els.openSubmitModalBtn.addEventListener("click", openSubmitModal);
    els.cancelSubmitBtn.addEventListener("click", () => {
      els.submitModal.hidden = true;
    });
    els.confirmSubmitBtn.addEventListener("click", () => submitTest(false));

    els.topResetBtn.addEventListener("click", () => {
      if (appState.session?.status === "in_progress") {
        const ok = window.confirm("Exit the active test and clear saved progress?");
        if (!ok) return;
      }
      resetToSetup();
    });

    els.retakeBtn.addEventListener("click", () => {
      if (!appState.activeSpec) return;
      appState.reviewFilter = "all";
      els.reviewFilters.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === "all");
      });
      beginTest(appState.activeSpec, appState.activeSpec.durationMinutes);
    });

    els.loadAnotherBtn.addEventListener("click", resetToSetup);

    els.exportResultBtn.addEventListener("click", () => {
      if (!appState.activeSpec || !appState.session) return;
      const results = computeResults(appState.activeSpec, appState.session);
      const report = {
        testTitle: appState.activeSpec.title,
        submittedAt: new Date(appState.session.submittedAt || Date.now()).toISOString(),
        autoSubmitted: appState.session.autoSubmitted,
        summary: {
          totalScore: results.totalScore,
          maxMarks: results.maxMarks,
          percentage: results.percentage,
          accuracy: results.accuracy,
          correct: results.correct,
          wrong: results.wrong,
          unattempted: results.unattempted,
          totalTimeSeconds: results.totalTimeSeconds
        },
        sections: results.sectionSummaries.map((s) => ({
          name: s.section.name,
          positiveMarks: s.section.positiveMarks,
          negativeMarks: s.section.negativeMarks,
          correct: s.correct,
          wrong: s.wrong,
          unattempted: s.unattempted,
          score: s.score,
          maxMarks: s.maxMarks,
          accuracy: s.accuracy,
          timeSpentSeconds: s.timeSpent
        })),
        questions: results.itemResults.map((item) => ({
          number: item.index + 1,
          id: item.question.id,
          section: item.section.name,
          selectedIndex: item.selectedIndex,
          correctIndex: item.question.correctIndex,
          outcome: item.outcome,
          marksAwarded: item.marksAwarded,
          timeSpentSeconds: item.timeSpent,
          markedForReview: item.isMarked
        }))
      };
      downloadTextFile("cbt-result-report.json", JSON.stringify(report, null, 2), "application/json");
    });

    els.printResultBtn.addEventListener("click", () => window.print());

    els.reviewFilters.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.reviewFilter = btn.dataset.filter;
        els.reviewFilters.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        const results = computeResults(appState.activeSpec, appState.session);
        renderReviewList(results);
      });
    });

    // Keyboard shortcuts during active exam
    document.addEventListener("keydown", (e) => {
      if (els.examScreen.hidden || !els.submitModal.hidden) return;
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

      const spec = appState.activeSpec;
      const sess = appState.session;
      const q = spec.questions[sess.currentIndex];
      const key = e.key.toUpperCase();

      const letterIdx = OPTION_LETTERS.indexOf(key);
      if (letterIdx >= 0 && letterIdx < q.options.length) {
        sess.answers[q.id] = letterIdx;
        savePersistedState();
        renderExamScreen();
      } else if (e.key === "ArrowRight") {
        if (sess.currentIndex < spec.questions.length - 1) goToQuestion(sess.currentIndex + 1);
      } else if (e.key === "ArrowLeft") {
        if (sess.currentIndex > 0) goToQuestion(sess.currentIndex - 1);
      } else if (key === "M") {
        sess.marked[q.id] = !sess.marked[q.id];
        savePersistedState();
        renderExamScreen();
      }
    });

    window.addEventListener("beforeunload", savePersistedState);
    window.addEventListener("pagehide", savePersistedState);

    // Boot: restore interrupted session or default to setup screen with Sample 1 ready
    function bootstrap() {
      try {
        const rawSaved = localStorage.getItem(STORAGE_KEY);
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved);
          if (parsed?.testSpec?.questions?.length && parsed?.session) {
            appState.activeSpec = parsed.testSpec;
            appState.loadedSpec = parsed.testSpec;
            appState.session = parsed.session;
            els.saveIndicator.hidden = false;
            if (parsed.session.status === "submitted") {
              enterResultView();
              return;
            }
            if (parsed.session.status === "in_progress") {
              if (parsed.session.remainingSeconds <= 0) {
                submitTest(true);
              } else {
                enterExamView();
              }
              return;
            }
          }
        }
      } catch (err) {
        console.warn("Failed to restore saved session:", err);
      }
      resetToSetup();
    }

    bootstrap();
  }

  /* -------------------- Node Export for Automated Verification -------------------- */

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      BUILTIN_SAMPLES,
      parseQuestionText,
      normalizeTestSpec,
      computeResults,
      getQuestionStatus,
      formatDuration,
      formatMarks
    };
  }
})();
