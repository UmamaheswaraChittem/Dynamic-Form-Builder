'use client';

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Stack } from '@mui/material';
import { FieldSchema } from '@/types/field';
import { buildDefaultValues, buildZodSchema } from '@/lib/formUtils';
import DynamicField from './DynamicField';

interface DynamicFormProps {
  fields: FieldSchema[];
  onSubmit: (values: Record<string, string>) => void;
}

/**
 * Builds a fully dynamic form from the field schema:
 *  - Zod validation schema is rebuilt whenever the fields change.
 *  - Default values are derived from each field's defaultValue.
 *  - The form re-initialises (via reset) when the schema changes so adding,
 *    removing or retyping fields stays in sync.
 */
export default function DynamicForm({ fields, onSubmit }: DynamicFormProps) {
  const schema = useMemo(() => buildZodSchema(fields), [fields]);
  const defaultValues = useMemo(() => buildDefaultValues(fields), [fields]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',
  });

  // Re-seed the form when the schema definition changes (designer edits).
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={1.5}>
        {fields.map((field) => (
          <DynamicField
            key={field.id}
            field={field}
            control={control}
            errors={errors}
          />
        ))}

        <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting}
          >
            Submit
          </Button>
          <Button
            type="button"
            variant="outlined"
            size="large"
            onClick={() => reset(defaultValues)}
          >
            Reset
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
