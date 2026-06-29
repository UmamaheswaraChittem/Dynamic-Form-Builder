import { FieldSchema } from '@/types/field';

/**
 * The default form definition, taken verbatim from the assignment JSON.
 *
 * This is the single source of truth for what the form renders. The Schema
 * Designer panel in the UI lets you edit this live (e.g. flip a field from
 * LIST to RADIO, toggle required, rename a label) and the form re-renders
 * accordingly. Edits are persisted to localStorage.
 */
export const DEFAULT_FORM_SCHEMA: FieldSchema[] = [
  {
    id: 1,
    name: 'Full Name',
    fieldType: 'TEXT',
    minLength: 1,
    maxLength: 100,
    defaultValue: 'John Doe',
    required: true,
  },
  {
    id: 2,
    name: 'Email',
    fieldType: 'TEXT',
    minLength: 1,
    maxLength: 50,
    defaultValue: 'hello@mail.com',
    required: true,
  },
  {
    id: 6,
    name: 'Gender',
    fieldType: 'LIST',
    defaultValue: '1',
    required: true,
    listOfValues1: ['Male', 'Female', 'Others'],
  },
  {
    id: 7,
    name: 'Love React?',
    fieldType: 'RADIO',
    defaultValue: '1',
    required: true,
    listOfValues1: ['Yes', 'No'],
  },
];
