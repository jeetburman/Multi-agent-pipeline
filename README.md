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

The pipeline works on a sample diff. A comparison against a single-agent reviewer on a set of test diffs is still to be done.

## Limits

- It reads only the diff, not the rest of the codebase.
- Model output can be wrong, so check every finding.
- Do not send private code on the Gemini free tier.