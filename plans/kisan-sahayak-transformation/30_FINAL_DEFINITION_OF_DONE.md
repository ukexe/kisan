# 30 Final Definition Of Done

## Product Definition Of Done

- [ ] Problem understood in 10 seconds.
- [ ] PM-KISAN context understandable without prior knowledge.
- [ ] Product solves one problem: expected installment not received.
- [ ] Primary persona is farmer/family helper.
- [ ] Consumer path is primary; dashboards are hidden/internal.
- [ ] Magic moment works: one complaint becomes two recovery cards.
- [ ] SMS entry works.
- [ ] Mobile recovery page works.
- [ ] `KS-42` complete path works.
- [ ] `KS-93` fallback packet works.
- [ ] No terminal, database, API client, or devtools needed by judge.

## Workflow Done

- [ ] Creating SMS session alone does not diagnose.
- [ ] First message triggers diagnosis.
- [ ] `PMK-F001` and `PMK-F003` remain separate internally.
- [ ] Primary UI hides raw IDs by default.
- [ ] `DONE` asks for confirmation.
- [ ] `YES` marks user self-report only.
- [ ] `CHECK` or explicit recheck applies mocked update.
- [ ] eKYC recheck does not clear bank blocker.
- [ ] bank recheck does not imply real bank/NPCI access.
- [ ] Synthetic payment outcome is labelled as synthetic.
- [ ] Packet fallback is draft-only and not filed.

## Safety Done

- [ ] Database credential rotated and Hyperdrive verified.
- [ ] Public runs scoped so visitors cannot mutate each other.
- [ ] Consumer app does not fetch global case list or dashboard.
- [ ] Real identifier patterns blocked.
- [ ] Unmatched name/address/village freeform text not returned in public projections.
- [ ] No government endpoints in active code/config.
- [ ] Future endpoints refuse.
- [ ] Packet filing impossible.
- [ ] No official logos or endorsement claims.
- [ ] No payment guarantee.
- [ ] No eligibility decision.
- [ ] No live grievance filing.

## AI Done

- [ ] Deterministic fallback remains complete.
- [ ] Control commands bypass OpenAI.
- [ ] Ambiguous safe text can be classified or falls back to menu.
- [ ] OpenAI output cannot add/remove blockers.
- [ ] Forbidden official/payment/eligibility claims are blocked.
- [ ] Live OpenAI path validated, or submission states fallback-only honestly.
- [ ] Codex/OpenAI contribution documented honestly.

## UX Done

- [ ] Public site explains PM-KISAN in first viewport.
- [ ] `/app` starts with message/disclosure, not fixture rail.
- [ ] Action card answers what/why/who/what to ask/what to carry/what not to share/what next.
- [ ] Dashboard links absent from consumer shell.
- [ ] Reviewer mode exists or instructions are clear.
- [ ] `/case/:alias/sms` and `/packet` are focused or removed.
- [ ] Invalid case shows not-found/recovery state.
- [ ] Maharashtra warning shown if fixture appears.
- [ ] Core text/touch targets are mobile-appropriate.
- [ ] Reduced motion preserved.

## Performance Done

- [ ] Primary control ready within two seconds target.
- [ ] Initial compressed assets not meaningfully worse than current baseline without reason.
- [ ] No global dashboard/case bootstrap on consumer route.
- [ ] No decorative continuous animations in primary flow.
- [ ] No horizontal overflow at 360px.
- [ ] LCP/INP/CLS budget documented.

## Testing Done

- [ ] Unit tests updated for `CHECK` and self-report/recheck split.
- [ ] Service tests prove first-message causality.
- [ ] API tests prove run scoping.
- [ ] Safety tests cover unmatched PII-risk text.
- [ ] AI tests cover control-command bypass and output firewall.
- [ ] Desktop E2E passes.
- [ ] Mobile 360px E2E passes.
- [ ] Packet fallback E2E passes.
- [ ] Accessibility checks include dynamic case state.
- [ ] Deployed smoke checklist passes.
- [ ] CI green at final commit.

## Documentation Done

- [ ] `SUBMISSION.md` complete.
- [ ] Reviewer access/no-login credentials documented.
- [ ] Demo video link or placeholder completed for submission.
- [ ] Brief/FAQ archive added or provenance limitation stated.
- [ ] `README.md` updated.
- [ ] `DEMO.md` updated.
- [ ] `HACKATHON_COMPLIANCE.md` updated.
- [ ] `AI_BUILD_LOG.md` updated.
- [ ] Limitations explicit.
- [ ] Validation results commit-bound.

## Final Submission Done

- [ ] Live URL works.
- [ ] Source repo public.
- [ ] Demo video recorded.
- [ ] Write-up complete.
- [ ] Reviewer instructions complete.
- [ ] No secrets in source.
- [ ] No real data in demo.
- [ ] No admin route required for judge.
- [ ] Three-minute script rehearsed twice.
- [ ] Fallback script rehearsed once.

