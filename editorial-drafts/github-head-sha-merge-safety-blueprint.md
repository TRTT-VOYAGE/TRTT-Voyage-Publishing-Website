# Editorial Blueprint — GitHub Head SHA and Merge Safety

**Editorial ID:** TRTT-EDITORIAL-GITHUB-MERGE-SAFETY-001  
**Working title:** One SHA Changed, Your Merge Safety Changed: The Final GitHub Pull Request Verification  
**Format:** Technical editorial / engineering explainer  
**Target publication:** TRTT Voyage  
**Status:** BLUEPRINT — NOT AN ARTICLE, NOT APPROVED FOR PUBLICATION  
**Prepared:** 2026-12-18  
**Audience:** GitHub users, maintainers, repository owners, engineering leads and GitOps practitioners

> **Editorial promise:** Explain why the exact Pull Request head commit must be revalidated at the merge boundary, what SHA checks do and do not prove, and how to design a safe, evidence-based final merge gate.

## 1. Why this article matters

During real PR work, reviewers and maintainers may repeatedly re-check the Head SHA because the PR can receive new commits after review or after checks have completed. A review, check result or mergeability observation belongs to a particular repository state; it must not be casually carried forward to a different state.

The article turns that operational observation into a practical lesson: **verify the exact commit being merged, not merely the PR number or its earlier green status.**

The article must not claim that every SHA change automatically invalidates every GitHub approval. Review dismissal and stale-approval behavior depend on repository/ruleset configuration and the review event. Explain the conditional behavior accurately.

## 2. Core thesis

A safe merge is a time-sensitive decision about a specific change set. The PR's current head SHA identifies the proposed source commit. The base SHA identifies the target branch state observed at that moment. Reviews, status checks, mergeability and policy requirements must be interpreted against the current PR state and the repository's actual protection configuration.

**A green check from an earlier commit is not evidence that a later commit passed that same check. A review of an earlier diff is not automatically proof that the latest diff was reviewed.**

The strongest design combines:
1. A fresh PR snapshot immediately before merge.
2. Verification that the approved head SHA still equals the current head SHA.
3. Verification of current required checks and applicable review requirements.
4. A merge operation guarded by the expected head SHA where the API/client supports it.
5. A stop-and-re-review path whenever the expected state has changed.

## 3. Reader outcome

After reading, a reader should be able to:
- Distinguish PR number, Head SHA, Base SHA, merge commit SHA and merge-queue candidate SHA.
- Explain why a PR can change after review.
- Understand why checks are commit-specific and why workflow/event configuration matters.
- Explain why mergeable=true alone is not merge authorization or a complete safety verdict.
- Build a repeatable final verification checklist.
- Recognize race conditions between checking a PR and merging it.
- Avoid false claims such as “all approvals become stale whenever any commit is pushed.”

## 4. Terminology and technical accuracy guardrails

| Term | Meaning in the article | Editorial caution |
|---|---|---|
| PR number | Stable identifier for the Pull Request conversation | It does not identify an immutable diff. |
| Head SHA | Exact commit at the PR source branch tip | Re-fetch it; do not rely on a previously copied SHA. |
| Base SHA | Target branch commit observed in the PR snapshot | It can advance while the PR remains open. |
| Merge commit SHA | Commit produced by a merge strategy, where applicable | It is an outcome, not the PR head SHA. |
| Check run / status | CI or external status associated with a commit and context | Confirm the relevant latest SHA and required context. |
| Review approval | A review event on a PR | Stale-review dismissal and last-push approval rules are configuration-dependent. |
| Mergeability | GitHub's merge-conflict/mergeability assessment | It can be temporarily unknown and does not prove all policy gates passed. |
| Merge queue candidate | Temporary merge-group commit tested in a merge queue | Required workflows may need to run for the merge-group event. |

### Mandatory nuance

- Do **not** state that every new commit universally invalidates every approval. Explain repository settings such as dismissing stale approvals and requiring approval of the most recent reviewable push.
- Do **not** state that a green check on an old SHA proves the latest SHA is good.
- Do **not** equate mergeable=true with “safe to merge.” It does not replace Owner approval, required reviews, required checks, unresolved-thread policy, licensing/security review or the final SHA comparison.
- GitHub may return mergeability as unknown/null while it calculates the result. A temporary unknown state is not PASS.
- Base-branch movement can change the effective integration result. Strict required-status-check policies may require the branch to be up to date; merge queues can validate a temporary merge-group commit.
- The merge endpoint's expected sha guard can reject a merge when the PR head no longer matches the expected SHA. Explain this as a race-condition guard, not a substitute for policy/review checks.
- Do not claim that Head SHA comparison alone guarantees safety. It is one mandatory identity check in a larger gate.

