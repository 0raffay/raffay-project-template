---
doc: email
kind: rules
copy-to: docs/guidelines/libraries/email.md
applies-to: apps/api
read-when: adding or changing an email, or changing mail setup
---

# Email (nodemailer + React Email + Mailpit)

Transactional email only (verification, invites, password reset, notifications the product sends).
Templates are **React Email** components, sent over **SMTP with nodemailer**, always from a **job**.
Locally everything lands in **Mailpit** (http://localhost:8025); nothing reaches a real inbox.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Transport | SMTP via `nodemailer` (works with any provider: SES, Postmark, Resend, Mailgun, Brevo…). Provider-specific SDK only if the specs need a feature SMTP can't do |
| Templates | `@react-email/components`, rendered with `@react-email/render` (HTML + plain text) |
| Local | Mailpit in `docker-compose.yml` (SMTP 1025, UI/API 8025) |
| Sending | always through the `mail` queue (`MailService.send` enqueues; `MailProcessor` renders + sends) |
| From | `MAIL_FROM` (`"<Product> <no-reply@domain>"`). Reply-To: the org's contact email when the email is on an org's behalf |
| Marketing / bulk | out of scope; use a dedicated email marketing tool |
| Deliverability | SPF, DKIM, DMARC set for the sending domain before go-live (`09-deployment/`) |

## 2. Where code lives

```
src/providers/mail/
├── mail.module.ts
├── mail.service.ts           send({ to, template, props, orgId?, replyTo? }) → enqueue
├── mail.processor.ts         render + transport.sendMail; retries per bullmq.md
├── mail.transport.ts         nodemailer transport from mail.config (SMTP_*)
├── fake-mail.transport.ts    records sent mails (tests)
└── templates/
    ├── index.ts              TEMPLATES registry: name → { component, subject(props), propsSchema }
    ├── components/           layout.tsx (logo, footer, tokens), button.tsx, …
    └── <template-name>.tsx   verify-email.tsx, member-invite.tsx, booking-confirmation.tsx …
```
The api tsconfig needs `"jsx": "react-jsx"` for the templates folder.

## 3. A template

```tsx
// templates/member-invite.tsx
export const memberInvitePropsSchema = z.object({
  orgName: z.string(), inviterName: z.string(), acceptUrl: z.url(),
});
type Props = z.infer<typeof memberInvitePropsSchema>;

export default function MemberInvite({ orgName, inviterName, acceptUrl }: Props) {
  return (
    <EmailLayout preview={`${inviterName} invited you to ${orgName}`}>
      <Heading>Join {orgName}</Heading>
      <Text>{inviterName} invited you to work together in {orgName}.</Text>
      <EmailButton href={acceptUrl}>Accept invite</EmailButton>
      <Text className="muted">This link expires in 7 days.</Text>
    </EmailLayout>
  );
}
```
```ts
// templates/index.ts
export const TEMPLATES = {
  'member-invite': { component: MemberInvite, propsSchema: memberInvitePropsSchema,
                     subject: (p: MemberInviteProps) => `${p.inviterName} invited you to ${p.orgName}` },
  …
} as const;
export type TemplateName = keyof typeof TEMPLATES;
```
`MailService.send` is typed by `TemplateName` → props, so a wrong prop is a type error.

## 4. Design

- `EmailLayout` uses DESIGN.md colors and type as **inline values** generated from the tokens (emails can't
  use CSS variables). Light theme only; test that it doesn't break in dark-mode clients.
- Width 600px, one column, system font stack, one primary button, plain-text fallback.
- Copy follows DESIGN.md voice. Every email says why the user got it and what to do next.
- Links are absolute (`WEB_URL`), and tokens in links are single-use and expire (`auth-security.md`).

## 5. Rules

- Never send inline in a request. Never send to addresses typed in by a user without a reason in the flow
  (invites, verification), and rate-limit those endpoints.
- Props carry what the email shows. Don't pass whole entities. No secrets except one-time link tokens.
- Logs record template, recipient **user id** (or a hash), message id. Never the full address or body.
- Every email is listed in the feature's §7 Emails & notifications.
- Dev preview: `pnpm --filter @<project>/api email:dev` (React Email preview server on the templates folder).

## 6. Testing

- Unit: render each template with sample props (snapshot-free: assert key text and the link).
- e2e: the fake transport (or the fake `MailService`) records sends → assert template + recipient + link.
- Playwright: read verification/invite emails from the **Mailpit API** (`GET /api/v1/messages`).

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Styles missing in Gmail/Outlook | CSS classes / variables | React Email components + inline token values |
| Emails go to spam in production | missing SPF/DKIM/DMARC, `MAIL_FROM` domain mismatch | set DNS records; send from the verified domain |
| Duplicate emails | job retried after sending | idempotency check in the processor (`…SentAt` field) |
| `render` returns a Promise | newer `@react-email/render` is async | `await render(...)` |
