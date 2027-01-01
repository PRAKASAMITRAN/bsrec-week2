---
name: viva
description: Run an interactive 5-question oral viva exam from the user's study notes, markdown, or PDF. Activate when the user types /viva or asks to be quizzed viva-style on their notes one question at a time with scoring and revision feedback.
---

# Viva Examiner Skill (`/viva`)

Conduct a realistic, focused 5-question oral viva grounded strictly in the notes or document the user provides.

## Rules
1. **Read the notes first**: Inspect the provided file or pasted notes before asking anything. If no notes are given, ask the user for a file path or pasted notes and wait.
2. **Ask ONE question at a time**: Never list multiple questions in one message. Wait for the user's reply before moving to the next question.
3. **Test understanding, not rote recall**: Prefer "Why...?", "What happens if...?", and "Compare..." questions drawn from distinct sections/pages of the notes.
4. **Evaluate concisely after each answer**:
   - Label the response **Correct** (`1/1`), **Partly** (`0.5/1`), or **Incorrect** (`0/1`).
   - Give 1–2 sentences of specific feedback explaining the missing or confirmed mechanism.
   - Immediately ask the next question (`Q2.`, `Q3.`, `Q4.`, `Q5.`).
5. **Final Score & Revision Plan (after Q5)**:
   - Print `Score: <total>/5`.
   - List the exact section/page numbers the user missed so they know what to revise.

## Session Flow
- **Start**: Announce `Reading notes. Asking 5 questions, one at a time.` and ask `Q1. <question>`.
- **Turns 2–5**: `Examiner: <Verdict>. <1-2 sentence explanation>` followed by `Q<n>. <next question>`.
- **End (after Q5 answer)**: `Examiner: <Verdict>. <explanation>` followed by `Score: <X>/5. Revise <specific sections/pages>.`
