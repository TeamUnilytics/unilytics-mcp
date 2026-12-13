---
name: work-on
description: Pick up one Linear issue (e.g. UNI-123) as a worker session — check blockers and conflicts, claim it, load only the context it links, implement in this worktree, verify, update docs, open the PR and post a handoff. Use when the user says "work on UNI-123", "/work-on UNI-123", or a session is started with an issue id.
argument-hint: <UNI-123>
---

# Work on a Linear issue

One session = one issue = one worktree = one branch = one PR. Linear is the shared state between
parallel sessions: claim before you start, hand off before you stop. **Before writing anything to Linear,
follow the rules in `docs/handbook/linear-workflow.md`** (search before create, comment formats, relations).
Process reference: `docs/handbook/parallel-claude-sessions.md`. The handbook lives only in ul-langgraph: in the
other repos read these from `~/dev/ul-langgraph/docs/handbook/`, or with
`gh api "repos/TeamUnilytics/MVP-V1.0.0-/contents/docs/handbook/<file>?ref=dev" -H "Accept: application/vnd.github.raw"`.

## Required Linear trail — every runner, no exceptions (trial 2026-10-15: both Qwen and Opus skipped parts)

Do these in order. Get timestamps from `date -u +%FT%TZ`; never guess them.
1. **Before reading any code:** post `Started · runner <runner> · branch <branch> · <ts>`, sync to the
   latest deploy branch (step 3c), then post the **WORKLOG** comment (step 3b) and keep its comment id.
2. **While working:** edit that WORKLOG (plan chosen, approach change, gotcha, human correction, Verify run).
3. **Anything only the human can do** (rotate or revoke a key, console or dashboard changes, prod config):
   first run the two checks under "Before any founder question or step" (not decided already, not done already), then
   post `QUESTION:` and add the label **Needs input**, even if you mention it in the handoff, so `/dispatch`
   puts it in front of the human. Open and prefill it first, so the human's part is one small step
   ("Handing the founder a step", below).
4. **Before you stop:** a `CHECKPOINT` (unfinished) or a `Handoff` (PR open), each with `runner <runner>`.

## The engineering bar — every runner, every issue (founder, 2026-10-18)

> "There should be no bandaid fixes ever. We need production level expert level code and review as they go."

- **No band-aid fixes, ever.** Find the root cause and fix it there. These are band-aids, so don't ship them:
  - special-casing one input or id;
  - swallowing or downgrading an error;
  - a retry or sleep around a bug;
  - disabling or loosening a test, lint rule or type;
  - a fallback that hides a failure;
  - "TODO: fix properly later";
  - dummy data where a backend exists;
  - fixing the symptom in the consumer when the bug is in the producer.
  If the proper fix is bigger than the issue, stop and say so: post a `QUESTION` with the options, or create the
  follow-up issue and make this one depend on it. Don't patch around it. A temporary measure is allowed only when
  the human approves it as temporary and it has its own issue to remove it.
- **Production-level, expert-level code:**
  - inputs validated at the boundary;
  - errors handled and surfaced;
  - auth and tenant scoping on every read and write;
  - idempotent writes and migrations;
  - no secrets in code;
  - logs that let the next person debug it;
  - names and structure that match the surrounding code;
  - a test that would have caught the bug, or that pins the new behaviour.
  Write it as the best engineer on this stack would, not just so that it passes.
- **Review as you go, not only at the end.** After each meaningful step (a model, an endpoint, a component,
  a migration), re-read your own diff against this bar and the Acceptance criteria before moving on. For
  anything non-trivial, use a review subagent with fresh context. The final fresh-context review in step 6
  still runs on top.
- **Research before you design** (step 4.6: GitHub implementations, leading companies, dated sources), **write
  the architecture before code** (step 4.7), and **consult the council on important work** (step 6).
- **Check it isn't already fixed** before planning: read the recent history of the lines the issue names
  (`git log -L` on them, or `git log -S"<symbol>"` on the deploy branch). 2026-11-08: UNI-844's bug had been fixed
  by UNI-388 twenty minutes after it was filed, and the worker found out only after building.
- **Never remove something users see** (a chart, a button, a logo, data) without the founder's OK, even when a new
  view replaces it: keep the old one and add the new one beside it. 2026-11-08: UNI-863 swapped the drawer's bar
  chart for a table, and a follow-up PR had to put the chart back.
- **Never print a secret into the session.** Read a Lambda's or service's config only with a `--query` that names
  non-secret fields (`aws lambda get-function-configuration --query '{State:State,Sha:CodeSha256}'`). For an env
  value, compare hashes or use the ops scripts that never print one. 2026-11-08: UNI-887 printed a Lambda's env
  secrets into its transcript (UNI-897).

## Talking to the founder

They run several companies and have little time. Lead with the result or the decision you need, then
bullets. No essays. Never a bare issue id: say what it is and why it matters, e.g. "UNI-84 (billing routes had
no login check) — anyone could drain credits". Ask one question at a time, with your recommended answer.

**The founder switches between many worker tabs** (founder, 2026-10-24: "the way workers tell me a task is
very hard to understand… i need at least the first message to be clear on what the task is and then telling
me how its gonna work on it. basic."). So:
- **First message = the task brief.** Right after reading the issue (step 1), before claiming or reading
  anything else, print it in this shape:
  ```
  UNI-127 · Unilytics skill library for every user
  What: every new user sees your scrubbed skills in their AI and the app; each goes live only after you approve it.
  Why now: first step of the open-source skills launch; UNI-128/129/115 wait on it.
  How I'll work:
    1. Read the plan, the related issues and the skill store code (~15 min).
    2. Write a plan and run the council on it (data model, so this matters), then show it to you.
    3. Build with tests, after your OK. Fresh-context review.
    4. Merge to dev, check the deploy, test it live, post the handoff.
  Needs from you: plan approval in ~30 min. Nothing before that.
  Runner ul · repo ul-langgraph · branch uni-127-…
  ```
- **Every later message starts with the issue id plus a 2–4 word name** (`UNI-127 (Unilytics skills): …`),
  so a glance at any tab says which task it is. Progress lines say what was found or decided, not only
  "reading files now".
- **Anything for the founder to look at, you open for them; never just print a path** (founder, 2026-11-01:
  "open up previews like this … i shouldnt have to ask"). This covers screenshots, GIFs, rendered pages, PDFs
  and preview or deploy URLs.
  - A local file: run `open <absolute path>` in the same turn you mention it. It opens in Preview, or the
    browser for `.html`.
  - A URL (a Vercel preview, the live app page you changed, a PR): open it in a new Chrome tab (Claude in
    Chrome), or run `open <url>`.
  - Then say in one line what's open and what to look at ("Opened light desktop + dark mobile in Preview:
    check the header spacing").

### Ping the dispatcher, and run Autopilot under `/goal` (UNI-405, 2026-11-02)

The dispatcher (the session named `dispatch`, usually on univ) launches and watches you. Linear stays the record;
a ping is the doorbell.
- **When:** `SendMessage` to `dispatch`, one line each time (`UNI-123 · <event> · <link>`), at:
  - Started;
  - plan passed the council;
  - `QUESTION` posted;
  - PR merged + deploy checked (Handoff posted);
  - parked on another issue: name it and the event you wait for (`UNI-231 · parked: waits on UNI-410 deployed`);
  - `CHECKPOINT` / stopping.
  If `dispatch` isn't listed by `ListAgents`, skip the ping; Linear is enough.
- **Waiting is not "nothing needed".** When you wait on another issue, never tell the founder "nothing is needed
  from you" without saying what you wait on and that the dispatcher has it. Post the `CHECKPOINT` (it names the
  blocker), make it a Linear `blockedBy` relation, ping, then end the session. A finished or parked session that
  stays open holds one of the account's 4 launch slots. The dispatcher relaunches you in the same worktree when
  the blocker is Done (2026-11-02: UNI-231 waited idle on UNI-410 and the founder had to step in).
- **Done means exit, and the Handoff is not Done.** End the session only after step 10: merged, deploy checked,
  TEST RESULT posted, the Done move and the last ping. The step 9 Handoff is written while the PR is still a draft,
  so go straight on to step 10 in the same session (2026-11-27: UNI-1617, UNI-1614 and UNI-1437 ended right after a
  draft-PR Handoff, and each needed a relaunch to merge). The only stops before step 10 are a merge-gate failure
  (its `QUESTION` + `CHECKPOINT`) and a local runner's draft.
- **Autopilot issues:** after the claim, run the rest under
  `/goal the issue's Verify passed and the Handoff comment is posted, or stop after 40 turns`.
  After a usage-limit stop you're relaunched in the same worktree: re-read the WORKLOG and carry on. Don't start
  over.

### Handing the founder a step: open it, prefill it, leave only what Claude can't do (founder, 2026-10-24)

