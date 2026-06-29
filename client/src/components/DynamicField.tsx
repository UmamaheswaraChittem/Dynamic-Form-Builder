'use client';

import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
} from '@mui/material';
import { Control, Controller, FieldErrors } from 'react-hook-form';
import { FieldSchema } from '@/types/field';
import { fieldKey, isEmailField } from '@/lib/formUtils';

interface DynamicFieldProps {
  field: FieldSchema;
  control: Control<Record<string, string>>;
  errors: FieldErrors<Record<string, string>>;
}

/**
 * Renders a single form field according to its `fieldType`.
 *
 * This is the component that satisfies the core requirement: switching
 * `fieldType` between TEXT, LIST and RADIO swaps the rendered MUI component
 * while reusing the shared props (label, required, defaultValue, options).
 * A react-hook-form <Controller> wires each variant to the same form state.
 */
export default function DynamicField({
  field,
  control,
  errors,
}: DynamicFieldProps) {
  const key = fieldKey(field);
  const error = errors[key];
  const helperText = (error?.message as string) ?? ' ';
  const label = field.required ? `${field.name} *` : field.name;
  const options = field.listOfValues1 ?? [];

  return (
    <Controller
      name={key}
      control={control}
      render={({ field: rhf }) => {
        switch (field.fieldType) {
          /* ---------------------------------------------------------- LIST */
          case 'LIST':
            return (
              <TextField
                {...rhf}
                select
                fullWidth
                label={label}
                error={!!error}
                helperText={helperText}
              >
                <MenuItem value="">
                  <em>— Select —</em>
                </MenuItem>
                {options.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            );

          /* --------------------------------------------------------- RADIO */
          case 'RADIO':
            return (
              <FormControl error={!!error} component="fieldset" fullWidth>
                <FormLabel component="legend">{label}</FormLabel>
                <RadioGroup
                  {...rhf}
                  row
                  value={rhf.value ?? ''}
                  onChange={(e) => rhf.onChange(e.target.value)}
                >
                  {options.map((opt) => (
                    <FormControlLabel
                      key={opt}
                      value={opt}
                      control={<Radio />}
                      label={opt}
                    />
                  ))}
                </RadioGroup>
                <FormHelperText>{helperText}</FormHelperText>
              </FormControl>
            );

          /* ---------------------------------------------------------- TEXT */
          case 'TEXT':
          default:
            return (
              <TextField
                {...rhf}
                fullWidth
                label={label}
                type={isEmailField(field) ? 'email' : 'text'}
                placeholder={field.defaultValue}
                error={!!error}
                helperText={helperText}
                inputProps={{
                  minLength: field.minLength,
                  maxLength: field.maxLength,
                }}
              />
            );
        }
      }}
    />
  );
}
