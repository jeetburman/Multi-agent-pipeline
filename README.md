# Review Agent

A small multi-agent code reviewer. You give it a diff (a file listing code changes) and it reports problems with the file, line, severity and explanation.

Built with TypeScript, LangGraph.js, Zod and the Gemini API, with help from an AI assistant.

## Architecture

```mermaid
flowchart TD
    D[Diff file] --> P[Planner: picks review areas]
    P --> B[Bugs reviewer]
    P --> S[Security reviewer]
    P --> T[Tests reviewer]
    B --> J[Judge: drops weak and duplicate findings]
    S --> J
    T --> J
    J --> R[Report]
```

The planner may pick only some reviewers. The chosen ones run in parallel.

## When something fails

| Failure | What happens |
|---|---|
| Planner | All three reviewers run |
| One reviewer | The others continue and the report lists it as skipped |
| Judge | Findings are shown unfiltered |

## Run it

1. Install Node.js (LTS).
2. Run `npm install`.
3. Create a `.env` file containing `GOOGLE_API_KEY=your_key`.
4. Run `npm run dev` to review `sample.diff`, or `npm run dev -- path/to/your.diff` for another diff.

## Status

The core pipeline works. It was compared with a single-agent reviewer on 5 small diffs (4 with a planted bug, 1 clean), one run each.

| Version | Complete runs | Bugs caught | Extra findings | Average time |
|---|---|---|---|---|
| Single agent | 5 of 5 | 4 of 4 | 0 | 3.1 s |
| Multi-agent | 4 of 5 | 3 of 3 | 1 | 11.5 s |

One multi-agent run failed and is not counted. On this test set the extra agents showed no benefit and were slower. The set is too small and easy to support a wider conclusion.

Run the comparison with `npx tsx src/evaluate.ts`.

## Limits

- It reads only the diff, not the rest of the codebase.
- Model output can be wrong, so check every finding.
- Do not send private code on the Gemini free tier.