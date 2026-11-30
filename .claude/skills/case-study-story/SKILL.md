---
name: case-study-story
description: Rewrite a portfolio case study (work/*.html) as a clear story a hiring manager can scan in 30 seconds and read in 5 minutes. Audits the current page, asks Pratik only for facts that are missing, then rebuilds the page in the site's own HTML structure. Use when asked to improve, rewrite, restructure or storytell a case study, or to make it better for job applications or interviews.
---

# Case study storytelling

A case study is not a design log. It is an argument that says:
**"Here is a hard problem, here is how I thought, here is what changed because of me."**
The reader is a hiring manager or recruiter, usually reading on a laptop between meetings.

Write for three reading depths, in this order of importance:

| Depth | Time | What they must get |
|---|---|---|
| Skim | 30 s | Title, one-line outcome, role, company, the 3–4 big numbers, the final screens |
| Scan | 2 min | Every section heading (read alone, the headings tell the whole story) + the bold first line of each section |
| Read | 5–7 min | The reasoning: options considered, trade-offs, what was learned |

If the headings alone don't tell the story, the case study isn't done.

## Workflow

1. **Read the page** the user named (`work/<name>.html`). If none named, ask which one.
2. **Audit it** against the scorecard below. Show the scorecard in chat (pass / weak / missing for each row, one line of evidence each).
3. **Collect missing facts.** List only the facts you can't find on the page, as short questions in ONE message, e.g.:
   - What exactly was *your* part vs the team's? Team size?
   - Is this number a real result, or a target? Where did it come from?
   - What did you try that didn't work?
   - What would you do next with more time?
   Never invent numbers, quotes, users, research findings, team members or results. If Pratik doesn't know, write around it (see "Honest numbers").
4. **Propose the new outline**: the story-arc headings (as full sentences) in a short list, with which existing images go where. Wait for a "yes" or edits.
5. **Rewrite the page** in place, keeping the site's HTML structure (below). Keep every existing image and its alt text; improve captions.
6. **Check it**: run the accessibility checker (`cd tools && npm run check`), and read only the section headings top to bottom — they must read as a story.
7. **Report** what changed in plain words and what still needs Pratik's input.

## The story arc (use this order)

Each section heading is a **full sentence that states the point**, not a topic label.
Weak: "Research". Strong: "Users trusted WhatsApp more than any website."

1. **Hook / TL;DR** (in `cs-lead`) — one or two sentences: the problem, what you did, the result. Example shape: *"[Users] were [struggling with X], costing [business impact]. I [redesigned Y], which [result / target]."*
2. **Snapshot** (`cs-meta`) — Role, Company / client, Team, Timeline, Platform, Tools. Role must say what *you* owned ("Sole designer: research → UI", "Lead designer, worked with 2 PMs and 4 engineers").
3. **The problem** — who is affected, what goes wrong, why it matters to the business. One concrete moment of pain beats three abstract sentences.
4. **Constraints** — time, tech, compliance, legacy, stakeholders. Constraints make the decisions believable.
5. **What I learned first** (research / audit / data) — only findings that changed a decision. Each finding → "so we…".
6. **Key decisions** — 2 to 4 decisions, each as: *the choice → options considered → why this one → trade-off accepted.* This is the section interviewers ask about most. Use `.cards` for side-by-side options.
7. **The solution** — final screens with captions that say what the screen *does for the user*, not what it is ("Live face guide tells people what to fix before they fail" not "Face verification screen").
8. **Outcome** — numbers in `.stats`, clearly labelled as measured results or targets. Add qualitative proof if no numbers: stakeholder adoption, shipped to N users, reused by other teams.
9. **Reflection** — what you'd do differently, what you learned, what's next. One short paragraph. Shows maturity.

## Writing rules

- **"I" for your work, "we" for the team's.** Never hide your role in "we".
- **Plain language.** A recruiter outside the domain must follow it. Explain jargon once (KYC → "identity check").
- **Short.** Paragraphs ≤ 3 sentences. Body copy per section ≤ ~120 words. Cut process steps that didn't change anything.
- **Lead with the point.** The first sentence of each section is the takeaway; the rest is support. Bold it with `<strong>` only if it reads well alone.
- **Before → after.** Wherever possible show the old state next to the new one (the KYC page's `.compare` table is the model).
- **Numbers carry units and a source.** "+25% engagement (Mixpanel, 6 weeks after launch)".
- **One pull quote max** (`.pull`), and only a real quote from a user or stakeholder.
- **No filler**: "seamless", "intuitive", "delightful", "leveraged", "robust", "user-centric", "in today's fast-paced world".

## Honest numbers

- Measured result → state it plainly with source and time frame.
- Target / projection → say "target" in the stat label (as the KYC page does).
- No number at all → use qualitative evidence ("adopted by all 6 regional teams", "approved by the client's CDO in the first review") or say what you'd measure.
- Never round up, never present a target as a result.

## Scorecard (step 2)

| # | Check |
|---|---|
| 1 | `cs-lead` states problem + action + result in ≤ 2 sentences |
| 2 | Role says what Pratik personally owned; team size given |
| 3 | Headings are sentences that tell the story on their own |
| 4 | Business impact of the problem is stated |
| 5 | Constraints are named |
| 6 | Research findings each lead to a decision |
| 7 | 2–4 key decisions with options and trade-offs |
| 8 | Captions explain user value, not screen names |
| 9 | Outcome has numbers labelled result vs target, or honest qualitative proof |
| 10 | Reflection / what's next present |
| 11 | Readable by a non-expert; jargon explained |
| 12 | Length: whole page readable in ≤ 7 minutes (~1,400 words of body text) |

## Site structure to keep (don't invent new classes)

```
section.cs-hero
  a.back-link · p.eyebrow (Domain · Industry · Company) · h1 · p.cs-lead (TL;DR)
  dl.cs-meta > div > dt + dd           (Role, Company, Team, Timeline, Tools…)
  figure.cs-cover > img
div.wrap.cs-layout
  aside.toc > ol > li > a[href=#id]    (one link per section, short labels)
  article.cs-body
    section#id > span.label (short topic) + h2 (the point, as a sentence) + p…
    reusable blocks: .cards > .card (> .n, strong, p) · ul.checklist · .stats > .stat (> b, span)
                     .compare (table) · .pull · figure > img + figcaption · .fig-pair · .phones · .hscroll
a.next (link to the next case study) — keep the existing chain
```

- `span.label` stays short (2–3 words) and the TOC uses the same short words.
- Keep image `width`/`height`, `loading="lazy"` below the fold, and meaningful `alt` text.
- Keep text accessible: the site already passes the a11y checker; don't add inline colours.
- The home page card for this project (`index.html`, `.project-desc` and `.tag.hot`) should match the new TL;DR and headline number — update it too.

See `reference.md` for a filled-in example arc.
