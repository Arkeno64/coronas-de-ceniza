---
name: balance-check
description: Checks Valdmora's balance against measured games - outliers, dominant strategies, stalled progressions and economy loops in units, buildings, research, decrees and factions. Use for "check the balance", "is this faction too strong", "nobody runs out of gold", or before and after changing costs, income or AI. Not for frame rate (performance-optimization) or testing screens (web-game-playtest).
argument-hint: "[combat|economy|progression|factions]"
---

# Balance check

Adapted for Valdmora from `balance-check` in Claude Code Game Studios (MIT). Changes are
listed in `.claude/licenses/claude-code-game-studios/ORIGEN.md`.

## Check the inputs first

List what the check needs (values in the code, simulated games, targets) and mark each
`FOUND` or `ABSENT`. A section whose input is absent is **`NOT ASSESSED — NO DATA`**:
don't estimate it or infer it from something nearby. If everything is absent, that is the
whole verdict. It is a correct answer. A clean result from a check that had nothing to
read is a false pass.

## 1. Pick the domain

Combat, economy, progression or factions. If the request doesn't say, take the one the
latest change touches and say so.

## 2. Read the values

The rules are in `index.html`, between `LOGIC-START` and `LOGIC-END`. Search by name,
line numbers move:

| Domain | Where to look |
|---|---|
| Combat | `U` (units), `UNIT_COST_X`, `UNIT_TIME_X`, `DEF_SOFT`, walls in `BLD` |
| Economy | `RES`, `incomeAll`, `resCap`, `BLD`, `BLD_COST_X`, `DECREE` |
| Progression | `TECH`, `LVL_TECH`, building levels, `EVENTS`, `UNR` |
| Factions and AI | `CAP_B`, `PERS_DEF`, `DIFS`, `difAI`, `AI_WAR`, `UMB_*` |

Read multipliers together with the table they apply to: the cost in `BLD` is not the
cost the player pays.

## 3. Find the targets

Use, in this order, what Emiliano decided, then the baseline of the last accepted
version. Both are in the project memory notes on balance, when available. A value with
no target is neither right nor an outlier: list it as `no target, not judged`.

## 4. Measure

Reading the code finds candidates. Simulated games confirm them. The AI-vs-AI simulator
is in the project's shared folder (`coronas/sim`), outside this repository, and the
balance notes say how to run it. If it isn't available, say that results are from reading
only.

- Compare the same seeds before and after the change.
- Games are chaotic: judge at least 6, never one.
- AI games don't show how a person plays. Use the simulated player or say it's missing.

## 5. Look for these problems

**Combat**
- Value per cost and upkeep of each unit at each stage. Is any strictly better than another?
- Time to take a city by wall level. Can a defence become unbeatable?
- Counters: does each unit have a situation where it's the right choice?

**Economy**
- Every source and every sink of each resource, with its rate. Do sinks grow with income?
- Projected stock at days 30, 100 and 300. What piles up, and what is always short?
- Loops that create resources from nothing, through trade, market or decrees.
- Buildings or purchases that are never worth it.

**Progression**
- Dead zones: long stretches without a meaningful decision or unlock.
- Spikes: a sudden jump in power after one technology or building.
- Snowball: distance between the leader and the median over time.

**Factions and AI**
- Points of each faction against the average, with the spread between games.
- Capitals taken, eliminations, wars and how long they last.
- Does each difficulty really change the result?
- Paid factions must not have a combat advantage: that rule is Emiliano's.

## 6. Report

Give the verdict, the first that matches:

- **CRITICAL**: one choice dominates all others, a progression stalls, or a loop has no sink.
- **CONCERNS**: outliers or curves that tuning can fix.
- **NOT ASSESSED**: data or targets were missing. Name which.
- **HEALTHY**: every value was judged against a target and none of the above appeared.

Then list the sources read, the games simulated, each outlier (expected, actual, why it
matters), the dominant strategies found, and the suggested changes by priority with their
expected effect. Separate what was measured from what was only read in the code.

Don't change values unless the request includes it. After a change, repeat the same
measurement on the same seeds.