## 5. Proposed article structure

### Opening — The PR looked ready. Then the SHA changed.
Start with a realistic, anonymized workflow: a PR was reviewed, checks appeared green, and a new commit arrived. The maintainer re-checks the Head SHA before proceeding. Pose the central question: what exactly did the earlier review and CI run cover?

Do not invent an actual incident, GitHub outage or security breach. Label any illustrative scenario as an example.

### Section 1 — A PR number is not a frozen change
Explain that a PR is a moving proposal. New commits can move its head branch. Show a short conceptual example with HEAD_A becoming HEAD_B; state that the diff and relevant evidence must be re-evaluated.

### Section 2 — The five identities people confuse
Explain PR number, head SHA, base SHA, merge commit SHA and merge-group candidate SHA. Include one compact diagram or table.

### Section 3 — What becomes outdated, and what does not
Separate:
- Commit-specific CI evidence.
- Review events and the repository's stale-review configuration.
- Base-branch / merge-base changes.
- Mergeability calculation.
- Merge-queue validation.

This is the article's key accuracy section. Avoid oversimplification.

### Section 4 — The final merge verification gate
Present a clear sequence:
1. Re-fetch the PR immediately before merge.
2. Confirm repository, source repository, head branch and target base branch.
3. Capture current Head SHA and Base SHA.
4. Compare current Head SHA with the SHA the Owner reviewed/approved.
5. Confirm current required checks cover the relevant commit or merge-group candidate.
6. Confirm required reviews, latest-push approval policy and unresolved review conversations.
7. Confirm no material diff, scope, security, privacy, licensing or dependency concern has appeared.
8. Confirm the PR is open, not draft, and GitHub's mergeability state is known and conflict-free.
9. Use an expected-head-SHA merge guard when available.
10. If any identity or evidence changed, stop, refresh the review/check evidence and obtain renewed Owner approval as required.

### Section 5 — Why mergeable=true is not enough
Explain the difference between merge-conflict status, repository policy, human approval and authorization to merge. Use the equation below as a mnemonic, not as a GitHub-native feature:

**FINAL MERGE GATE = CURRENT SHA IDENTITY + FRESH REQUIRED EVIDENCE + VALID OWNER APPROVAL + POLICY COMPLIANCE**

### Section 6 — A practical checklist for maintainers
Include a concise copyable checklist and an explicit STOP condition:
- Head SHA changed after review → stop and re-review.
- Required check missing, pending or attached to the wrong candidate → stop.
- Required approval absent or invalid under configured rules → stop.
- Base branch moved and strict policy requires update/revalidation → stop.
- Mergeability unknown or conflicting → stop.
- Any uncertainty about the approved diff → stop and ask the Owner.

### Closing — Verify the commit, not the memory of the PR
End with the principle: the final merge decision must be tied to the exact source state being merged, with fresh evidence and explicit human authority.

## 6. Proposed visual assets

1. **SHA movement diagram:** PR head moves from HEAD_A to HEAD_B; earlier checks are shown attached to HEAD_A, while the final gate requires evidence for the current candidate.
2. **Five-identity map:** PR number → head SHA + base SHA → optional merge-group candidate → resulting merge commit SHA.
3. **Final Merge Gate flow:** REFRESH → IDENTIFY → VERIFY CHECKS/REVIEWS → COMPARE APPROVED SHA → GUARDED MERGE / STOP.

All visuals must be original, technically accurate and clearly labelled as explanatory diagrams—not screenshots of actual GitHub state. Avoid fake green checkmarks or fake GitHub UI.

## 7. Evidence and source plan

Use primary GitHub documentation first. Capture the page title, URL, relevant rule/behavior, access date and the precise claim it supports during article drafting.

Required primary-source research:
- GitHub Docs — About pull request reviews: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews
- GitHub Docs — About protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- GitHub Docs — About status checks: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks
- GitHub REST API — Pull requests: https://docs.github.com/en/rest/pulls/pulls
- GitHub REST API — Merge a pull request (expected SHA parameter): https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request
- GitHub Docs — Merging a pull request with a merge queue: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue

