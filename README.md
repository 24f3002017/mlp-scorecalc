# MLP ScoreCalc

MLP ScoreCalc is a client-side calculator for the IIT Madras BS Machine Learning Practice project in the September 2026 term (2026T3). It converts Kaggle scores and submissions into project marks, estimates a provisional grade, and helps students plan their Level-2 viva.

## Features

- Live leaderboard calculator with a fixed top score, a cutoff indicator, and a reverse calculator for target Kaggle scores
- Submission, milestone, notebook, viva, bonus, and registration penalty inputs
- Score breakdown, provisional grade, and grade targets with the minimum viva score for each grade
- Independent checklist for registration, cutoff deadline compliance, milestones, and viva clearance
- Light and dark modes, local input persistence, a hypothetical example, confirmed reset, clipboard summary, and browser printing

The stack is React, TypeScript, Vite, Tailwind CSS, Lucide React, Vitest, and browser LocalStorage. Calculations run on the device and the app uses local assets. It requires no server, registration, analytics, environment variables, or external API.

## Run locally

Use Node.js 22.12 or later. For a clean checkout, install dependencies and start the dev server.

```sh
npm install
npm run dev
```

Open the URL printed by Vite, typically `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run test` | Runs the Vitest suite once and exits |
| `npm run typecheck` | Checks TypeScript |
| `npm run build` | Type-checks and builds the static website into `dist/` |
| `npm run preview` | Serves the built files locally, typically on port 4173 |

## Calculation rules and sources

Page numbers below refer to the supplied *MLP Project Guidelines*. The source document is excluded from Git and the deployable assets.

| Component | Rule used | Source |
| --- | --- | --- |
| Leaderboard | `L = 30 × (best − cutoff) / (top − cutoff)`, bounded to 0–30. A score equal to the cutoff earns zero and does not cross it. | Guidelines p. 4. The term clarification sets the top score to `0.725` and specifies strict cutoff crossing. |
| Submissions | Top 20% on the public leaderboard earns 5 marks. Otherwise, `N < 10` earns 0. Remaining cases use `S = 5 × (N − 10) / (Nmax − 10)`. Only valid submissions from the registered notebook count. | Guidelines pp. 4–5. |
| Milestones | One mark for each completed milestone, up to 5. At least two milestones are mandatory. | Guidelines pp. 4–7. The term clarification specifies one mark per milestone. |
| Notebook and viva | Notebook marks are out of 10. Level-2 viva marks are out of 50, with a mandatory minimum of 25. | Guidelines pp. 3–5 and 7–9. |
| Bonus | Students from May or September 2026 theory can earn 5 marks in Batch 1 with confirmed eligibility. Batch 2 and January 2026 or earlier earn zero. | Guidelines pp. 2–3 and the term clarification. |
| Registration penalty | Subtract the entered deduction. The guidelines specify one mark per late week. | Guidelines p. 1. |
| Project total | `Base = NB + M + L + S + V`. The final estimate is `Base + bonus − penalty`. The maximum is 100 or 105 depending on the confirmed bonus. | Guidelines pp. 2–5, with the registration penalty from p. 1. |
| Passing checklist | Successful registration, cutoff crossed by the applicable deadline, at least two milestones, confirmed Level-1 clearance, and confirmed Level-2 clearance with at least 25 actual marks. | Guidelines pp. 1–5 and 7–9. |
| Target grade | Required viva marks are the grade threshold minus all other marks, with a floor of 25. A requirement above 50 is unachievable. The displayed requirement rounds up to two decimals. | Derived from the total formula and viva minimum. The grade thresholds are provisional. |
| Reverse leaderboard | `Required Kaggle score = cutoff + (target marks / 30) × (top − cutoff)`. | Rearranged from the leaderboard formula on p. 4. |

A hypothetical 0.710 Kaggle score with a 0.650 cutoff, 80 of 150 submissions, 8 notebook marks, four milestones, 35 viva marks, five bonus marks, and no penalty produces 24.00 leaderboard marks, 2.50 submission marks, and a 73.50 base. The estimate is 78.50/105 (B), 1.50 short of A. The minimum viva targets are 36.50 for A and 46.50 for S.

## Competition and grade configuration

Update [competition.ts](src/config/competition.ts) for the term labels, leaderboard maximum and top score, component maxima, submission minimum, eligibility minima, and deadlines. The actual cutoff and leaderboard submission maximum remain student inputs. Example values live in [inputs.ts](src/lib/inputs.ts) and are labelled hypothetical.

Update [grading.ts](src/config/grading.ts) to change the provisional thresholds. Keep them in descending order. The current lower bounds are S 90, A 80, B 70, C 60, and D 50. Scores below 50 are below the provisional D threshold. The supplied guidelines do not specify letter-grade boundaries. Update the example and [unit tests](src/lib/calculations.test.ts) after a term or policy change.

## Assumptions and limitations

- Final marks and grade stay incomplete when a required component is missing or invalid, or when the bonus is pending. An entered penalty of zero or a blank penalty field assumes there is no deduction. Partial-week penalties must come from the official assessment.
- Submission marks can be determined without a maximum when the top-20% rule or below-10 rule applies. The calculator still checks any supplied counts for validity and consistency. When the formula applies and the denominator is zero, it displays an explanation and leaves the result incomplete.
- The score and grade models use unrounded marking components. Displayed marks normally use two decimals. The planner rounds the required viva score upward, accounting for floating-point noise near exact boundaries.
- Eligibility selections are self-reported. A current Kaggle score above the cutoff cannot verify when it was crossed. Expected viva marks support planning. Level-2 clearance requires actual marks and a reported clearance.
- Inputs and theme are saved per browser and site origin. If storage is blocked, calculations work for the current session. Clipboard access depends on browser support and provides a manual-copy fallback. Print layouts work through the browser's print command.
- Keep the supplied guidelines, notebooks, datasets, credentials, and any private academic material out of the deployment repository and `public/`. Only the static build output should be hosted.

## Deploy on Vercel

Import the repository as a Vite project. The included [Vercel configuration](vercel.json) uses `npm run build` and publishes `dist`. Choose Node.js 22 or newer in project settings and deploy. See [Vite's Vercel deployment guide](https://vite.dev/guide/static-deploy.html#vercel).

## Deploy on Netlify

Import the repository in Netlify. The included [Netlify configuration](netlify.toml) uses `npm run build` and publishes `dist`. The `.nvmrc` selects Node.js 22. You can also run the build locally and upload the `dist/` folder through Netlify's manual deployment. See [Vite's Netlify deployment guide](https://vite.dev/guide/static-deploy.html#netlify).

## Student-made project

Made by a student, for students.

MLP ScoreCalc is an independent, student-made project. It is not an official IIT Madras portal and is not affiliated with or endorsed by IIT Madras.

All calculations and grade predictions are estimates for informational purposes only. Please refer to the official MLP Project guidelines for final evaluation criteria.
