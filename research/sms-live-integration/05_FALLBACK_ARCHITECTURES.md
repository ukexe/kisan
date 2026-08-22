# SMS fallback architectures

Research date: 2026-08-22

## Selection

Primary fallback:

> The existing web simulator, rebuilt as a believable natural-language conversation and backed by the same production-shaped provider port, webhook normalization, intent, rules, workflow, persistence, and browser event model.

Hardware is not the primary fallback.

## Fallback A — MockSmsProvider

```text
browser phone UI
  -> POST normalized simulator message
  -> Cloudflare Worker
  -> shared conversation service
  -> bounded AI interpretation
  -> deterministic synthetic workflow
  -> MockSmsProvider
  -> browser phone UI + recovery plan
```

Benefits:

- no telecom account dependency;
- deterministic and repeatable;
- exercises the actual application backend;
- preserves YES/self-report and CHECK/recheck truthfulness;
- supports English and Hinglish;
- can demonstrate provider delivery failure without fabricating success;
- makes the live adapter a configuration change rather than a rewrite.

Non-negotiable label:

> SYNTHETIC DEMO — no phone SMS was sent

## Fallback B — Infobip after provider approval

Use when Infobip can allocate an India short code or when an inbound-only long code plus a separately labelled DLT outbound thread is acceptable.

This is a provider substitution only. It does not change the workflow or UI.

## Fallback C — Android phone/SIM bridge

Concept:

```text
citizen handset
  -> SMS
  -> dedicated Android bridge handset with SIM
  -> local SMS-receiver application
  -> HTTPS callback to Cloudflare Worker
  -> response API
  -> Android bridge sends reply SMS through its SIM
```

Potential benefit:

- a real Indian SIM and normal mobile number;
- avoids waiting for a virtual inbound-number product.

Critical risks:

- modern Android SMS permissions are restricted and sensitive;
- a custom app normally must become the default SMS handler for broad SMS access;
- Play Store policy limits SMS/Call Log permissions, so side-loading and device control are likely;
- OEM battery optimization can stop background processing;
- dual-SIM routing can select the wrong subscription;
- device network loss breaks the webhook;
- outgoing SMS may require user confirmation or hit carrier/device limits;
- no provider-grade delivery receipt or retry contract;
- the bridge handset and SIM become a single point of failure;
- exposing an ordinary SIM as an automated business sender may still raise operator/commercial-messaging obligations;
- secure remote command, replay protection, device theft, and secret storage become new engineering work.

Verdict:

> Only use an Android bridge for an explicitly private, device-controlled proof after telecom/legal review. It is less reliable than the polished simulator and should not be introduced days before judging.

## Fallback D — GSM modem

Concept:

```text
USB GSM/LTE modem + SIM
  -> local laptop/Raspberry Pi daemon
  -> AT commands for receive/send
  -> authenticated HTTPS callback to Worker
```

Risks:

- modem/driver compatibility on Windows;
- serial-port contention and encoding issues;
- SIM/network registration delays;
- multipart and Unicode handling;
- duplicate URCs and incomplete delivery reports;
- laptop power/sleep dependence;
- local bridge must be internet reachable outbound;
- ordinary-SIM automation/commercial-use questions remain;
- hardware procurement and rehearsal overhead.

Verdict:

> Appropriate for a later lab prototype, not the primary hackathon path.

## Fallback E — QR-assisted smartphone web handoff

Concept:

- desktop shows a QR code;
- judge opens a signed, expiring mobile web conversation;
- phone sends the message over HTTPS;
- desktop mirror updates through the real backend;
- phone receives the web response.

Benefits:

- uses the judge's real phone;
- exercises live browser synchronization;
- requires no telecom provider.

Limit:

- it is not SMS.

Required label:

> SYNTHETIC SMS BRIDGE — sent over secure web, not the mobile SMS network

Use only if the judge benefits from holding a phone and the distinction is made explicit.

## Reliability order

1. Polished server-backed simulator.
2. Provisioned Sinch extended short code that has passed repeated real-phone tests.
3. QR-assisted mobile web bridge with an explicit synthetic label.
4. Android/SIM bridge after dedicated rehearsal and review.
5. GSM modem.

This order intentionally prioritizes an honest working product over an unstable claim of live SMS.