Research checklist:
- Verify current documentation wording and feature availability on the date of drafting.
- Check whether behavior differs between classic branch protection and repository rulesets.
- Verify review dismissal and latest-push approval semantics.
- Verify which SHA is checked in ordinary PR workflows versus merge-queue workflows.
- Verify API parameter behavior and conflict response for an expected-head-SHA mismatch.
- Cite each technical claim near the paragraph it supports.
- Do not use forum posts as the sole support for GitHub platform behavior.

## 8. Original project observation vs. externally verified platform facts

Keep these evidence classes separate:

**Project observation (first-hand operational lesson):**
The TRTT Voyage workflow repeatedly re-checks the PR Head SHA around merge time because the proposed commit may have changed since an earlier inspection. This is the editorial origin of the article. It is not a statistical claim about all GitHub users or every PR.

**Platform facts (must be source-verified during drafting):**
GitHub's behavior for required checks, stale approvals, latest-push approval, mergeability calculation, merge queues and expected-SHA merge guards. Do not treat personal workflow observations as proof of platform-wide behavior.

**Analysis / recommendation:**
A SHA-aware final merge gate reduces the risk of acting on stale evidence. Present it as a recommended engineering control, not as a built-in GitHub feature or a guarantee against every merge risk.

## 9. Editorial trust, privacy and copyright rules

- No fabricated incidents, statistics, quotes, benchmarks, screenshots, customer stories or GitHub announcements.
- No private repository names, private PR contents, access tokens, personal account identifiers or confidential review discussions.
- Use only public, approved project examples; anonymize or replace commit identifiers in illustrative diagrams.
- Distinguish fact, project observation, recommendation and hypothetical example.
- Attribute GitHub platform behavior to current primary documentation.
- Paraphrase documentation; use only short quotations where necessary.
- Do not imply GitHub officially endorses the TRTT Voyage GUP design.
- Do not claim that the proposed GUP Merge Verification Gate is implemented, tested or deployed. It is a design proposal until separately implemented and verified.

## 10. SEO and distribution brief

**Primary keyphrase:** GitHub Head SHA verification  
**Secondary phrases:** GitHub pull request merge safety, stale CI checks, stale pull request approval, GitHub merge verification, expected SHA merge API, GitHub merge queue checks

**Search intent:** informational / practical engineering guidance.

**Suggested meta description:** Learn why GitHub pull request Head SHA verification matters and how to check current commits, CI evidence, approvals and merge safety before merging.

**Suggested URL slug:** github-head-sha-merge-safety

**Suggested excerpt:** A pull request can change after review. Learn how to verify the exact Head SHA, confirm fresh checks and approvals, and prevent a merge based on stale evidence.

Avoid keyword stuffing. Do not promise zero-risk merges or imply that SHA checks alone provide complete security.

## 11. Drafting acceptance criteria

The eventual article is ready for Owner editorial review only when all are true:

- [ ] Every platform behavior is supported by current primary GitHub documentation.
- [ ] Stale approval behavior is described conditionally and accurately.
- [ ] Head SHA, Base SHA, merge commit SHA and merge-group candidate are distinguished.
- [ ] The expected-SHA merge guard and its limits are explained.
- [ ] The role of required checks, branch protection/rulesets and merge queues is covered.
- [ ] The final checklist is actionable and contains explicit STOP conditions.
- [ ] Project observations are not presented as platform-wide statistics.
- [ ] All diagrams are original and technically reviewed.
- [ ] Links, citations, title, excerpt and SEO metadata are checked.
- [ ] Copyright, privacy and factuality review is complete.
- [ ] Owner editorial approval is recorded before publication.

**Publication status:** NOT APPROVED.  
**Live publishing:** NOT AUTHORIZED.  
**Research status:** TODO — primary-source verification is required before writing the article.  
**Testing status:** NOT APPLICABLE — this is an editorial blueprint, not executable code.

## 12. Proposed editorial quality scorecard

| Dimension | Weight | 10/10 evidence required |
|---|---:|---|
| Technical accuracy | 25% | Nuanced, current primary-source verification; no universal stale-approval claim |
| Practical usefulness | 20% | Reproducible final verification checklist and STOP rules |
| Evidence and citations | 20% | Every platform claim tied to current authoritative documentation |
| Structure and clarity | 15% | Clear narrative, definitions, examples and concise takeaway |
| Trust, privacy and copyright | 10% | No invented claims; safe examples; clear evidence labels |
| SEO and presentation | 10% | Search-aligned title/metadata, original diagrams and readable layout |

A 10/10 rating is earned only after the completed article—not merely this blueprint—passes the criteria above and receives Owner editorial approval. At blueprint stage, the target is **10/10 design completeness**, while source verification and publication remain pending.
