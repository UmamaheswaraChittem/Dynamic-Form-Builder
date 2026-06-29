'use client';

import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { FieldSchema } from '@/types/field';
import { DEFAULT_FORM_SCHEMA } from '@/data/formSchema';
import { useLocalStorage } from '@/lib/useLocalStorage';
import { fieldKey } from '@/lib/formUtils';
import DynamicForm from '@/components/DynamicForm';
import SchemaDesigner from '@/components/SchemaDesigner';

interface Submission {
  submittedAt: string;
  values: Record<string, string>;
  labels: Record<string, string>;
}

export default function HomePage() {
  // Persisted schema and submissions (data persistence requirement).
  const [fields, setFields, schemaHydrated] = useLocalStorage<FieldSchema[]>(
    'dynamic-form-schema',
    DEFAULT_FORM_SCHEMA,
  );
  const [submissions, setSubmissions] = useLocalStorage<Submission[]>(
    'dynamic-form-submissions',
    [],
  );

  const [tab, setTab] = useState(0);
  const [toastOpen, setToastOpen] = useState(false);

  // Map of field key -> current label, captured per submission for display.
  const labelMap = useMemo(
    () =>
      fields.reduce<Record<string, string>>((acc, f) => {
        acc[fieldKey(f)] = f.name;
        return acc;
      }, {}),
    [fields],
  );

  const handleSubmit = (values: Record<string, string>) => {
    setSubmissions((prev) => [
      {
        submittedAt: new Date().toISOString(),
        values,
        labels: labelMap,
      },
      ...prev,
    ]);
    setToastOpen(true);
  };

  const resetSchema = () => setFields(DEFAULT_FORM_SCHEMA);
  const clearSubmissions = () => setSubmissions([]);

  // Avoid hydration flash: render nothing schema-dependent until hydrated.
  if (!schemaHydrated) return null;

  return (
    <Box sx={{ minHeight: '100vh', py: { xs: 3, md: 6 } }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4">Dynamic Form Builder</Typography>
          <Typography variant="body1" color="text.secondary">
            A JSON-driven signup form. Edit the schema on the left and watch the
            form on the right re-render in real time.
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 3,
            alignItems: 'flex-start',
          }}
        >
          {/* ---------------------------------------------- Designer panel */}
          <Box sx={{ width: { xs: '100%', md: '42%' }, flexShrink: 0 }}>
            <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 2 }}
              >
                <Typography variant="h6">Schema Designer</Typography>
                <Button
                  size="small"
                  startIcon={<RestartAltIcon />}
                  onClick={resetSchema}
                >
                  Reset to JSON
                </Button>
              </Stack>
              <SchemaDesigner fields={fields} onChange={setFields} />
            </Paper>
          </Box>

          {/* -------------------------------------------------- Form + data */}
          <Box sx={{ width: '100%', flexGrow: 1 }}>
            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                variant="fullWidth"
              >
                <Tab label="Live Form" />
                <Tab label={`Submissions (${submissions.length})`} />
              </Tabs>
              <Divider />

              <Box sx={{ p: 3 }}>
                {tab === 0 && (
                  <DynamicForm fields={fields} onSubmit={handleSubmit} />
                )}

                {tab === 1 && (
                  <Stack spacing={2}>
                    {submissions.length === 0 ? (
                      <Alert severity="info">
                        No submissions yet. Fill the form and hit Submit.
                      </Alert>
                    ) : (
                      <>
                        <Box sx={{ textAlign: 'right' }}>
                          <Button
                            size="small"
                            color="error"
                            onClick={clearSubmissions}
                          >
                            Clear all
                          </Button>
                        </Box>
                        {submissions.map((s, i) => (
                          <Paper
                            key={i}
                            variant="outlined"
                            sx={{ p: 2 }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(s.submittedAt).toLocaleString()}
                            </Typography>
                            <Stack
                              direction="row"
                              flexWrap="wrap"
                              gap={1}
                              sx={{ mt: 1 }}
                            >
                              {Object.entries(s.values).map(([k, v]) => (
                                <Chip
                                  key={k}
                                  label={`${s.labels[k] ?? k}: ${v || '—'}`}
                                  size="small"
                                />
                              ))}
                            </Stack>
                          </Paper>
                        ))}
                      </>
                    )}
                  </Stack>
                )}
              </Box>
            </Paper>
          </Box>
        </Box>
      </Container>

      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled">
          Form submitted and saved to local storage!
        </Alert>
      </Snackbar>
    </Box>
  );
}
