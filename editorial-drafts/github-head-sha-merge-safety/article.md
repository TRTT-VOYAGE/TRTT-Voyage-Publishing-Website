# GitHub Pull Request Safety: Verify the Final Head SHA

> **Editorial status: DRAFT — awaiting Owner approval. Not approved for publication.**

A pull request can look ready to merge—and then change.

A reviewer may have inspected the proposed changes. Continuous integration (CI) may have passed. The pull request may show an approval. But if another commit is pushed to the source branch, the pull request's Head SHA changes.

The PR number stays the same. The proposed code may not.

That is why the final merge decision must be based on the exact revision being merged, together with the current checks, reviews and repository rules. A green check or approval remembered from an earlier revision is not enough.

This guide explains the key GitHub commit identities, what can become outdated, and a practical verification process to follow before merging.

## A pull request is a moving proposal

A pull request is a discussion and review process around proposed changes. It is not a frozen snapshot: new commits can be pushed to its source branch while the PR remains open.

For example, a reviewer may inspect `HEAD_A`. Later, another commit moves the branch to `HEAD_B`. The pull request number has not changed, but the revision under consideration has.

A successful check for an earlier commit does not prove that a later commit passed the same check. GitHub's required-status-check guidance explains that required checks must succeed for the relevant latest commit SHA; depending on the workflow and configuration, the relevant candidate may be a head commit or a test merge commit. [GitHub Docs: Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

![Diagram showing a GitHub pull request moving from HEAD_A to HEAD_B, with earlier evidence attached to HEAD_A and a fresh verification gate for HEAD_B](assets/01-sha-movement.svg)

*Figure 1. When the source branch advances from HEAD_A to HEAD_B, verify that the evidence used for the merge decision applies to the current revision.*

The useful question is not simply, “Is this PR green?” It is: “Which exact revision did each check and review cover—and is that still the revision we intend to merge?”

## Five identities that should not be confused

A safe merge review starts by understanding what each identifier represents.

| Identity | What it identifies | What it does not prove |
|---|---|---|
| **PR number** | The pull-request conversation and review history | That the proposed diff has stayed unchanged |
| **Head SHA** | The current tip commit of the PR source branch | That required checks or approvals are valid |
| **Base SHA** | The target-branch commit observed in the PR snapshot | That the target branch will not move again |
| **Merge-group candidate SHA** | A temporary combined candidate tested by a merge queue, when one is used | That a direct merge has occurred |
| **Merge commit SHA** | The resulting commit created by a merge strategy, where applicable | Which earlier checks or approvals were valid |

![Diagram explaining five GitHub pull request identities: PR number, Head SHA, Base SHA, merge-group candidate SHA and merge commit SHA](assets/02-five-identities.svg)

*Figure 2. These identifiers serve different purposes: the PR tracks the conversation, the Head and Base SHAs identify revisions, a merge queue may test a combined candidate, and the merge commit records the result.*

The PR number helps people find the discussion. The Head SHA identifies the proposed source revision. The Base SHA identifies the target revision observed at that point. If a merge queue is enabled, GitHub can create a temporary merge-group candidate that combines the proposed changes with the latest target branch and other queued changes. The merge commit SHA identifies the resulting commit after a merge strategy completes.

These identifiers are related, but they are not interchangeable.

## What can become outdated—and what depends on configuration

Not all merge evidence behaves in the same way. The repository's rules and workflow configuration matter.

### 1. Required checks must cover the relevant revision

Do not treat a successful run for an earlier source commit as proof that a later commit passed. Confirm that the required checks succeeded for the commit GitHub expects under the repository's configuration. [GitHub Docs: Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).

