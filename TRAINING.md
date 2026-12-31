# BriefReady · Local classifier update

**Team Alfanso · 31 December 2026**

The classifier scores whether an identified feature needs clarification. Its input is a short clause where the recognised feature is replaced by “item”. It can withhold a feature for review. Only the main engine creates checklist items, handles explicit exclusions, checks numbers and dates, and tracks client replies.

## Training data

There are **4,000 labelled fictional clauses** in [examples.json](training/examples.json). The 2,000 clear clauses describe commitments. The 2,000 review clauses describe uncertainty, exclusion, delay or other reasons to withhold a commitment. Two previous examples were redundant after removing articles. The release keeps 871 distinct inputs and adds 3,129 examples derived from 212 pairs of contrasting phrases, with varied speakers and contexts.

| Source | Review | Clear |
|---|---:|---:|
| Previous distinct examples | 434 | 437 |
| Sign-off | 158 | 158 |
| Indecision | 156 | 156 |
| Rejection | 155 | 155 |
| Suggestions | 152 | 152 |
| Quotes and costs | 147 | 147 |
| Scheduling | 146 | 146 |
| Dependencies | 144 | 144 |
| Optional features | 142 | 140 |
| Romanised Hinglish | 141 | 141 |
| Informal messages | 140 | 140 |
| Keeping or vetoing features | 85 | 84 |
| **Total** | **2,000** | **2,000** |

The training script checks for identical word and word-pair feature sets, including clashes between labels. Training uses deterministic L2-regularised logistic regression, 1,800 passes and 4,004 learned features. The review threshold remains 0.59. The static page loads only the resulting JavaScript weights and the app code. These synthetic clauses share patterns and do not represent 4,000 independent client projects.

## Comparing the two releases

Before expanding training, 50 pairs of synthetic English and Hinglish sentences were set aside. Each pair uses the same recognised feature in a review and clear context. Training and comparison inputs have no identical feature sets. The evaluator checks one target feature per sentence. A review means keep it off the checklist, while a clear decision means include it. See [all decisions](comparison.csv).

| Measure out of 100 | Earlier model | Expanded model | Earlier app | Updated app, first run | App after rule fixes |
|---|---:|---:|---:|---:|---:|
| Correct | 81 | 90 | 81 | 89 | 100 |
| Review cases missed | 18 | 9 | 18 | 10 | 0 |
| Clear items withheld | 1 | 1 | 1 | 1 | 0 |

The model score measures the classifier in isolation. The app score includes clause splitting, feature detection and other rules. The first run is the useful comparison. The final app retest reflects corrections made after inspecting all 11 failures. Corrections include handling quote-only requests, pending authorisation, tentative suggestions and explicit delivery instructions. The retest is a regression check. None of these figures estimates accuracy on real customer messages. The same assistant generated both sets, and language patterns can overlap. Independent feedback from freelancers would be a useful next step.

## Verify or retrain locally

From the extracted project root with Node.js 24, run these commands.

```sh
node training/train.js --check
node training/evaluate.js
node --test
```

The first command reconstructs the weights and checks the shipped model. The second checks the current classifier and full app on the 100 comparison sentences. The historical first-run scores are preserved in the CSV. The last command runs 759 tests, including 500 previous complex cases. The 100 comparison sentences are separate from those tests.

To retrain, edit the training examples, then run `node training/train.js` without the check flag and repeat the verification commands. Keep the comparison data separate. The browser does not train on users’ messages.

ChatGPT/Codex assisted with data creation, training, evaluation and code. No private client messages were used. The website runs without any inference service or API key.
