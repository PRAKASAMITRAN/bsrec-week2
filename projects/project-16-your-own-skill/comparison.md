# Before vs After: Running `/viva` Without vs With the Skill

## Without the Skill (Generic Prompt)
> Prompt: "Quiz me on thermo-notes.md"

Typical unguided output:
- Dumps all 5–10 questions at once (plus answers right below them, spoiling the test).
- Asks surface-level recall ("State the First Law") instead of conceptual understanding.
- Gives generic praise ("Good job!") with no numeric score or specific page/section to revise.

## With `/viva` Skill (`skills/viva/SKILL.md`)
> Prompt: `/viva samples/thermo-notes.md`

1. **Interactive One-at-a-Time Flow**:
   - Agent: `Reading notes. Asking 5 questions, one at a time.`
   - Agent: `Q2. Why can no engine beat Carnot efficiency?`
   - User: `Because of friction`
   - Agent: `Examiner: Partly. Friction lowers real engines, but what about an ideal one? (0.5/1)`
2. **Final Score & Targeted Revision**:
   - `Score: 3.5/5. Revise Page 14 (Carnot efficiency & ideal reversible cycles).`

## Tested Across 3 Different Inputs
| Input File | What `/viva` Tested | What Got Better vs Unguided Prompt |
| --- | --- | --- |
| [samples/thermo-notes.md](samples/thermo-notes.md) | Carnot efficiency, isothermal `ΔU=0`, entropy | Caught incomplete "friction" answer and pointed directly to Page 14 |
| [samples/os-scheduling-notes.md](samples/os-scheduling-notes.md) | RR quantum trade-off, Coffman deadlock, thrashing | Asked "what happens when `q` is very large?" instead of "define RR" |
| [samples/dbms-normalization-notes.md](samples/dbms-normalization-notes.md) | 2NF vs 3NF vs BCNF, WAL durability | Forced concrete distinction between partial and transitive dependencies |
