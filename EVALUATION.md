# BriefReady · 500 complex requests

**Historical results · 30 December 2026 · 873-example model**

For the 4,000-example release see [TRAINING.md](TRAINING.md). The current package includes the original regression cases. Reproduction commands below run the installed engine and current test count.

The earlier browser engine passed 412 of these 500 cases. With the retrained classifier, parser changes and a revised threshold, the first evaluation passed 488. The last 12 failures covered three uncertain phrases. Once the parser recognised those patterns, all 500 cases passed on retest.

## Results by version

| Scenario group | Previous release | New weights only | First evaluation | Final retest |
|---|---:|---:|---:|---:|
| C001–C100 · Feature scope | 76 | 88 | 100 | 100 |
| C101–C200 · Budgets | 88 | 88 | 100 | 100 |
| C201–C300 · Dates | 88 | 88 | 100 | 100 |
| C301–C400 · Mixed instructions | 88 | 88 | 100 | 100 |
| C401–C500 · Reserved scope cases | 72 | 80 | 88 | 100 |
| **Total passed** | **412** | **432** | **488** | **500** |
| Requests with unexpected checklist items | 52 | 36 | 12 | 0 |

The weights-only comparison kept the original rules and threshold. It isolates the contribution of the extra training examples. Rules and threshold adjustments account for the subsequent changes. The last row counts requests with any unexpected task, including duplicate project descriptions.

## Interpretation

The strongest first-run comparison is **72 versus 88 passes out of 100 reserved requests**. The other 400 cases were used for development. C401–C500 were reserved from scoring during development, then inspected after the first run. Each group reuses 25 core prompts in four different contexts. The cases are correlated, synthetic and authored for the product, so even the reserved results have limited generalisability. The 500/500 retest measures regression coverage. It does not predict accuracy on real messages.

The three reserved patterns that previously added work prematurely were “has yet to greenlight”, “awaiting a final verdict” and “merely a proposal”. Each occurred in four contexts. All three now leave the feature open for client confirmation. Future evaluations should use fresh examples that have not influenced any code changes.

## Changes and trade-offs

- Expanded the training set from 173 to 873 fictional phrases. The new material includes 600 variants of 100 patterns and 100 additional phrases. The full set has 435 review and 438 clear labels. The model uses words and adjacent word pairs in a logistic regression. It cannot learn new deliverable types from a phrase alone.
- Selected a review threshold of 0.59 using the original tests and the first 400 development cases. Lower thresholds can withhold valid work. Higher thresholds can confirm tentative work.
- Clarified identification of approvals, conditional features, content ownership, historical examples and relative deadlines. The engine distinguishes “reservations about” from a request for a booking system.
- Added checks for reversed amount ranges, percentage taxes and negative amounts. A reversed range stays open for clarification.
- All analysis remains local. Training examples are fictional, with no client input used for automatic learning.

## Reproduce the tests

From the extracted project directory, use Node.js 24. No packages need installing.

```sh
node training/train.js --check
node --test tests/complex.test.js
node --test
```

The first command checks that training reproduces the shipped weights. The next runs 500 cases. The last runs all 748 tests, including the original 248. Historical comparisons are recorded in [results.csv](results.csv). The package contains the final engine only.

Each request has expected labels in [tests/complex.json](tests/complex.json). The evaluator checks the listed decisions, unexpected tasks, exact quote offsets and the presence of follow-up questions. It does not assess every displayed sentence or count every unnecessary question.

| Label | Meaning |
|---|---|
| yes / no | Confirmed task / confirmed exclusion |
| open / hold | Needs clarification / may be unresolved or excluded, never a task |
| confirmed / unsettled | Confirmed field / field remains unresolved |
| conflict | Conflicting details remain unresolved |
| missing / absent | Missing decision displayed / no such finding expected |
| =value | Exact confirmed value required |

For a demonstration, paste a case from the CSV and inspect the draft and quoted sources. Dates in the automated tests use 30 December 2026 as a fixed reference. Interactive results can change as deadlines pass.
