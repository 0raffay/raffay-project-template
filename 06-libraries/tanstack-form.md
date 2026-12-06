---
doc: tanstack-form
kind: rules
copy-to: docs/guidelines/libraries/tanstack-form.md
applies-to: apps/web
read-when: building or changing a form
---

# TanStack Form

Every form uses **TanStack Form** with the **contract Zod schema** as its validator and our shared field
components (built on shadcn) via `createFormHook`. Server validation errors land on the same fields.
No other form library, no hand-rolled `useState` forms beyond a single search box.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Setup | `createFormHook` → `useAppForm` + `withForm` in `src/components/form/` with our field and form components |
| Validation | contract schema (Standard Schema) at `onBlur` + `onSubmit`; re-validate `onChange` after the first submit attempt |
| Values type | `z.input<typeof schema>` for `defaultValues` (schemas with defaults/coercion differ in input/output) |
| Submit | `onSubmit` calls `mutation.mutateAsync(value)`; server errors mapped with `applyApiErrors` |
| UI | shadcn `Field`, `FieldLabel`, `FieldDescription`, `FieldError` + inputs, per DESIGN.md form specs |
| Errors shown | after the field is touched or after a submit attempt; first invalid field focused on submit |

## 2. Shared pieces (`src/components/form/`)

```
form-context.ts        createFormHookContexts() → fieldContext, formContext, useFieldContext, useFormContext
app-form.ts            createFormHook({ fieldComponents, formComponents }) → useAppForm, withForm
fields/text-field.tsx, textarea-field.tsx, select-field.tsx, checkbox-field.tsx, switch-field.tsx,
       date-field.tsx, phone-field.tsx, money-field.tsx, combobox-field.tsx, file-field.tsx
submit-button.tsx      disabled while submitting/invalid-after-submit, shows pending state
form-alert.tsx         form-level error (409/422) above the actions
apply-api-errors.ts    maps ApiError details[] onto fields, returns the form-level message
```

```tsx
// fields/text-field.tsx
export function TextField({ label, description, ...props }: TextFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (s) => s.meta.errors);
  const showError = field.state.meta.isTouched || field.form.state.submissionAttempts > 0;
  return (
    <Field data-invalid={showError && errors.length > 0}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input id={field.name} name={field.name} value={field.state.value ?? ''}
             onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur}
             aria-invalid={showError && errors.length > 0} {...props} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {showError && <FieldError errors={errors} />}
    </Field>
  );
}
```

## 3. A form

```tsx
// features/leads/components/create-lead-form.tsx
export function CreateLeadForm({ onCreated }: { onCreated: (lead: Lead) => void }) {
  const createLead = useCreateLead();          // meta: { errorHandled: true }
  const [formError, setFormError] = useState<string | null>(null);

  const form = useAppForm({
    defaultValues: { name: '', phone: '', source: null } satisfies z.input<typeof createLeadSchema>,
    validators: { onBlur: createLeadSchema, onSubmit: createLeadSchema },
    onSubmit: async ({ value, formApi }) => {
      setFormError(null);
      try {
        onCreated(await createLead.mutateAsync(createLeadSchema.parse(value)));
      } catch (error) {
        setFormError(applyApiErrors(formApi, error));
      }
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); void form.handleSubmit(); }} noValidate>
      <form.AppField name="name">{(f) => <f.TextField label="Name" autoComplete="name" />}</form.AppField>
      <form.AppField name="phone">{(f) => <f.PhoneField label="Phone" />}</form.AppField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <form.AppForm><form.SubmitButton>Create lead</form.SubmitButton></form.AppForm>
    </form>
  );
}
```
- Edit forms: `defaultValues` from the query data (loaded before the form renders), plus `version` when the
  resource uses optimistic concurrency. On `VERSION_CONFLICT`, the form alert offers "Reload".
- Large forms split into sections with `withForm` components. Multi-step forms keep one form instance and
  validate the current step's fields before moving on.
- Unsaved changes: `useBlocker` (router) when `form.state.isDirty` on full-page forms.

## 4. Server errors

```ts
// apply-api-errors.ts
export function applyApiErrors(form: AnyFormApi, error: unknown): string | null {
  if (!isApiError(error)) return errorMessage(error);
  if (error.code === 'VALIDATION_FAILED' && error.details?.length) {
    for (const d of error.details) {
      form.setFieldMeta(toFieldName(d.path), (m) => ({ ...m, isTouched: true, errorMap: { ...m.errorMap, onServer: d.message } }));
    }
    focusFirstInvalid(form);
    return null;
  }
  return errorMessage(error);                 // 409 / 422 / other → form-level alert
}
```
`toFieldName` converts contract paths (`items.0.name`) to form names (`items[0].name`).

## 5. Rules

- The validator is the **contract schema**, not a copy. Form-only rules (confirm password) extend it in
  the feature: `createLeadSchema.extend({...}).refine(...)`.
- Labels on every field (visible, or `sr-only` when the design hides them). Help text for format rules.
- Submit button text is the action ("Create lead"), not "Submit". Disabled only while submitting.
- Don't disable the submit button for an invalid form before the first attempt: let submit show the errors.
- Never put server data in form state and sync it back. The form owns its draft; the cache owns saved data.

## 6. Testing

Component tests with `user-event`: required/format errors appear after blur and on submit, the request body
sent (MSW) matches the contract input, a server `400` puts its message on the right field, a `422` shows
the form alert, input is kept after an error.

## 7. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Type error on `defaultValues` | used `z.infer` (output) for a schema with defaults/coercion | `z.input<typeof schema>` |
| Errors show while typing the first time | `onChange` validator from the start | `onBlur` + `onSubmit`, `onChange` after first attempt |
| Server error never clears | `onServer` error stays in `errorMap` | clear it in the field's `onChange` (the shared field components do) |
| Number inputs submit strings | raw `<input type="number">` value | `MoneyField` / number field converts, or schema `z.coerce.number()` |
| Nested array errors not shown | path format mismatch | `toFieldName()` |

## 8. Version notes

TanStack Form v1: Standard Schema validators (pass the Zod schema directly; no adapter package),
`createFormHook` / `createFormHookContexts` for app-wide field components, `form.AppField` / `form.AppForm`.
