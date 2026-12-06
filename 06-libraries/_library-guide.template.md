---
doc: library-guide-template
kind: template
copy-to: none (used to write new guides in 06-libraries/)
read-when: adding a guide for a library that has none yet
---

<!--
HOW TO USE
- One guide per library (or per tightly-coupled set, e.g. "email" = nodemailer + React Email + Mailpit).
- File: 06-libraries/<kebab-name>.md. In a project it's copied to docs/guidelines/libraries/<kebab-name>.md.
- Write for an agent that knows the library in general but not OUR way of using it. Don't re-teach the
  library's docs; record our decisions, our file locations, our patterns, and the traps.
- Never pin versions. Write for the latest stable major and say so in "Version notes" if an API changed
  between majors.
- Keep it under ~250 lines. Code samples short and real (they must compile in our structure).
-->

---
doc: <kebab-name>
kind: rules
copy-to: docs/guidelines/libraries/<kebab-name>.md
applies-to: <apps/api | apps/web | packages/contracts>
read-when: <the moments an agent needs this: "adding an entity, writing a query, creating a migration">
---

# <Library name>

<One or two sentences: what we use it for, and the one rule that matters most.>

## 1. Decisions

| Topic | Our choice |
|---|---|
| <e.g. Migrations> | <e.g. generated, then reviewed by hand; never `synchronize`> |

## 2. Setup

<Packages (no versions), where the module/client is created, config namespace and env vars it reads.>

## 3. Where code lives

```
<paths in our structure, with one-line purpose>
```

## 4. Patterns

### 4.1 <Most common task>
```ts
// short, real example in our structure
```

### 4.2 <Next task>

## 5. Rules

- <Do / don't, each with the reason when it isn't obvious.>

## 6. Testing

<How code using this library is tested: real vs fake, helpers, what to assert.>

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| <…> | <…> | <…> |

## 8. Version notes

<API differences between majors that commonly trip up generated code; "none" if not relevant.>
