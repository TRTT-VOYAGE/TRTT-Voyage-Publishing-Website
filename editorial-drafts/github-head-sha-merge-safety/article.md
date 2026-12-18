# One SHA Changed, Your Merge Safety Changed: The Final GitHub Pull Request Verification

> **Editorial status: DRAFT — awaiting Owner technical and editorial review. Not approved for publication.**

A pull request can look ready and still change before it is merged.

A reviewer may have inspected the diff. Continuous integration may have reported success. The conversation may show an approval. Then another commit arrives on the source branch.

The pull request number is the same, but the proposed code is no longer necessarily the same.

That is why the final merge decision should be tied to the exact commit being merged—not to a remembered green check, an earlier approval, or a familiar PR number.

This guide explains the identities involved, what can become stale, and a practical verification gate maintainers can use immediately before merging.

## A pull request is a moving proposal

A pull request is a conversation around proposed changes. Its source branch can receive new commits while the PR remains open. When that happens, the current Head SHA can move from one commit to another.

Imagine that the PR was reviewed when its source branch pointed to `HEAD_A`. The required checks completed for that revision. A later push moves the branch to `HEAD_B`.

The earlier check result is not proof that `HEAD_B` passed the same check. GitHub's required-status-check guidance says required checks must succeed for the latest commit SHA; depending on the check source and PR configuration, the relevant tested commit can be the head commit or a test merge commit. [GitHub: Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

![Diagram showing a pull request head moving from HEAD_A to HEAD_B, with earlier evidence attached to HEAD_A and a fresh verification gate for HEAD_B](assets/01-sha-movement.svg)

The important question is not simply, “Is this PR green?” It is: “Which exact revision did each piece of evidence evaluate, and is that still the revision we intend to merge?”

## Five identities that should not be confused

A final verification becomes clearer when each identifier has one job.

| Identity | What it identifies | What it does not prove |
|---|---|---|
| **PR number** | The pull-request conversation and its review history | That the diff has remained unchanged |
| **Head SHA** | The current tip commit of the PR source branch | That required checks or approvals are valid |
| **Base SHA** | The target-branch commit observed in the PR snapshot | That the target branch will not move again |
| **Merge-group candidate SHA** | A temporary combined candidate tested by a merge queue, when one is used | That a direct merge has occurred |
| **Merge commit SHA** | The resulting commit created by a merge strategy, where applicable | Which earlier checks or approvals were valid |

![Diagram mapping the PR number, Head SHA, Base SHA, merge-group candidate and resulting merge commit SHA](assets/02-five-identities.svg)

A PR number is useful for finding the conversation. The Head SHA identifies the proposed source revision. The Base SHA records the target revision observed at that point. A merge queue may construct a temporary candidate that combines the PR with the latest target branch and other queued changes. The resulting merge commit is an outcome—not a replacement name for the PR's Head SHA.

## What becomes outdated—and what depends on configuration

Not every kind of evidence behaves in the same way.

### 1. Required checks are tied to the relevant commit

A successful run for an earlier source commit should not be carried forward as proof for a later source commit. GitHub documents that required status checks must pass against the latest commit SHA. In some PR configurations, checks are evaluated against a test merge commit instead; inspect the PR checks view and the repository's required-check configuration to identify the relevant candidate. [GitHub: Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

A merge queue adds another distinction: required workflows need to support the `merge_group` event so that the queue's candidate can be tested. A green run on a normal `pull_request` event does not automatically stand in for the merge-group check. [GitHub: Events that trigger workflows](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#merge_group).

### 2. Approval behavior is policy-dependent

It is inaccurate to say that every new commit automatically invalidates every GitHub approval.