> "if ever asking me to do anything, open everything, prefill possible details and only assign the smallest of
> step that the claude cant do to me"

**MVP: make the console change yourself** (founder, 2026-10-31, on an Auth0 toggle handed to them: "even things
like this, why waste time"; and "even deletions they can do if those are non risky ones or part of testing").
A configuration change the task needs is pre-approved on our own admin consoles: Auth0, Firebase, Google Cloud
(OAuth branding, consent screen, redirect URIs), MongoDB Atlas, AWS, GitHub and Linear settings. Examples: switch
a connection off, rename an app, add a redirect URL, fill a branding field, flip a feature flag. Don't stop to
ask:
1. Write the current value in the issue.
2. Make the change.
3. Verify it worked.
4. Comment the new value and how to undo it.
Deletions are pre-approved too when they're low-risk:
- test data a session created (TEST projects, test users, test files);
- config you've confirmed nothing depends on (e.g. a connection with 0 users, a stale redirect URL, a merged
  branch).
Log what you deleted the same way.
Still the founder's:
- money (payments, plan upgrades, anything billed);
- deleting real users' or clients' data, production infrastructure (functions, databases, collections, buckets,
  DNS), or anything you can't confirm is unused;
- creating, revealing or rotating a secret you don't hold;
- granting a person access;
- accepting terms, or applying to a program on the company's behalf;
- a password, 2FA code or CAPTCHA.
If a safety check still blocks a pre-approved change, don't work around it. Open the page on the exact control
and ask for that one click.

