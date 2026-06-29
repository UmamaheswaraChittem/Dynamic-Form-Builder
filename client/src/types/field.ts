/**
 * Field schema types.
 *
 * The entire form is driven by an array of FieldSchema objects (see
 * `src/data/formSchema.ts`). Changing a field's `fieldType` (TEXT | LIST |
 * RADIO) at the schema level re-renders it as a different MUI component while
 * preserving its shared props (label, defaultValue, required, etc).
 */
export type FieldType = 'TEXT' | 'LIST' | 'RADIO';

export interface FieldSchema {
  /** Stable identifier; also used as the react-hook-form field name. */
  id: number;
  /** Label shown to the user. */
  name: string;
  fieldType: FieldType;
  /** Whether the field must be filled. */
  required: boolean;
  /** Default value. For LIST/RADIO this is a 1-based index into the options. */
  defaultValue?: string;

  // TEXT-specific constraints
  minLength?: number;
  maxLength?: number;

  // LIST / RADIO options
  listOfValues1?: string[];
}

export interface FormSchema {
  data: FieldSchema[];
}
