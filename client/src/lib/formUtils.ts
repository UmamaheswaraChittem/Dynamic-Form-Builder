import { z } from 'zod';
import { FieldSchema } from '@/types/field';

/**
 * react-hook-form addresses fields by string name. We key everything by the
 * field id so renames of `name` (the label) never break the form state.
 */
export const fieldKey = (field: FieldSchema): string => `field_${field.id}`;

/** Heuristic: treat a TEXT field whose label mentions "email" as an email input. */
export const isEmailField = (field: FieldSchema): boolean =>
  field.fieldType === 'TEXT' && /e-?mail/i.test(field.name);

/**
 * Resolve the initial value for a field.
 * - TEXT: the raw defaultValue string.
 * - LIST / RADIO: defaultValue is a 1-based index into listOfValues1, so we
 *   resolve it to the actual option string (falling back to "" if invalid).
 */
export function resolveDefaultValue(field: FieldSchema): string {
  if (field.fieldType === 'TEXT') {
    return field.defaultValue ?? '';
  }
  const options = field.listOfValues1 ?? [];
  const index = Number(field.defaultValue) - 1;
  return options[index] ?? '';
}

/** Build the { field_1: "John Doe", ... } default-values object for RHF. */
export function buildDefaultValues(
  fields: FieldSchema[],
): Record<string, string> {
  return fields.reduce<Record<string, string>>((acc, field) => {
    acc[fieldKey(field)] = resolveDefaultValue(field);
    return acc;
  }, {});
}

/**
 * Build a Zod object schema from the field definitions. This runs on every
 * schema change, so validation always matches the current field config:
 *  - required vs optional
 *  - TEXT min/max length
 *  - email format for email-like text fields
 *  - LIST/RADIO must be one of the provided options
 */
export function buildZodSchema(fields: FieldSchema[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    const key = fieldKey(field);
    let validator: z.ZodTypeAny;

    if (field.fieldType === 'TEXT') {
      let str = z.string();

      if (isEmailField(field)) {
        str = str.email('Please enter a valid email address');
      }
      if (field.minLength != null) {
        str = str.min(
          field.required ? Math.max(1, field.minLength) : field.minLength,
          `Must be at least ${field.minLength} character(s)`,
        );
      }
      if (field.maxLength != null) {
        str = str.max(
          field.maxLength,
          `Must be at most ${field.maxLength} character(s)`,
        );
      }

      if (field.required) {
        // A required string must be non-empty even if minLength is unset.
        validator = str.min(1, `${field.name} is required`);
      } else {
        validator = str.optional().or(z.literal(''));
      }
    } else {
      // LIST or RADIO — value must be one of the options.
      const options = field.listOfValues1 ?? [];
      const base = z.string();
      validator = field.required
        ? base.min(1, `Please select ${field.name}`).refine(
            (v) => options.includes(v),
            'Please select a valid option',
          )
        : base.optional().or(z.literal(''));
    }

    shape[key] = validator;
  }

  return z.object(shape);
}
