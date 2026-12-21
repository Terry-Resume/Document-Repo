# Documents

**Live: [terry-resume.github.io/Document-Repo](https://terry-resume.github.io/Document-Repo/)**

A library for design documents, policies and templates, with a consistent file naming rule and owners from the team roster.

Built with React and Vite. All people, games and numbers are fictional.

## The problem

Studio documents end up as "Final v3 (2).docx" in five places. Nobody knows which version is current or who owns it.

## Who it's for

Leads who write design docs and policies, and new hires looking for them.

## Key product decisions

- **One naming rule, applied for you.** Every document gets a file name built from its game, department, category, short name and version, such as `EC_DSGN_REF_GDD_v05`, so sorting by name groups related work.
- **Owners come from the roster.** Only current team members can be chosen as owners.
- **Signed agreements file themselves.** When someone signs in People, the agreement lands here with no upload step.

## What I left out

- Document editing. Documents link to wherever the file lives.
- Fine-grained permissions, which need real sign-in.

## How I'd measure it

- Share of documents that follow the naming rule.
- Documents with no active owner.
- Time for a new hire to find the policy they were asked to read.

## What it shares

- Agreements signed in People are filed here
- Reports from Legal and AI quality can be saved here
- Owners come from the People roster

The app is in `hub/`.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The twelve apps, with the repository each one lives in:

| App | Repository | What it does |
| --- | --- | --- |
| [Projects](https://terry-resume.github.io/PM-Tool/) | `PM-Tool` | Roadmap, Gantt, sprints, burndown and project health |
| [Calendar](https://terry-resume.github.io/Calendar-Scheduler/) | `Calendar-Scheduler` | Meetings, availability and time-zone-aware booking |
| **Documents** (this app) | `Document-Repo` | Design docs, policies and templates with a naming rule |
| [People](https://terry-resume.github.io/HR-Tool/) | `HR-Tool` | Roster, hiring, onboarding, agreements and compliance |
| [Assistant](https://terry-resume.github.io/Executive-Assistant/) | `Executive-Assistant` | Action items, and follow-ups pulled from meeting notes |
| [Job search](https://terry-resume.github.io/Job-Agent/) | `Job-Agent` | The candidate side of hiring: openings scored against a profile |
| [Video](https://terry-resume.github.io/Video-Editor/) | `Video-Editor` | Edit plans, clips and captions from a transcript |
| [Social](https://terry-resume.github.io/Social-Media-Dash/) | `Social-Media-Dash` | Content pipeline, schedule and reach |
| [Finance](https://terry-resume.github.io/burnrate-finance/) | `burnrate-finance` | Burn, runway, budget against actual, and what-if runway |
| [Analytics](https://terry-resume.github.io/prism-analytics/) | `prism-analytics` | Self-serve charts and reports |
| [AI quality](https://terry-resume.github.io/PRD/) | `PRD` | Tests and a ship gate for AI features |
| [Legal](https://terry-resume.github.io/Legal-Agent/) | `Legal-Agent` | A wording checklist for studio agreements |

Open any app and choose **How these apps connect** in the top bar for a three-step tour.

## Run it

```bash
cd hub
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