A merge queue adds a separate requirement: workflows that must validate queued changes need to support the `merge_group` event. A successful `pull_request` workflow run does not automatically replace a required check for the merge-group candidate. [GitHub Docs: Events that trigger workflows — merge_group](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#merge_group).

### 2. Approval behavior depends on repository policy

It is not accurate to say that every new commit automatically invalidates every GitHub approval.

Repository administrators can enable rules such as **Dismiss stale pull request approvals when new commits are pushed** and **Require approval of the most recent reviewable push**. Those settings affect whether an earlier approval remains sufficient. Their behavior depends on the repository's branch protection or ruleset configuration. [GitHub Docs: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

Check the actual rules and the current review state. Do not assume that an old approval is either always valid or always invalid.

### 3. The base branch can move too

The target branch may advance while a pull request is open. If the repository requires branches to be up to date before merging, the source branch may need to be updated and the required checks run again. A changed merge base can also matter under the repository's configured review rules. [GitHub Docs: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

### 4. Mergeability is not merge authorization

GitHub's mergeability information can help identify merge conflicts, but it does not replace required checks, review rules, resolved-conversation requirements, security review or human authorization. Mergeability can also be temporarily unknown while GitHub calculates it. Treat an unknown result as unresolved—not as a pass.

## The final Head SHA verification process

A useful final check should be repeatable and should stop when evidence is missing.

![Flowchart showing the final GitHub pull request verification process: refresh the PR, identify current SHAs, verify checks and reviews, compare the approved SHA, then guarded merge or stop](assets/03-final-merge-gate.svg)

*Figure 3. Refresh the pull request, verify the current revision and all required evidence, then proceed only when the reviewed SHA still matches.*

1. **Refresh the pull request.** Re-fetch its current state immediately before the merge decision. Confirm the repository, source branch, target branch, open state and draft state.
2. **Record the current identities.** Capture the current Head SHA and Base SHA. If a merge queue is enabled, identify its merge-group candidate and required checks separately.
3. **Verify required checks.** Confirm that each required check has the required successful result for the relevant commit or merge-group candidate. Do not reuse a green result from an earlier SHA.
4. **Verify review requirements.** Confirm that the necessary approvals remain valid under the repository's actual rules. Check any latest-push approval requirement and whether review conversations must be resolved.
5. **Compare the reviewed revision.** Compare the current Head SHA with the exact SHA that received the Owner's review. If the SHA or material diff changed after review, stop and obtain fresh review and approval as required.
6. **Check the remaining merge conditions.** Confirm any base-branch freshness requirement, known conflict-free mergeability, correct scope, and the absence of new security, privacy, licensing or dependency concerns.
7. **Use a merge-time SHA guard where supported.** For a direct REST API merge, GitHub accepts an expected `sha` value. If the PR's Head SHA no longer matches that value, GitHub rejects the merge. This protects against a branch update between inspection and merge; it does not replace required checks, reviews or Owner authorization. [GitHub REST API: Merge a pull request](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request).

If the repository uses a merge queue, follow the queue's candidate-validation process. Do not treat the direct-merge SHA guard as a substitute for merge-queue requirements. [GitHub Docs: About protected branches — merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-merge-queue).

## A practical pre-merge checklist

Before merging, confirm:

- [ ] The PR is open, targets the intended base branch and is not a draft.
- [ ] The current Head SHA is recorded.
- [ ] The current Base SHA and any up-to-date requirement are understood.
- [ ] Required checks cover the relevant latest commit or merge-group candidate.
- [ ] Required approvals are valid under the repository's configured rules.
- [ ] Required review conversations are resolved.
- [ ] The current diff is the diff that received the necessary review.
- [ ] No new security, privacy, licensing, dependency or scope blocker has appeared.
- [ ] Mergeability is known and conflict-free.
- [ ] The selected merge path protects against an unexpected Head SHA change where supported.
- [ ] The Owner has reviewed and authorized the exact PR revision.

### When to stop

Stop and refresh the evidence if the Head SHA changed after review, a required check is missing or belongs to the wrong candidate, an approval is absent or invalid under the configured policy, the base branch requires an update, mergeability is unknown or conflicting, or the reviewed diff cannot be confirmed.

Stopping is not a workflow failure. It is a control that prevents a merge decision from relying on stale or incomplete evidence.

## Verify the commit, not the memory of the PR

A reliable merge decision is not based on a PR number alone, an earlier green indicator or a single `mergeable` value. It is based on the exact source revision being merged, the current required evidence, the repository's configured policy and explicit human authority.

The Head SHA is an identity check—not a complete security guarantee. Combined with fresh checks, valid reviews, policy compliance and a merge-time guard where available, it helps ensure that the decision applies to the change actually being merged.

**The principle is simple: verify the commit, not the memory of the PR.**

---

## Primary sources

- [GitHub Docs — Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)
- [GitHub Docs — About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Docs — Events that trigger workflows: merge_group](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#merge_group)
- [GitHub REST API — Merge a pull request](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request)

**Editorial note:** This is an educational draft, not a claim that the proposed TRTT Voyage merge gate is implemented or deployed. Recheck source wording and links before publication.

**Publication status:** NOT APPROVED · **Blogger / website publication:** NOT AUTHORIZED · **Owner action:** review and approve the article before publication.
