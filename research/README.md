# Shorts topic research (2026-12-11)

## Files
- `shorts_topics_ranked.csv`: 73 objects ranked, with scores and a hook for each
- `raw_suggestions.json`: 1,104 YouTube autocomplete queries → ~8,000 real suggestions (US English)
- `subjects.json`: the subjects pulled out of those suggestions, with a demand score
- `trends.json`: Google Trends YouTube-search interest over 12 months ("toilet work" = 100)
- `mine.py`, `candidates.py`, `trends.py`: scripts to re-run or extend the research

## How the score works (total out of 15)
- **Demand (1–5):** average percentile of the autocomplete score and the Trends interest.
  For terms marked ambiguous (lock, heart, battery, piano…), Trends also catches unrelated searches, so only autocomplete is used.
- **Draws well (1–5)** and **Fits a Short (1–5):** Claude's judgement, not data.

## Caveats
- Trends values are relative to each other, not absolute search counts.
- The firearms topics have high demand, but YouTube restricts ads on them.