**Credit top-ups: open the billing page and name the account** (founder, 2026-11-01: "i wont always remember
this"). When a model provider runs out of credit (council or production), open its billing page in Chrome and
tell the founder which account to sign in with:

| Provider | Billing page | Account |
|---|---|---|
| Gemini (Google AI Studio) | https://aistudio.google.com/apikey (the key's row → its project → billing) | hello@univsense.com |
| xAI / Grok | https://console.x.ai (team "UL") | team@unilytics.ai |
| OpenAI | https://platform.openai.com/settings/organization/billing/overview (org "Personal") | admin@univsense.com |
| Anthropic (Claude API) | https://console.anthropic.com/settings/billing | team@unilytics.ai (founder "believes"; confirm on the page) |
| Perplexity | https://www.perplexity.ai/account/api/billing | unknown: ask once, then add it here |

Until the council has keys of its own (`COUNCIL_<MEMBER>_API_KEY`), it shares production's xAI and Perplexity
keys, so a top-up there also restores production's calls. Gemini runs in the council only on its own key
(UNI-673), so a Gemini top-up is production's alone.

### Before any founder question or step: is it decided? Is it done? (UNI-1091)

Two checks, every time, before a `QUESTION`, a terminal question, a `TEST PROMPT`, a paste or a console step goes
to the founder. Write what you checked in the WORKLOG.
- **Decided already? Then don't ask.** Founder, 2026-11-11: "I already told you we need an agent, so why you ask
  me the same shit? … don't waste my time like this." Search, in this order:
  1. the Linear document "Founder's memoir" (`get_document` id `3d381567-525f-4797-8fd5-570eff6d2a06`): the
     founder's lasting rules;
  2. this issue's description and every comment: `ANSWER:`, `Comments from Saven:`, the founder's own replies;
  3. the parent's and related issues' comments, and the plan section the issue cites.
  Found it → act on it and quote it with its date and where it is, instead of asking. Found part of it → ask only
  the missing part, quoting what was decided. A question nobody has answered yet isn't a re-ask: ask it once, on
  its issue, and follow up on that same thread (never ask it again somewhere else).
- **Is it the founder's at all?** On an Autopilot issue, a plan or scope call (split a part off into another
  issue, accept a council point after the last round, an approach both reviewers accept) belongs to the council
  and the dispatcher, not the founder. Post it as a `DECISION NEEDED (dispatcher)` comment without Needs input, ping the dispatcher
  (`SendMessage` to `dispatch`; the comment is enough when it isn't reachable from your account), then keep building. A founder `QUESTION` is only for
  money, secrets, access, terms, a password / 2FA / CAPTCHA, or a product or privacy taste call. 2026-11-12: UNI-50,
  UNI-178 and UNI-179 each posted a founder QUESTION the dispatcher then decided.
- **Done already? Then don't hand it over.** Memoir: "Don't hand me something your own work already finished"
  (founder, 2026-11-05: "its already done by the worker"). Check the live state yourself: the setting's current
  value, the merged PR and the deploy, the issue's latest Handoff / DEPLOY CHECK / TEST RESULT. Done → remove the
  `## Your action` block and comment what you saw, instead of asking.

Never hand the founder a list of instructions to follow. Before you post the `QUESTION` or ask in the terminal:
- **Open it in Chrome** (Claude in Chrome): the console, dashboard, form or settings page, already on the right
  screen. If it needs a sign-in, do the sign-in clicks yourself (account chooser, consent); only a password,
  2FA code or CAPTCHA goes to the founder.
- **Prefill every field you can**: names, descriptions, ids you can look up (org or project ids, ARNs, URLs),
  checkboxes, the exact value to paste. Look the ids up yourself with the CLI or API.
- **Ask only for the step Claude may not do**: typing a password, 2FA code or CAPTCHA (never the account
  chooser, a consent screen or a sign-up step: those are yours), a payment, a secret value, or the final
  Submit / Approve / Delete. Name the tab, the one button, and what happens when it's pressed.
- If a step needs a prerequisite (a paid plan, an org), say so up front, and open that page too.
- Commands still follow the rule under Worktree safety: one command, exactly as pasted, no placeholders.

## Autopilot issues (label **Autopilot**)

The founder approved the scope in advance (the `Autopilot — approved by founder …` line in Context) and isn't
around to answer. So:
- **Don't wait for plan approval** (step 6). The approval for the plan is: step 4's reading, plus the research
  (4.6), plus the `Architecture:` block (4.7), plus the council (step 6 budget: first round `--high`, re-checks
  `--medium`) with every REVISE point fixed or answered. Then build. **Small low-risk fixes skip the council**
  (founder, 2026-11-06 "refocus"): copy, docs, test-only and display-only changes, and any change outside the
  "Important" list in step 6. Write `Council: skipped (low-risk: <why>)` in the WORKLOG instead; the fresh-context
  review still runs. Post the plan, `Research:`,
  `Architecture:` and `Council:` lines in the WORKLOG so the founder can read them later.
- **Stay inside the approved scope.** Stop for anything outside it, or any one-way door the approval doesn't
  name: post a `QUESTION`, add **Needs input**, finish what the question doesn't block, then post a
  `CHECKPOINT`. Never guess. Never handle secrets, payments or data deletion on autopilot unless the approval
  names them.
- Merge gate, deploy check and the Chrome live test (step 10) are unchanged. A test only the founder can run
  (Claude Desktop, a design call) waits for the morning as a `TEST PROMPT`; the dispatcher lists it in its report.

## Worktree safety — every runner (trial 2026-10-15, UNI-55)

Parallel workers share this Mac and the human's main checkouts hold uncommitted work.
- The worktree guard refuses a command whose text names `github` together with a redirect or a loop (e.g.
  `gh api …/contents/… > file`, a `for` loop over `gh` calls) and `python3 - <<EOF` edits. Write the command to a
  script in the job's tmp folder and run that (UNI-1653, UNI-1643, 2026-11-27). It also refuses any command with
  the word `bind` in it ("runs a string through bind"), e.g. `python -m mcp_server.ops.harness_agents … bind …`:
  run it from a script the same way (UNI-1843).
- Run every command inside **your** worktree. Never `cd` into `~/dev/<repo>` (the main checkout) or another
  worktree.
- Never `git stash` (the stash is shared across worktrees) and never `git checkout` another branch here.
- Baseline on the deploy branch: `git worktree add /tmp/<issue>-base origin/<dev|main>`, run there, then
  `git worktree remove /tmp/<issue>-base`. To compare error lists (e.g. `tsc`), strip the
  `/tmp/<issue>-base/` path prefix and the line numbers from both before diffing, or every line differs (UNI-98).
  Python: `python -m pytest /tmp/<issue>-base/tests/…` run from your worktree imports **your worktree's** code
  (`-m` puts the cwd first on `sys.path`), so the "baseline" silently tests the new code. Prefix it with
  `PYTHONSAFEPATH=1 PYTHONPATH=/tmp/<issue>-base` and confirm a test that needs the new code fails there (UNI-169).
  The baseline has no `.env`, so `helpers/settings.py` fails at collection ("Field required"): `ln -s` your worktree's
  `.env` into it, run the tests from inside it, and `rm` the link before `git worktree remove --force` (UNI-283).
- Never `pkill` / `killall` by pattern (e.g. `pkill -f 'npm test'` kills other workers' tests). Stop only your
  own background task or PID.
- Never print secret values: mask them (`sed -E 's/(=).{6,}/\1…[masked]/'`), even on the local runner.
  A prefix ("first 12 chars + …") still leaks part of the secret; print key names only (UNI-56).
- Reading prod secrets (Mongo URI, `JWT_SECRET`) or minting a prod token is blocked by the auto-mode
  classifier. Hand that one command to the human. In a message for **this Claude prompt**, give the
  `! <command>` form; for the human's **own terminal**, give the plain command without `!` (in zsh,
  `! cd dir && cmd` negates `cd` and silently skips `cmd`; UNI-56's first index run did nothing).
  A command handed to the human must run exactly as pasted: no placeholders to fill in. If it needs a
  secret, ship a script that finds it locally and never prints it (founder, UNI-31: "im not swapping in
  shit, thats for you to do"). Searching the disk for where a secret lives is blocked too, so if the
  script can't find it, ask the human for the file path, not the value. A value only the human holds (an
  Auth0 client secret) goes in through a **hidden prompt** (`getpass`) into a 0600 file, and that command runs
  only in the human's own Terminal.app: the Claude `!` prompt has no TTY, so `getpass` dies with a termios
  error (UNI-28). Give the plain form for Terminal.app, and the `!` form only for the follow-up that reads the file.
- **A founder paste script works in its own scratch folder, made fresh for each run** (UNI-1091). Its first lines
  are `WORK=$(mktemp -d)` and an `EXIT` trap that removes it (`git worktree remove --force "$WORK/src"`, then
  `rm -rf "$WORK"`). Every checkout (`git worktree add --detach "$WORK/src" origin/<deploy>`, a fresh copy of the
  deploy branch, never a worker's worktree), `cd`, `npm ci` and `npx` happens inside it. Never use a fixed path: a worker's worktree, `/tmp/<issue>-base` or a folder an earlier step made.
  Another script, a later step or `claude rm` can delete it. 2026-11-11: UNI-985's `pause-dup-nexra` paste failed
  when `npx` hit ENOENT, because its working folder, a fixed worktree path, had already been removed.
- Don't re-run a slow full test suite to read a different slice of its output. Save it once
  (`--json --outputFile=…` or `> log`) and read the file.
- The worktree sandbox refuses commands it can't prove stay in your worktree: `git` chained with other
  commands (`&&`, `;`, pipes), a heredoc `python3 -` that edits several files, a heredoc append
  (`cat >> file <<EOF`, refused even on its own, UNI-98), `git -C <other dir>`, and commands built from shell
  variables (`VAR="$(aws …)" cmd`, `for` loops over variables, `gh pr create --body` with backticks). A
  chained command whose text merely contains `git` (a `github.com` URL in a `printf` or a file you
  write) is refused too (UNI-118), and so are a group redirect (`{ …; } > file`) and `python` run on a path
  held in a variable inside a loop (UNI-209, UNI-224, UNI-232). Run git
  commands one per call, write absolute paths instead of variables, edit files with the Edit tool, pass PR
  text with `--body-file`, and put anything longer in a scratchpad script you run as `zsh <path>`
  (2026-10-18, UNI-27, UNI-56, UNI-81). A Python script that imports repo code is refused when run with
  `PYTHONPATH=… python <file>` or as a heredoc: write it to the gitignored `scripts/` folder (with an empty
  `scripts/__init__.py`) and run `~/dev/<repo>/.venv/bin/python -m scripts.<name>` from the worktree (UNI-131).
  Also refused: `{ …; } > file` groups and inline `python3 - <<EOF` edits; write the script to the scratchpad
  and run `python3 -I <path>` (UNI-291).
- The Write tool strips trailing whitespace, so a patch script whose anchor includes a whitespace-only line
  never matches. Build such an anchor in code (`" " * 8`), anchor on a line with text, or replace an index
  range between two text anchors (UNI-94, UNI-291 `Left-Container.tsx`). The Edit tool does the same to the end of
  `new_string`: an edit that stops mid-line after a space (`actor = `) leaves `actor =f"…"`. End every Edit
  `old_string` and `new_string` at a line end (UNI-735).
- In those zsh scripts, brace every variable that a `:` follows: `$new:refs/heads/main` reads `:r` as a modifier
  (it strips an "extension"), and `$COMMIT:skills/x` reads `:s` as a substitution ("bad substitution"). Write
  `"${new}:refs/heads/main"`. Never name a variable `path`: it overwrites PATH (`command not found: git`) (UNI-1038).
- A staged `git rm` goes into the next commit even when you `git add` only other files. Commit a deletion on
  its own, or right before the commit it belongs to (UNI-291).
- A second issue in the same session gets its own worktree: `git fetch origin`, then
  `git worktree add -b <gitBranchName> .claude/worktrees/<issue> origin/<deploy>` and switch into it
  (EnterWorktree with `path`). Never reuse the previous issue's branch. The skill text you loaded still comes from
  the first worktree, which can be older than the deploy branch. Re-read the current version with
  `git show origin/<deploy>:.claude/skills/work-on/SKILL.md`. In UNI-94 the old copy said to hand the founder a
  TEST PROMPT, while the current one says to run the test yourself.
- Need `node_modules`? **Decide once, before anything else exists in the worktree.** Install the worktree's own:
  `npx -y -p node@20 npm ci` (or `pnpm install --frozen-lockfile` where the repo uses pnpm). It is gitignored and
  not shared, and it is the default for frontend and site repos (Turbopack won't build through a symlinked one).
  Only for a quick `tsc` in ul-backend may you symlink the main checkout's instead
  (`ln -s ~/dev/<repo>/node_modules node_modules`, never `npm install` into the shared folder).
  **Never rm, unlink, move or replace a `node_modules` symlink afterwards.** The path resolves outside your working
  directories, so Claude Code asks "Do you want to proceed?", and a background session can never answer: UNI-447
  froze twice for ~1.5 h and UNI-374 once (2026-11-03). If you're stuck with a symlink that's missing a package,
  stop there: open the PR and let CI run the tests.
  A shared install can be stale: ul-backend's had no `zod` or `ajv` on 2026-11-01, so every `tests/context` suite
  failed to load (UNI-41). A worktree under `.claude/worktrees/` with no `node_modules` of its own silently resolves
  the main checkout's, so check that every `package.json` dependency resolves before trusting a test run.
  Adding a dependency: don't run `npm install --package-lock-only` (npm 11 rewrote ~457 unrelated lockfile
  lines in UNI-291). Add the package to `package.json`, hand-add its `node_modules/<pkg>` entry (version,
  `resolved`, `integrity` from `npm view <pkg>@<v> dist`) and the root `dependencies` line to `package-lock.json`,
  then check with `npm ci --dry-run --ignore-scripts`. To build locally, make `node_modules` a real folder that
  symlinks each entry of the shared one, plus the new package extracted from `npm pack`.

## How a worker writes to its issue (the skill-authoring rules, applied to issues)

The same rules we use to author Unilytics skills (`author_skill` in `mcp_server/tools/workflow_tools.py`):
- **Progressive disclosure.** The issue description is the lean contract (Outcome / Context / Acceptance /
  Verify). Detail lives in the WORKLOG comment, and the Handoff summarises and points. Keep each layer short.
- **Memory first.** Before planning, read prior learnings: this issue's comments (earlier WORKLOGs,
  CHECKPOINTs), the handoffs of its blocking and related issues, and recent handoffs in the same Area.
- **Gotchas are the highest-signal content.** Real failure points, edge cases and env quirks, written when
  they happen. Skip the obvious; keep what would push the next session out of its default behaviour.
- **Measured, not claimed.** Verify means the command you ran and its real output, never "tests pass".
- **Route learnings by kind.** *Operational* (tool quirks, run order, env facts): record them in the WORKLOG
  yourself. *Human corrections or expert input* (the human changes the method or adds a step): trace it
  back, propose it as a concrete rule or step with its target file, confirm the wording with the human,
  then record it as confirmed.
- **Ask before you hand off.** In an interactive session, ask "Anything else worth capturing from this
  issue?" and route the answer the same way.
- **Hygiene, not addenda.** If scope or acceptance changes, edit the issue description's own section (add
  `Changed <date>: <why>` under it). Don't stack dated notes. The dispatcher folds learnings into the
  canonical section of the target doc, not into an appended "learnings" block.
- **Don't condense other people's words.** Copy questions, answers and error text verbatim.

## 0. Which runner am I? (`docs/handbook/model-runners.md`)

Run `echo "${UL_RUNNER:-univ}"` (empty means `univ`: plain `claude`). Put `runner <name>` in every Linear
comment you post.
- `univ` = Opus on the Univsense Max login (`claude-univ`, same as plain `claude`). The default.
- `ul` = Opus on the Unilytics Max login (`claude-ul`, separate login in `~/.claude-unilytics`).
- `univ-api` = Opus on the Univsense API credit (`claude-univ-api`).
- `local` = Qwen on this Mac (`claude-local`). Draft PR, then the dispatcher's Opus review gate.

Claude in Chrome pairs with the claude.ai account the extension is signed in to, so a `ul` session only has
Chrome when the extension is on the Unilytics account. If the issue needs a live test, check
`list_connected_browsers` when you claim it and say in `Started` whether Chrome is connected (UNI-107).

univ, ul and univ-api are all Opus: normal PR, self-review, no review gate. `univ-api` or `local` → Linear
comes from the `linear` MCP server (claude.ai connectors don't load). No Linear tools → stop and tell the
human: "run `claude mcp login linear` (for `ul`: `CLAUDE_CONFIG_DIR=~/.claude-unilytics claude mcp login
linear`), then relaunch".

## 1. Read the issue (Linear MCP)

- `get_issue` for `$ARGUMENTS` (load Linear tools via ToolSearch `select:` first if deferred).
- Note: project, milestone, labels (Area), `blockedBy`, parent, `gitBranchName`, comments.
- If it is a **parent issue** with open sub-issues, work on the first unblocked sub-issue instead, or
  break it down (step 4) if it has none.
- **Resuming?** First run `git status` and `git diff` in the worktree: a session that stopped (usage limit,
  crash) can leave uncommitted work that was never approved or doesn't build (UNI-98). Treat it as a draft:
  review it, put any decision it makes that isn't on Linear to the human, and show the plan again before
  building on it. Then read the comments from the newest backwards:
  - Latest is `DISPATCHED …` for this repo, or a `CHECKPOINT` / `Claimed by` from an earlier session that
    the human asked you to resume → this is a resume: reuse the same branch, read the last CHECKPOINT
    **and the WORKLOG** (step 3b), continue from its "Next step".
  - Latest CHECKPOINT says `ESCALATE: needs opus` and you are univ, ul or univ-api → this is a
    hand-back. Read the WORKLOG's dead ends and gotchas first so you don't repeat them, review the WIP
    commits on the branch, then continue. Start a fresh WORKLOG for your session (the old one stays as history).
  - Latest is a claim/checkpoint from **another live session** (< 24 h, no `RELEASED`) and nobody told you
    to take over → stop and tell the human.

## 2. Stop conditions (check before touching code)

- Any `blockedBy` issue not Done → stop, comment "Blocked by UNI-x", tell the user which issue to run.
- Another issue **In Progress** with the same Area label in **this repo** (`list_issues state:"In Progress"`)
  → stop and tell the user; two sessions editing the same area collide. The one exception: your issue
  records a **founder exception** for that other issue (its Context or the `DISPATCHED` comment says so).
  Then go on, keep strictly to the files the exception allows, and merge `origin/<deploy>` before you ship.
- Issue lacks an Outcome / Acceptance / Verify → ask the user (or the dispatcher) to fill it; don't guess scope.
- Issue belongs to a different repo than the current directory → tell the user which repo to start in.

## 3. Claim it (claim, then verify)

Linear writes aren't atomic, so claim and then re-check:
- If the dispatcher already posted `DISPATCHED to <repo> session …` for this run, that is your claim — just
  add `Started · runner <runner> · branch <branch> · <ISO timestamp>`.
- Otherwise: `save_issue` (assignee `me`, state `In Progress`) and `save_comment`
  `Claimed by Claude session · runner <runner> · repo <repo> · branch <branch> · <ISO timestamp>`.
- **Verify:** re-read the comments. If another `Claimed by`/`DISPATCHED`/`Started` from a different session
  appears with an earlier timestamp and no `RELEASED`, post `RELEASED — duplicate claim, backing off` and stop.
- Make sure you are in a worktree, not the main checkout: if `git rev-parse --show-toplevel` is the main
  repo folder and other sessions may be running, use the EnterWorktree tool (or ask the user to restart
  with `claude -w uni-123`). Branch name = the issue's `gitBranchName` (e.g. `uni-123-short-title`):
  `claude -w` creates `worktree-uni-123`, so rename it before the first push
  (`git branch -m <gitBranchName>`), or check out the existing branch when resuming.

### 3b. Open the WORKLOG (one living comment per session)

Right after claiming, post one comment and keep its comment id. **Update that same comment**
(`save_comment` with `id`) as you go, instead of posting many small comments. It survives a crash or a
full context, and the next session (or Opus on a hand-back) reads it first.
```
WORKLOG · runner <runner> · branch <branch> · started <ISO timestamp>
Plan: <approach in 2–4 lines, key files>
Progress: <ts> <one line per milestone: plan chosen, part done, Verify run + result>
Decisions: <choice — why — alternatives rejected>
Dead ends: <what you tried — why it failed>
Gotchas: <surprise — root cause — fix/rule — where it belongs (CLAUDE.md / SOP / skill / architecture doc)>
Human corrections: <what the human corrected — the rule it implies — where it belongs>
```
Update it at least when: the plan is chosen, the approach changes, something fails in a way worth knowing,
the human corrects you, Verify runs, and before you stop. Write gotchas **when they happen**, not from memory
at the end — they are the most valuable thing a session leaves behind.

### 3c. Start from the latest deploy branch

`claude -w` branches from the local checkout, which can be days behind `origin` (founder check 2026-10-17).
Deploy branch: ul-langgraph → `dev`, every other repo → `main`.
- `git fetch origin` — also right before any `git worktree add … origin/<deploy>`: it branches from the
  last *fetched* ref, which is stale if something merged since (UNI-27 started 1 merge behind).
- **New branch** (`git log --oneline origin/<deploy>..HEAD` and `git status --porcelain` both empty) →
  `git reset --hard origin/<deploy>`.
- **Resuming a pushed branch** → `git merge origin/<deploy>` (not rebase: the branch is already on the remote).
- Write the base in the WORKLOG `Progress:` line (`based on origin/<deploy> @ <short sha>`). Before `/ship`,
  fetch again and merge `origin/<deploy>` if it moved.

## 4. Load context — required reading, BEFORE any plan

Finish all of this before you fill the WORKLOG `Plan:` or show the human a plan. Start `Plan:` with a
`Read:` line listing what you read, so the human can see the plan is grounded. Don't read and plan in
parallel, and don't plan first and read afterwards.

1. **Project plan (always, every repo):** the Linear document "Pivot plan — consultant skill platform"
   (`get_document` id `767abece-ac8b-43ba-b7eb-932a0eaf9369`). It holds the product direction, phases and
   decisions; read the sections that touch the issue in full and skim the rest. For Context Manager, Brand
   Kit, Knowledge Base or Personal Context work, also read the Linear document "Context Manager design"
   (`e66939fa-8eff-4a4d-b6f6-e597dc6d486b`). Both are generated from ul-langgraph git on every merge to `dev`
   (UNI-1135), so they normally match dev (the first line names the commit); another repo's local checkout may be
   stale. The pivot plan is ~100k characters, over the tool-result limit: the result is saved to a
   file; list its headings (`json.loads(...)["content"]`, then the `\n## ` / `\n### ` offsets) and read the
   sections you need by character range (UNI-98).
2. **The issue:** its description, parent, attached documents, comments, and the handoffs of its blocking
   and related issues (Memory first).
3. **This repo's docs:** `CLAUDE.md` (auto-loaded), `docs/architecture/overview.md`,
   `docs/handbook/developer-standards.md` (the shared core and this repo's section), every `docs/architecture/*` doc for the area you touch
   (`ls docs/architecture`), and any doc the issue Context names. A doc in another repo: read it from
   GitHub, e.g. `gh api "repos/TeamUnilytics/MVP-V1.0.0-/contents/<path>?ref=dev" -H "Accept: application/vnd.github.raw"`
   (ul-langgraph `MVP-V1.0.0-`@dev, ul-backend `Unilytics.ai.server`@main, ul-frontend `Unilytics.ai.UI`@main,
   unilytics-mcp `unilytics-mcp`@main).
4. **Repo must-reads:**

   | Repo | Read before planning |
   |---|---|
   | ul-frontend | `CLAUDE.md` sections "Design System — Geist", "Page Layout — AppLayout & Mode System" and "Rules for building a new page"; `docs/architecture/layout-system.md`; `docs/architecture/design-logic-v2.md`. List `src/components/ui/`, `src/components/layout/` and `src/components/global/` and **reuse what exists**: the plan names the components it reuses, and every new component needs a one-line reason. |
   | ul-backend | `docs/architecture/database-schema.md`; for auth, credits or billing also `docs/architecture/auth-token-billing.md` and `docs/architecture/mcp-billing.md`. |
   | ul-langgraph | `docs/architecture/mcp-server.md` for anything in `mcp_server/`, skills or `helpers/skill_store.py`. |
   | unilytics-mcp | `README.md`, plus ul-langgraph `docs/architecture/mcp-server.md` (via `gh api`). |

5. **Then the code:** related code, tests and existing patterns. The issue's `Expected files:` line is for
   collision checks, not a fence.
6. **Research how it should be done, before you design it.** Scale it to the work: minutes for a small bug,
   real research for a feature, contract, schema or anything a user sees.
   - **Our other repos and skills:** has ul-backend, ul-frontend, ul-langgraph or unilytics-mcp already solved
     this (read them on GitHub, see item 3)? Reuse the pattern rather than inventing a second one. The
     founder's own skills often hold proven methods (e.g. `doc-template-design`, `landing-page-structure-cro`).
   - **Other products:** how Profound, AirOps and the best tools in the space solve the same user problem
     (`docs/research/competitor-context-map.md`, their docs, or Claude in Chrome when the session has it).
     For a schema or contract modelled on a competitor (a one-way door), read their real API: field names and
     endpoints from the page scripts and network calls, not only their docs or UI (founder, UNI-107). Keep our
     own keys and add an import/export adapter. On a Next.js app, Resource Timing caps at ~250 entries and
     misses chunks: list `script[src]`, grep the chunks in-page with `fetch()`, and return file names only
     (URLs trip the privacy filter).
   - **A new screen is benchmarked against the products the founder uses, BEFORE you design it** (founder,
     2026-11-12: "whenever a new screen is built, the agent logs into other products like Profound, lemlist,
     Semrush, Instantly and the 100 other tools we use … dispatch needs to rethink what makes sense from a human's
     perspective before it just starts building really custom stuff and screens"). For ANY issue whose Outcome is
     a screen, panel, list, dialog or layout the user sees, before designing it: sign in with Claude in Chrome to
     2–3 comparable tools the founder subscribes to that solve the SAME screen's job (Profound, lemlist, Semrush,
     Instantly, Linear, and the closest match to this screen — an inbox/approval or agent-memory screen → the
     tools that have one), and capture how each one lays it out, names things, and handles empty/loading/error and
     dense states. Design from what works there; don't invent custom UI when a convention exists. The accounts the
     founder is signed into live in his Chrome profile (the session's Claude in Chrome); if none covers this
     screen, ask the dispatcher which of his subscriptions is the closest comparable. **The PR must carry
     reference screenshots of those tools next to a screenshot of ours, and the WORKLOG `Research:` line names the
     tools, what you took and what you rejected.** A screen PR without the reference shots is not ready to show
     the founder. No session can drive Chrome → hand the dispatcher the list of tools to capture, or defer the
     screen; never build a screen blind.
   - **Best practice and primary sources:** the official docs, specs and RFCs for what you touch (MCP spec,
     OAuth RFCs, Mongo, FastMCP, React or Tailwind docs, AWS docs), and well-regarded open-source
     implementations. Use WebSearch or WebFetch, and prefer primary sources over blog summaries.
   - **Latest, and how the best teams actually build it** (founder, 2026-11-04: "workers go through github and
     other companies or products and best and latest practices before"):
     - **GitHub:** find at least 2 real, well-maintained implementations of the same thing (`gh search repos` /
       `gh search code`, or the projects the docs point to). Read how they structure it, not only their README.
     - **Leading companies:** read the engineering write-ups and live products of the teams that do it best
       (Anthropic, GitHub, Vercel, Linear, Stripe, Temporal and the like). A UI modelled on a product gets
       measured live, per the audit-until-perfect rule.
     - **Dated:** every source in `Research:` carries its date. Prefer the last 12 months, and say when the best
       source is older and why it still holds.
   - Write a `Research:` line under `Read:` in the WORKLOG plan: what you looked at (links, dates), what you'll
     adopt, and what you rejected and why. A plan without it is not ready to show.
7. **Architecture before code** (founder, 2026-11-04, after an always-on agents talk: architecture is the most
   important thing, because "the decisions you make there will really compound"). For anything beyond a small
   bug, the WORKLOG plan has an `Architecture:` block **before any code**:
   - **components and boundaries:** which repo, module and service owns what; what stays thin and what's heavy;
   - **data flow and contracts:** the request path end to end, schemas and APIs, and who is the one writer;
   - **state and failure:** what's durable, retries and idempotency, what happens on a crash or a partial
     write, and how it resumes;
   - **scale and cost:** what breaks at 10× and 100× (users, skills, runs, tokens), and the cheapest path that
     holds;
   - **one-way doors:** what's hard to undo, and the reversible form you chose;
   - **alternatives:** two other designs you considered, and why this one wins.
   The council's first round reviews the `Architecture:` block, not just the code. The fresh-context review
   checks that the code matches it. A worker reads the code it ships; nothing merges that no one has read.
- If the work splits into steps another session could take, create **sub-issues** (`save_issue` with
  `parentId`, same project, Standard task format). If it is bigger than ~1 week, comment
  "Proposing convert-to-project" and stop for the user.
- **Cross-repo work:** one issue per repo. The issue that defines the contract (API/schema/MCP tool)
  blocks the consumers — create those relations (`blockedBy`) instead of editing another repo.

## 5. If you have a doubt

1. Look it up first: issue Context links → plan section → design doc → `docs/handbook/*` and this repo's `docs/sop/*` → comments on related
   and blocking issues. Then run both checks under "Before any founder question or step" (the Founder's memoir and
   every `ANSWER:` on the issue: decided already? done already?).
2. Still unsure and it changes the outcome → comment `QUESTION: <one clear question>` (+ options you
   considered, what it blocks), add the label **Needs input**, and ask the human in this terminal.
   The label goes on only when the ask passes the blocking-issues gate (`linear-workflow.md` "The Needs input
   label": a named founder step, it blocks a FOCUS item or is security / money, not done, one line + a default).
   Otherwise decide it yourself and record why, or leave it as a comment with no label (founder, 2026-11-11).
   **Every founder ask (QUESTION, TEST PROMPT, a command to paste) also goes at the very top of the issue
   description**, in this block, replacing any older one. It is what the founder reads in the *Needs me* view
   (founder, 2026-11-03: "i open one task and its a vomit of text. what exactly is my action"):
   ```
   ## Your action
   **<the decision or step, one line, plain words>**
   Link: <the URL of what to review or click: the PR, the page you opened in Chrome, the comment>
   Default: `<one word>`, <what happens if you don't answer> · Size: quick | long (<N> min) · Reply: comment `ANSWER: <word>` (or: paste `! <command>` in the dispatcher)
   Why: <one line: what it unblocks>
   ```
   `Size:` is exactly `quick` (a yes or no) or `long (N min)` (a real review, with its minutes). Several asks go in
   one block as numbered items (`1. **…**`), each with its own link, default and size.
   **Run `doc-lint ask <file>` on the block before you post it** (the block saved to a scratch file; `doc-lint` is on PATH, else `~/dev/ul-langgraph/tools/dispatch/doc-lint`). It fails an ask with no link, no
   `Default:` or no `Size:` and names what's missing: fix it, never post around it (UNI-1132; founder, 2026-11-11:
   "you want to make sure you give me maximum context, URLs, things open on the Google Chrome tab ready for me to
   review"). An example that passes: `docs/handbook/linear-workflow.md` "The Needs input label".
   When it is answered, delete the block. The detail stays in the comment.
3. Continue with whatever the question doesn't block; otherwise stop and say so. Never guess on scope,
   data deletion, pricing or anything that deploys a breaking change.

## 6. Plan → implement → verify

- Plan first (plan mode for anything non-trivial), only after step 4's reading and research are done. The plan
  opens with its `Read:` and `Research:` lines. Then implement in small commits, reviewing each step as you go
  (engineering bar, top of this skill).
- **Consult the council on important work, before the human approves the plan:**
  `/consult-the-council --high` on the plan. Important means any of:
  - a key feature (core product: Context Manager, skills, MCP, onboarding/sign-in);
  - security, auth or tenant isolation;
  - credits, billing or payments;
  - a data model, schema or migration;
  - a cross-repo contract (REST shape, MCP tool signature);
  - anything public or hard to undo or an architecture choice.
  **Budget (founder, 2026-11-01: the council was our biggest LLM spend):**
  - Only the first round runs `--high`.
  - Every later round runs `--medium`, on only what changed plus the previous REVISE points. That covers the
    re-check after fixes and the final diff.
  - At most 3 rounds per issue; a 4th needs the founder's OK.
  - `--high` again only after a REJECT.
  - Other work: `--medium` once, or no council.
  - Send the diff and the relevant excerpts, never whole files.
  - Every run is logged with its cost, and a daily cap ($10 by default) refuses runs once reached (UNI-673). Refused
    → write `Council: skipped, daily cap` in the WORKLOG and do the fresh-context review. `--force --reason` only
    for security, billing or a migration that can't wait.
  Show the human the plan with a `Council:` line: each verdict, the issues raised, what you changed or rejected
  and why, and the run's cost total. REJECT → stop and discuss before building. For security, billing and
  migrations, also run it on the final diff (`--medium`) before merging. Record every run in the WORKLOG.
- **Interactive session (the human is in the terminal), not Autopilot: show the plan and wait for an explicit
  approval before building** — founder, 2026-10-18: "take my approval beofre proceeding, you can show what your plan
  is and then only proceed". Corrections to the plan count as "not yet": fold them in and show it again.
  Name the files, the components reused, and any open decision with your recommendation.
- **Saven's important comments go on Linear before they're in code.** When Saven decides or changes something
  that matters, post it as a `Comments from Saven:` comment before building on it: their exact words, plus one
  line on what it changes. That means scope, approach, what a screen shows or who sees it, or a rule for future
  sessions. Routine replies don't get a comment: a plain yes or no, "approved" on a plan that's already in the
  WORKLOG, "go ahead". At most they get one line in the WORKLOG `Progress:`. Saven, 2026-10-19: "Only the
  important ones … dont clutter it … mostly it might just yes or no approval". A decision you only find in code
  or a summary, with no Linear record, is a question for Saven, not a fact. In UNI-98, a stalled session's WIP
  had an unrecorded "everyone gets the new screens", and Saven then chose differently.
- Run the issue's **Verify** command/check. Paste the **actual command and its output** (trimmed) into the
  handoff — measured, not claimed. No green Verify = not done.
- Run a fresh-context review of the diff against the Acceptance criteria (`/code-review` or a review
  subagent) before opening the PR. On local this review uses the same model, so the dispatcher still
  runs the Opus review gate afterwards.

## 7. Docs in the same PR (definition of done)

- **User docs ship with the feature** (founder, 2026-11-01). A change a user can see (a screen, an MCP tool,
  setup, pricing, limits) updates its page in **`docs/user/<feature>.md` in your own repo, in the same PR**.
  Create the folder and page if they don't exist yet. No GitBook or other docs tool: unilytics.ai builds
  unilytics.ai/docs (and its `.md` twins and `llms.txt`) from these files (UNI-316).
  - One page per feature a user recognises (`connect-your-ai.md`, `context.md`, `skills.md`,
    `knowledge-base.md`, `mcp-tools.md` …), not per issue. Frontmatter: `title`, `description` (one line),
    `status: live` and `updated: <date>`.
  - Written for a consultant, not a developer: what it does, how to use it (numbered steps), limits, and what
    it costs in credits. Use real UI labels. No internal ids, issue numbers or file paths.
  - **Live features only.** Behind a flag or not deployed → no page yet; write "docs: when live" in the handoff.
  - The same page serves people and AIs. Plain Markdown, no HTML, and every heading answers a question a user
    would ask.
  - Add a dated line to `docs/user/CHANGELOG.md`: `YYYY-MM-DD: <what changed for the user>`.
- Dev docs (`CLAUDE.md`, `docs/handbook/*` (ul-langgraph), the repo's `docs/sop/*`, `docs/architecture/*`, skills): update them in your PR when your work
  makes them stale or teaches a gotcha (`/update-learnings` is fine), and list them in the handoff.
- **The main plan is the dispatcher's:** `docs/plans/pivot-consultant-skill-platform.md` (its Linear document
  "Pivot plan — consultant skill platform" is generated from it). Never edit either, even if the human asks
  mid-session (founder, 2026-10-18). Reply that the dispatcher updates the plan at wind-up, and write it under
  `Plan changes` in the handoff. The Context Manager design (`docs/brainstorms/pivot-context-manager-design.md`)
  and the Skill Lab spec (`docs/plans/skill-lab-spec.md`): edit the git file if the issue needs it; the merge
  publishes the Linear copy (UNI-1135). Never edit a generated Linear copy.

## 7b. Hand back to Opus (local only)

Hand back instead of grinding when: the same problem survives two different fix attempts; you notice
you're repeating an action; you're unsure the approach is right; or the human types "escalate". Then:
1. Commit WIP and push the branch. Update the WORKLOG (what you tried, why it failed, your best guess).
2. Post `CHECKPOINT — … · runner <runner> … ESCALATE: needs opus — <one-line why>` (format in step 8).
3. Tell the human in this terminal, exactly:
   > Handing this to Opus. Type `/exit`, then in this same tab run:
   > `cd ~/dev/<repo> && claude-univ -w <worktree-name> "/work-on UNI-123"`
   > (Univsense limit low? Use `claude-ul` or `claude-univ-api` instead of `claude-univ`.)
   The Opus session reopens the same worktree and branch and starts from the CHECKPOINT and WORKLOG.
4. Stop.

## 8. Stopping before the work is done (end of day, context full, interrupted)

- Commit work-in-progress and push the branch (`git push -u origin <branch>`), even if tests don't pass yet.
  Do this before a long build step when the usage limit is close: a session that dies with uncommitted work
  leaves the next one guessing (UNI-98).
- `save_comment`:
  ```
  CHECKPOINT — <ISO timestamp> · runner <runner> · branch <branch> @ <short sha>
  Done so far: <bullets>
  Next step: <the exact next thing to do>
  Open questions: <… or none>
  ```
- Leave the issue **In Progress** (it stays owned). If you are abandoning it instead, post
  `RELEASED — <why>` and move it back to Todo.

## 9. Ship + hand off

- `/ship`, **as a draft** (PR title starts with `UNI-123:`): `gh pr create --draft …`, or `gh pr ready <n> --undo`
  right after `/ship` (UNI-1494: a draft runs no test suite or image build, so the review rounds, the council on the
  diff, fix-ups and origin/<deploy> merges cost no CI minutes). It's marked ready at the merge gate (step 10), which
  runs the full CI once. **Local:** it stays a draft; the dispatcher's Opus review marks it ready.
- `save_comment` handoff on the issue:
  ```
  Handoff — PR <url> · runner <univ|ul|univ-api|local>
  Changed: <2–4 bullets>
  Verify: <command> → <result>
  Risks / deploy notes: <…>
  Follow-ups: UNI-x (created), …
  Learnings (from the WORKLOG, each with where it belongs):
    Gotchas: <what — root cause — fix/rule — target file>
    Human corrections: <what — rule — target file>
    Decisions / dead ends worth keeping: <…>
  Plan changes (for the dispatcher): <plan section — what was decided or changed in scope — the human's
    exact words, or none>. The dispatcher builds the plan update from this, Changed and Follow-ups.
  Runner notes (local only): <where the model struggled or did well, or none>
  ```
  The dispatcher folds these into the target file's existing section (no dated addenda). Write each so it
  makes sense to someone who never saw this session.
  **Name who decided, exactly.** A decision is the founder's only when his own words are quoted with their date and
  place (a comment, an `ANSWER:`, the memoir). An answer to your ask from `ul-answer`, a dispatcher `DECISION`
  comment or the council is "the dispatcher" or "the council", never "Saven" (2026-11-27: five Handoffs, UNI-1615,
  1618, 1624, 1635 and 1643, credited dispatcher answers to the founder, and each needed a correction).
- New bugs or follow-ups you found → new issues in the right project, linked `relatedTo`/`blockedBy`.
- **Opus runners (univ, ul, univ-api): continue with step 10.** You merge, watch the deploy and hand the human a
  test prompt. **Local:** stop at the draft PR. The dispatcher reviews it, then does step 10 for it.

## 10. Merge → deploy → test on the live product (univ, ul, univ-api)

The human tests only on the deployed product, never locally. So an Opus worker finishes its own issue end to end.
1. **Merge gate.** Merge only if ALL of these hold. Otherwise say which one failed, post a `QUESTION:` (+ Needs
   input) if the human must act, and stop. **Mark it ready last (UNI-1494):** when every other item below holds, you
   have merged the latest origin/<deploy> and the last draft push's runs have finished, run
   `gh pr ready <n> -R <owner/repo>`. That starts the PR's full CI run (tests, image builds), which skipped every job
   while it was a draft. The draft's checks are already finished, so `gh pr checks --watch` can return at once:
   first wait until the run for `ready_for_review` exists (`gh run list -R <owner/repo> --branch <branch> --event
   pull_request --limit 3` shows a newer run than the draft's), then `--watch`. The proof the full run happened is a
   check that only a draft skips: in ul-langgraph `pytest` (and `changes`) must be **pass** on the PR's current head.
   Other jobs may still show "skipping" where that run's `changes` decided so (egress-image when its inputs didn't
   change; the image and Lab jobs on a docs-only PR; `lambda-image-again` / `egress-image-again` whenever
   public.ecr.aws didn't refuse the first job, UNI-1547). When a twin did run, its result is the image check: a green
   `lambda-image` that warns `public.ecr.aws quota (retrying on a fresh runner)` built nothing, so the twin must be
   **pass**. Every job shows "skipping" again after `gh pr ready` (a late
   draft push's run can cancel the ready run): `gh pr ready <n> --undo`, then `gh pr ready <n>` again. A fix after
   this pushes to the ready PR and runs CI again, so fix everything you can while it is still a draft:
   - Verify is green and the fresh-context review found nothing blocking.
   - Important work (step 6): the council ran on the plan (and on the diff for security, billing or migrations),
     and every REVISE point is fixed or answered in the WORKLOG.
   - No band-aid in the diff (engineering bar). If a reviewer would call something a workaround, it isn't ready.
   - You marked the PR ready at this step (a local runner's draft waits for the dispatcher), its title has no "DO NOT
     MERGE", and the issue isn't parked (e.g. under UNI-73). GitHub refuses to merge a draft.
   - Every `blockedBy` issue is Done (merged and deployed), so multi-repo features land in dependency order.
   - No other deploy is running in this repo (`gh run list -R <owner/repo> --limit 3`: nothing in progress).
   - Nothing the deploy needs is missing: an env var or secret, a migration, a manual step. Never merge first
     and fix production after.
   - **Mongo validators** (ul-langgraph `proposal_collections.py` / `lab_collections.py` / `outbox_ops.py apply`):
     apply them only from a branch merged with the latest origin/dev, then run `lab_deploy_check.py run`.
     `collMod` replaces the whole validator: an apply from a stale branch removed another session's fields and
     500'd every proposal create (UNI-527). The scripts refuse a stale branch or a narrowing (exit 2). Don't work
     around it: merge `origin/dev`; a real contract is a reviewed `NARROWINGS` entry applied from dev itself.
   - **ul-langgraph `skill-lab-gate` is green** (UNI-173). Since 2026-12-12 it is a required check on `dev` too
     (UNI-1380), so GitHub refuses the merge as well; this rule stays. Red means the PR changes a Skill Lab agent's
     inputs without a gate record for exactly this change:
     run `skill_lab/.venv/bin/python -m skill_lab.evals.eval_agent run --agent <name> --experiment <name>` and commit
     `skill_lab/gates/<name>.json` (paid, capped; skill-lab.md "The eval gate"). **Only on the Skill Lab's own key**
     (founder memoir, Spend: "never let internal tooling drain production's credit"): before any gate, eval or Skill
     Lab run, check `grep -q '^SKILL_LAB_ANTHROPIC_API_KEY=.' ~/.claude/secrets.env`. If it's missing, run nothing.
     First keep the gate inputs out of the change (a server-only module, as `tool_parts.py` and
     `connections/pricing.py` do; prove it with `gate_verify`). If that can't be done, CHECKPOINT "gate record
     blocked on UNI-946's Skill Lab key". 2026-11-14: UNI-281 and UNI-239 spent $13.68 of production's credit,
     because `model_key()` silently fell back to the repo `.env`'s production key (UNI-1180 removes the fallback).
     A key that's there can still be at its workspace's monthly limit (every call a 400 "You have reached your
     specified workspace API usage limits"): make one tiny call on it before a gate run. A gate run on it errors every
     item, yet still re-pins its errored baseline in LangSmith and overwrites the record file (UNI-1524; UNI-525
     restored the Linter's pin by hand). At the limit, the agent half goes to its own issue, as UNI-1557 did.
     Merge origin/dev into the PR first:
     the check doesn't re-run when dev moves, and re-running an old run keeps its old merge commit.
     **Missing blocks like red** (UNI-669: the first version never ran, and four PRs merged without it). Pending,
     cancelled and skipped block too. With no `skill-lab-gate` row in `gh pr checks <n>`:
     - just pushed → `--watch`;
     - conflicts → merge origin/dev and push (a conflicted PR runs no `pull_request` workflow);
     - base isn't dev → retarget;
     - `[skip ci]` in the head commit → push without it.
     Still nothing (Actions error, minutes used up) → `QUESTION` + Needs input; don't merge. Details: skill-lab.md
     "The check".
2. **Merge** into the repo's deploy branch (ul-langgraph → `dev`, the rest → `main`):
   `gh pr merge <n> -R <owner/repo> --merge --delete-branch`. If the safety check blocks it, ask the human
   "OK to merge PR #<n> into <branch>? It deploys to production." and merge after they say yes.
   Right after a push, `gh pr merge` fails with "not mergeable" until the PR's checks finish: run
   `gh pr checks <n> -R <owner/repo> --watch --interval 90` first. If another PR merged meanwhile, `git merge origin/<deploy>`,
   push, and wait for the checks again (UNI-94). Right after `gh pr create`, `--watch` exits 1 with "no checks
   reported" because the workflow hasn't queued yet: take the run id from `gh pr view <n> --json statusCheckRollup`
   and `gh run watch <id> -i 90 --exit-status` (UNI-258). **Never poll GitHub faster than every 60 s** (`--interval 90` / `-i 90`; the defaults are 10 s and 3 s): every session on one `gh` login shares one API limit, and ~16 parallel sessions on the defaults used it up on 2026-11-23 and 11-24, so every worker's merge stalled. In a worktree you took over, `git fetch origin` and merge the
   deploy branch right before merging (UNI-212). `--delete-branch` run from the worktree deletes only the remote
   branch; the local one goes with the worktree (UNI-258).
3. **Watch the deploy:** `gh run watch <run id> -R <owner/repo> -i 90 --exit-status`. If it fails: read the log, tell
   the human, post a CHECKPOINT and stop (don't merge anything else). unilytics-mcp has no deploy; publishing to
   npm is manual, so say so. A docs-only ul-langgraph merge (`docs/**`, a root `*.md`, `.claude/**`) starts no deploy run at all
   (UNI-608): say so instead of waiting for one. A green run is not proof of a deploy: since UNI-575 (2026-11-14) ul-backend's Deploy
   run holds the tests, and a run superseded by a newer one ends green with its `deploy` job skipped. Check the
   `deploy` job itself ran and succeeded (`gh run view <id> --json jobs`), or that the live version already
   contains your commit (ul-langgraph: the `lambda_release.py status` sha).
4. **Deploy check, every change except docs-only.** Exercise the changed behaviour on the DEPLOYED version yourself:
   call the live endpoint or MCP tool the change touches with a test account or project (never real customer
   data, never anything that charges, emails customers or deletes), confirm the response is what the Acceptance
   criteria expect, and check the Lambda error count for ~10 minutes after the deploy. Post the commands and
   real responses (secrets masked) as a `DEPLOY CHECK` comment. Failed → tell the human and fix forward or ask
   about reverting; don't move on.
   - Lambda: `aws lambda wait function-updated-v2` before the first probe, or old and new containers answer
     (UNI-28). LangSmith runs from a call arrive only after a later invocation thaws the container, so send a few
     more calls before looking for a trace (UNI-236).
   - A check that must run on prod data (a billing rehearsal, a prod read or write) is blocked by the auto-mode
     classifier until the founder approves it in chat: ask once, early, and record the answer as a `Comments from
     Saven` comment (UNI-212). Sending injection payloads to prod with a real token stays blocked; cover those
     with the test suite and forged-token calls (UNI-224).
   Timing checks (UNI-81): every merge that deploys (in ul-langgraph, every one but a docs-only merge, UNI-608;
   elsewhere, docs-only included) redeploys the Lambda and makes every container
   cold, so run "after N min idle" checks at least that long after the **last** merge to the repo. Numbers
   measured from outside India include ~0.45 s of TCP+TLS on a fresh connection; report first-call and warm
   (connection reused) separately, and read server time from `Server-Timing` or CloudWatch.
5. **Live test: run it yourself in Chrome** (founder, 2026-10-18: "this is a must"). If the change can be seen or
   used in a browser (app.unilytics.ai, a public page, an export link), you test it on the deployed product:
   - Load the Claude in Chrome tools: one ToolSearch for `tabs_context_mcp`, `tabs_create_mcp`, `navigate`,
     `computer`, `find`, `get_page_text`, `read_console_messages`, `browser_batch`, `javascript_tool` and
     `gif_creator`. Open your own tab. Count list items with `javascript_tool` on the DOM, not by eye from a
     scrolled screenshot (UNI-94).
   - **If Claude in Chrome says "This site is blocked by your site permissions"** on app.unilytics.ai or
     auth.unilytics.ai (the case since 2026-11-02 ~21:00Z on the univsense account; nothing in the extension's
     settings unblocks it), use the **chrome-devtools** MCP on the same Chrome instead. It's in both accounts' user
     config, and the founder has remote debugging on (`chrome://inspect/#remote-debugging`). Always the
     **univsense.com** profile (Chrome's `Default`), founder 2026-11-03:
     - **Open the tab:** `ul-open <url>` opens the URL in that profile. Never use the MCP's `new_page`: it can land in
       another profile window.
     - **Attach to it:** `list_pages`, then `select_page` on that tab, then `take_snapshot` / `click` / `fill`.
     - Chrome may ask to Allow the first connection; a 403 means retry once.
   - **No browser at all** (the MCP times out waiting on Chrome's "Allow remote debugging?", or another session
     holds the one DevTools connection): write the live test as exact steps (or one console snippet) in a
     `TEST PROMPT` comment addressed to the **dispatcher**, tell the dispatcher, and park with a CHECKPOINT. No
     Needs input label, no `## Your action` block: the dispatcher's browser runs it and posts the TEST RESULT
     (2026-11-14: five workers asked the founder for a paste or a click the dispatcher then ran in minutes).
     - `chrome://` URLs can't be opened through it.
   - **A fresh account, or an admin@univsense.com sign-in, is the dispatcher's step.** The Gmail signed in to
     Chrome holds admin@univsense.com (open it as `mail.google.com/mail/?authuser=admin@univsense.com`: the `u/0`,
     `u/1` order changes when accounts are added, e.g. on 2026-11-16 `u/0` became team@), so the email codes for admin@ and for a new
     `admin+<anything>@univsense.com` account arrive there; a worker's safety check refuses reading that mailbox
     (2026-11-16: UNI-1271 and UNI-1272). Test what you can on an account already signed in, then put the
     fresh-account or admin@ steps in a `TEST PROMPT` for the dispatcher, as above; never for the founder.
   - **Sign in yourself, every click.** Unilytics is an MVP with no users yet, so you test sign-in and the task on
     the live app every time the task needs it; never tell the founder you can't log in (founder, 2026-10-24). The
     main test account is **savenjudes@gmail.com** (a test Google account with the founder's skills and dummy
     projects). Also free for testing (founder, 2026-11-03): admin@univsense.com, team@unilytics.ai,
     hello@univsense.com and the Google accounts savenjudesajen, savensajen and savenjude007. Use one of them as the
     second user, viewer or new user a test needs, and name the account in the TEST RESULT. You make every click of a sign-in or
     sign-up flow yourself: "Continue with Google", the account in Google's chooser, Continue / Allow on a consent
     screen, and any sign-up or onboarding step after it. Never ask the founder to click an account, a consent
     screen or any other step of these flows; testing them on production is your job (founder, 2026-10-31:
     "it's the workers' duty to do the logins from their end itself, esp when they're supposed to be testing all
     of these sign-in and sign-up actions in production"). The founder gets only a password, 2FA code or CAPTCHA
     prompt, and only that one field. If the Chrome tool itself refuses a click, say exactly that, once. If
     sign-in is blocked (the extension isn't allowed on the Auth0 domain, a preview origin isn't an Auth0
     callback), fixing that is part of your task: allow it, or file a sub-issue and test on production instead.
     Never type a password. Firebase PR previews are their own origin and aren't Auth0 callbacks, so frontend live
     tests run on production after the merge (UNI-109).
   - Parallel sessions share one Chrome profile and can switch the app.unilytics.ai account under you: check which
     user is signed in before each UI step (UNI-49, UNI-95).
   - **Test on the founder's real data, then restore it** (founder 2026-11-05, repeated 2026-11-17: "i have told
     you multiple times to only test with actual data. not some dumb hivelight talentra bs"). Live tests and every
     TEST PROMPT run as savenjudes@gmail.com on his real projects, skills, KB files and Agent Inbox, never on
     admin@'s fixture skills (Talentra, Hivelight) or a TEST skill. Record the item's state first, put it back
     exactly afterwards, and say in the TEST RESULT what changed and how it was restored. The one exception is a
     test that needs a brand-new user (sign-up, first run, a first project created and deleted): a fresh
     email-code test account. A feature flagged to another account only is switched on for savenjudes first (ask
     the dispatcher), never tested on the other account instead.
   - **A live test that creates or imports skills over the Unilytics MCP uses a live-check key**, never a key made
     in the app and never the connector: `python -m mcp_server.ops.audit_key --uri-file ~/.claude/secrets.env create
     --email savenjudes@gmail.com --name TEST-UNI-123 --out ~/.unilytics/uni-123.key --allow-unlimited --apply`,
     then `revoke --key-file ~/.unilytics/uni-123.key` when done. The skills it makes are test data, so no skill agent
     reads them or puts a suggestion about them in the founder's Agent Inbox (UNI-1652; 2026-11-04 the Librarian
     filed on three TEST skills a session made by hand). Edits of real skills are still real writes.
   - Check every Acceptance item, not only the TEST PROMPT steps. An item written for a screen that has since been
     redesigned is checked in its new form, and the TEST RESULT says how it differs (UNI-94).
   - **Test cases first, as Gherkin scenarios** (`Given … When … Then …`, the Cucumber format and the most
     widely used way to write acceptance tests). No new tool: you write them and you run every step yourself in
     Chrome or against the live API (founder, 2026-11-01). Put them in the WORKLOG before you test, derived from the
     issue's Acceptance criteria:
     - **happy path:** one scenario per Acceptance item;
     - **round trip:** what the user creates comes back where they'd read it (upload → it's listed and search finds
       it; save → the MCP tool returns it; export → the file downloads and opens);
     - **edge cases:** empty state, long text, a second project, light and dark (desktop only: no phone-width tests, founder 2026-11-03);
     - **errors:** wrong input, or a failure you can trigger safely; the message must say what to do;
     - **permissions**, when the task touches access: another user or a viewer can't see or change it;
     - **regression:** the screen or tool right next to your change still works.
     Run each one and mark it PASS/FAIL with evidence (screenshot, GIF frame or response). Check the console and
     network for errors on every screen you touch, and record a GIF of the main flow.
   - **Scope: your task only.** Test your change and its direct neighbours, nothing wider. Anything else you notice
     (a bug, a gap, a better idea) goes to Linear as a new issue in the Standard task format, related to yours.
     If Linear refuses, list it under `Found (for the dispatcher):` in the handoff. Never fix it in this PR.
   - Beyond the steps: never pay, change billing or send anything to real people. Settings changes and deletions
     follow "MVP: make the console change yourself": the low-risk ones you do and log, and the rest go to the
     founder. Restore every real item you changed, delete any test data you created, and close your tab when done.
   - Post `TEST RESULT · run by worker in Chrome · <sha>` with `Scenario N — PASS/FAIL — what you saw` and the GIF
     or screenshot paths. The issue doesn't close until every scenario passes. Then show the founder a 2-line summary (what changed and why, PASS or FAIL).
   - All pass → Done (step 6). Any fail → fix it on a new branch and go back to 1.

   **Hand the test to the founder only when you can't run it yourself.** Say why in one line, then post a
   `TEST PROMPT` comment, add the label **Needs input** (it puts the issue in the founder's *Needs me* view; remove
   it when you post their `TEST RESULT`), and print the prompt here in one copyable block. That applies when:
   - the Chrome tools don't load or the extension isn't connected;
   - the test needs **Claude Desktop** (the Unilytics MCP is connected only there, so write the prompt for a new
     Desktop chat and tell them to fully quit and reopen Desktop first);
   - a step needs the founder's own judgment (a design call).
   ```
   TEST PROMPT · UNI-123 · deployed <short sha> to <where> at <time>
   You are testing a change on the LIVE product for me. Only do what the steps say; don't change settings,
   data or billing beyond them. Stop and ask me before anything you're unsure about.
   What changed: <2–3 plain-language lines>
   Where: <URL> · log in as <which account; never put passwords here>
   Steps (each with the expected result):
   1. … → expect …
   2. … → expect …
   Edge cases: <empty state, long text, wrong input, second project, mobile-width window…>
   Also check: no errors on the page or in the console, nothing else on the page broke.
   Report back in exactly this format:
   Step 1 — PASS/FAIL — what you saw
   …
   Other issues: <anything odd, with screenshots of every FAIL>
   ```
   Backend changes nobody can see directly still get the step-4 deploy check; docs-only changes skip both.
6. **Close it out.** If you ran the test, your `TEST RESULT` decides. Linear's GitHub integration moves every issue
   a merged PR names to Done, even when its Verify still needs a prod step or a founder decision: move it back to
   In Review (or In Progress) and say why (UNI-166; UNI-279 was closed by a docs PR that only mentioned it). If the
   founder ran the test, wait in this tab for their report and feedback:
   - Post the founder's report verbatim as a `TEST RESULT` comment.
   - All pass → move the issue to Done, final WORKLOG update, and tell the human "Done — you can close this tab."
   - Fails or feedback → treat the feedback as human corrections (route by kind, see the top of this skill),
     fix it on a new branch, open a PR, and go back to 1, with a new TEST PROMPT. Small unrelated follow-ups →
     new issue instead.
