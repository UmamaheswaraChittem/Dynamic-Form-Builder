'use client';

import {
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { FieldSchema, FieldType } from '@/types/field';

interface SchemaDesignerProps {
  fields: FieldSchema[];
  onChange: (fields: FieldSchema[]) => void;
}

const FIELD_TYPES: FieldType[] = ['TEXT', 'LIST', 'RADIO'];

/**
 * Design-time editor for the form schema. Every change here updates the parent
 * schema state, which re-renders the live form. Demonstrates the requirement
 * that flipping fieldType (e.g. LIST → RADIO) or editing label / required /
 * options reshapes the rendered component immediately.
 */
export default function SchemaDesigner({
  fields,
  onChange,
}: SchemaDesignerProps) {
  const updateField = (id: number, patch: Partial<FieldSchema>) => {
    onChange(
      fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    );
  };

  const removeField = (id: number) => {
    onChange(fields.filter((f) => f.id !== id));
  };

  return (
    <Stack spacing={2}>
      {fields.map((field) => {
        const isChoice =
          field.fieldType === 'LIST' || field.fieldType === 'RADIO';

        return (
          <Card key={field.id} variant="outlined">
            <CardContent>
              <Stack spacing={2}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography variant="subtitle2" color="text.secondary">
                    Field #{field.id}
                  </Typography>
                  <Tooltip title="Remove field">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeField(field.id)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                >
                  <TextField
                    label="Label"
                    size="small"
                    fullWidth
                    value={field.name}
                    onChange={(e) =>
                      updateField(field.id, { name: e.target.value })
                    }
                  />
                  <TextField
                    label="Field Type"
                    select
                    size="small"
                    fullWidth
                    value={field.fieldType}
                    onChange={(e) =>
                      updateField(field.id, {
                        fieldType: e.target.value as FieldType,
                      })
                    }
                  >
                    {FIELD_TYPES.map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                {/* TEXT: default value lives in defaultValue.
                    LIST/RADIO: editable comma-separated options. */}
                {isChoice ? (
                  <TextField
                    label="Options (comma separated)"
                    size="small"
                    fullWidth
                    value={(field.listOfValues1 ?? []).join(', ')}
                    helperText="e.g. Male, Female, Others"
                    onChange={(e) =>
                      updateField(field.id, {
                        listOfValues1: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                ) : (
                  <TextField
                    label="Default Value"
                    size="small"
                    fullWidth
                    value={field.defaultValue ?? ''}
                    onChange={(e) =>
                      updateField(field.id, { defaultValue: e.target.value })
                    }
                  />
                )}

                <Box>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.required}
                        onChange={(e) =>
                          updateField(field.id, {
                            required: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Required"
                  />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
}
