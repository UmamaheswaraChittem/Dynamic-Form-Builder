# Dynamic Form Client

Responsive **Next.js + TypeScript** app that renders a **JSON-driven dynamic
form** using **Material UI** and **React Hook Form** + **Zod**. Part of the
[microservice-assignment](../README.md) monorepo.

- **Port**: `3000`
- **URL**: http://localhost:3000

## Run

```bash
npm install
npm run dev          # http://localhost:3000
# or
npm run build && npm run start
```

## What it demonstrates

- A signup form generated **entirely from JSON** (`src/data/formSchema.ts`):
  Full Name, Email, Gender (LIST), Love React? (RADIO).
- **`fieldType`-driven rendering**: `TEXT` → text input, `LIST` → dropdown,
  `RADIO` → radio group. Each reuses shared props (label, defaultValue,
  required, options).
- A **Schema Designer** panel to edit the schema live — flip a field from
  `LIST` to `RADIO`, rename labels, toggle required, edit options — and the
  form re-renders instantly.
- **Validation** rebuilt from the schema on every change (required, min/max
  length, email format, valid option).
- **localStorage persistence** for both the schema and submitted entries.

## Key files

| File | Responsibility |
|------|----------------|
| `src/data/formSchema.ts` | Default JSON schema (from the assignment) |
| `src/types/field.ts` | Field schema types |
| `src/components/DynamicField.tsx` | Renders one field by `fieldType` |
| `src/components/DynamicForm.tsx` | Assembles fields + RHF + Zod |
| `src/components/SchemaDesigner.tsx` | Live schema editor |
| `src/lib/formUtils.ts` | Default values + dynamic Zod schema builder |
| `src/lib/useLocalStorage.ts` | SSR-safe localStorage hook |
| `src/theme/ThemeRegistry.tsx` | MUI theme + App Router cache provider |