Repository administrators can configure rules such as **Dismiss stale pull request approvals when new commits are pushed** and **Require approval of the most recent reviewable push**. With stale-review dismissal enabled, an approval can be dismissed when the diff changes. With the latest-push rule, the most recent reviewable push must receive approval from someone other than the person who pushed it. These are configuration choices, not a universal rule applied identically to every repository. [GitHub: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

The practical lesson is to inspect the repository's actual branch protection or ruleset requirements and the PR's current review state. Do not infer approval validity from the presence of an old review event alone.

### 3. The base branch can move too

The PR's target branch may advance while the PR is open. If the repository requires branches to be up to date, the source branch may need to be updated and the required checks re-run. A changed merge base can also affect stale-review behavior under the applicable settings. [GitHub: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

### 4. Mergeability is not approval

A mergeability result helps describe whether GitHub sees merge conflicts, but it does not replace required checks, review policy, unresolved-conversation rules, security review, or human authorization. GitHub may also report mergeability as unknown while it calculates the result. Treat an unknown state as unresolved—not as a pass.

## The final merge verification gate

A practical gate should be short enough to repeat and strict enough to stop when evidence is missing.

![Flow diagram for refreshing a pull request, identifying SHAs, checking evidence, comparing the approved SHA, and choosing guarded merge or stop](assets/03-final-merge-gate.svg)

1. **Refresh the PR.** Fetch the current PR state immediately before the merge decision. Confirm the repository, source branch, target branch, open state and draft state.
2. **Record the current identities.** Capture the current Head SHA and Base SHA. If a merge queue is configured, identify the merge-group candidate and its checks as a separate step.
3. **Verify required checks.** Confirm every configured required check has the required successful conclusion for the commit GitHub expects. Do not substitute an earlier SHA's green result.
4. **Verify review policy.** Confirm the required approvals are present and valid under the repository's actual protection/ruleset settings. Check whether the latest reviewable push needs a separate approval and whether review conversations must be resolved.
5. **Compare the reviewed revision.** Compare the current Head SHA with the exact Head SHA the Owner reviewed. If the SHA or material diff changed after review, stop and obtain fresh review/approval as required.
6. **Check the remaining merge conditions.** Confirm the base-branch freshness requirement, known conflict-free mergeability, correct scope, and no new security, privacy, licensing or dependency concern.
7. **Use a merge-time identity guard where supported.** For a direct REST merge, GitHub's pull-request merge endpoint accepts a `sha` value: the PR head must match it or the merge is not allowed. This protects against a race in which the source branch changes between inspection and merge. It is not a substitute for checks, review policy or Owner authorization. [GitHub REST API: Merge a pull request](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request).

If the PR is configured to use a merge queue, follow the queue workflow instead of treating a direct-merge SHA guard as the queue's entire safety mechanism. The queue validates the combined candidate against the latest target branch and queued changes. [GitHub: About protected branches — merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-merge-queue).

## A copyable maintainer checklist

Before merging, confirm:

- [ ] The PR is still open, targets the intended base branch and is not a draft.
- [ ] The current Head SHA is recorded.
- [ ] The current Base SHA and any up-to-date requirement are understood.
- [ ] Required checks cover the relevant latest commit or merge-group candidate.
- [ ] Required approvals are valid under the repository's actual rules.
- [ ] Required review conversations are resolved.
- [ ] The current diff is the diff that received the necessary review.
- [ ] No new security, privacy, licensing, dependency or scope blocker is present.
- [ ] Mergeability is known and conflict-free.
- [ ] The merge operation is protected against an unexpected Head SHA change where the selected merge path supports that guard.
- [ ] The Owner has reviewed and authorized the exact PR and exact revision.

### Stop conditions

Stop and refresh the evidence if the Head SHA changed after review, a required check is missing or belongs to the wrong candidate, an approval is absent or stale under the configured policy, the base branch requires an update, mergeability is unknown or conflicting, or the reviewed diff cannot be confirmed.

A stop is not a failure of the workflow. It is the workflow protecting the decision from stale evidence.

## Verify the commit, not the memory of the PR

A reliable merge decision is not based on a PR number alone, a green indicator remembered from earlier, or a single `mergeable` value. It is based on the exact source state being merged, the current required evidence, the repository's configured policy and explicit human authority.

The Head SHA is an identity check—not a complete security guarantee. Used with fresh checks, valid reviews, policy compliance and a merge-time guard where available, it helps ensure that the decision applies to the change actually being merged.

**The principle is simple: verify the commit, not the memory of the PR.**

---

## Sources and editorial notes

- [GitHub Docs — Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)
- [GitHub Docs — About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Docs — Events that trigger workflows: merge_group](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#merge_group)
- [GitHub REST API — Merge a pull request](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request)

**Editorial review required:** confirm all documentation wording and links immediately before publication. This draft is an educational explainer, not a claim that the proposed TRTT Voyage merge gate is implemented or deployed.

**Publication status:** NOT APPROVED · **Blogger / website publication:** NOT AUTHORIZED · **Owner action:** review technical accuracy, editorial quality and visuals.
