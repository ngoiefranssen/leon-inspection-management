import { z } from 'zod';

function requiredChoice<const T extends readonly [string, ...string[]]>(values: T, message: string) {
  return z.enum(values, { errorMap: () => ({ message }) });
}

function emailWithAt(message: string) {
  return z.string().refine((value) => value.includes('@'), message);
}

const optionalComment = z.string().optional().default('');

export const loginSchema = z.object({
  email: emailWithAt('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
  email: emailWithAt('Please enter a valid email'),
  comment: optionalComment,
});

const GENDERS = ['male', 'female'] as const;
const MARITAL_STATUSES = ['single', 'married', 'divorced', 'widowed'] as const;

export const registerSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  gender: z.string(),
  maritalStatus: z.string(),
  identityCardNumber: z.string(),
  identityCardImage: z.string().nullable(),
  password: z.string(),
  confirmPassword: z.string(),
}).superRefine((value, ctx) => {
  if (!value.firstName.trim()) ctx.addIssue({ code: 'custom', path: ['firstName'], message: 'First name is required' });
  if (!value.lastName.trim()) ctx.addIssue({ code: 'custom', path: ['lastName'], message: 'Last name is required' });
  if (!value.email.includes('@')) ctx.addIssue({ code: 'custom', path: ['email'], message: 'Valid email required' });
  if (!(GENDERS as readonly string[]).includes(value.gender)) ctx.addIssue({ code: 'custom', path: ['gender'], message: 'Sélectionnez le genre' });
  if (!(MARITAL_STATUSES as readonly string[]).includes(value.maritalStatus)) ctx.addIssue({ code: 'custom', path: ['maritalStatus'], message: 'Sélectionnez l\'état civil' });
  if (!value.identityCardNumber.trim()) ctx.addIssue({ code: 'custom', path: ['identityCardNumber'], message: 'Le numéro de la carte est requis' });
  if (!value.identityCardImage) ctx.addIssue({ code: 'custom', path: ['identityCardImage'], message: 'Ajoutez la photo de la carte à jour' });
  if (value.password.length < 6) ctx.addIssue({ code: 'custom', path: ['password'], message: 'Minimum 6 characters' });
  if (value.password !== value.confirmPassword) ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' });
}).transform((value) => ({
  ...value,
  firstName: value.firstName.trim(),
  lastName: value.lastName.trim(),
  identityCardNumber: value.identityCardNumber.trim(),
  gender: value.gender as typeof GENDERS[number],
  maritalStatus: value.maritalStatus as typeof MARITAL_STATUSES[number],
  identityCardImage: value.identityCardImage ?? '',
}));

function requiredTruckNumber() {
  return z.string().trim().refine(
    (value) => /[a-zA-Z0-9]/.test(value),
    'Truck Number is required',
  );
}

export const createTruckSchema = z.object({
  trailerNumber: requiredTruckNumber(),
  truckType: requiredChoice(['bulk', 'mnn', 'packaging'], 'Truck type is required'),
  truckPhoto: z.string({ invalid_type_error: 'Truck photo is required' }).min(1, 'Truck photo is required'),
  comment: optionalComment,
});

export const editTruckSchema = z.object({
  trailerNumber: requiredTruckNumber(),
  truckType: requiredChoice(['bulk', 'mnn', 'packaging'], 'Truck type is required'),
  status: requiredChoice(['active', 'inactive', 'in_transit', 'under_inspection', 'maintenance'], 'Status is required'),
  comment: optionalComment,
});

export const createWeighbridgeSchema = z.object({
  truck: z.string(),
  grossWeight: z.string(),
  tareWeight: z.string(),
  comment: optionalComment,
}).superRefine((value, ctx) => {
  const gross = Number(value.grossWeight);
  const tare = Number(value.tareWeight);
  const grossOk = value.grossWeight.trim() !== '' && !Number.isNaN(gross);
  const tareOk = value.tareWeight.trim() !== '' && !Number.isNaN(tare);
  if (!value.truck) ctx.addIssue({ code: 'custom', path: ['truck'], message: 'Select a truck' });
  if (!grossOk) ctx.addIssue({ code: 'custom', path: ['grossWeight'], message: 'Valid gross weight required' });
  if (!tareOk) ctx.addIssue({ code: 'custom', path: ['tareWeight'], message: 'Valid tare weight required' });
  if (grossOk && tareOk && tare >= gross) {
    ctx.addIssue({ code: 'custom', path: ['tareWeight'], message: 'Tare must be less than gross' });
  }
});

export const createInspectionSchema = z.object({
  truckId: z.string().min(1, 'Please select a truck'),
  notes: z.string(),
  comment: optionalComment,
});

export const samplingSchema = z.object({
  samplingType: requiredChoice(['mnn', 'packaging'], 'Sélectionnez le type de sampling'),
  boatName: z.string().trim().min(1, 'Le nom du bateau est requis'),
  totalWeight: z.string().trim().refine((value) => {
    const weight = Number(value.replace(',', '.'));
    return value.trim() !== '' && !Number.isNaN(weight) && weight > 0;
  }, 'Le poids total sampling est requis'),
  photoUris: z.array(z.string()).refine(
    (uris) => uris.length >= 2 && uris.slice(0, 2).every((uri) => uri.length > 0),
    'La photo est requise',
  ),
  comment: optionalComment,
});

function requiredKlot() {
  return z.string().trim().refine(
    (value) => /[a-zA-Z0-9]/.test(value),
    'Le KLOT est requis',
  );
}

export const loadingRegistrationSchema = z.object({
  klot: requiredKlot(),
  trailerNumber: z.string().trim().refine(
    (value) => /[a-zA-Z0-9]/.test(value),
    'Le Truck Number est requis',
  ),
  truckPhoto: z.string({ invalid_type_error: 'La photo du truck est requise' }).min(1, 'La photo du truck est requise'),
  comment: optionalComment,
});

export const embarquementSchema = z.object({
  truckNumber: z.string().trim().min(1, 'Le champ Truck est requis'),
  shift: requiredChoice(['day', 'night'], 'Sélectionnez le type de travail (Shift Day ou Shift Night)'),
  comment: optionalComment,
});

export const damageSchema = z.object({
  damageType: requiredChoice(['mnn', 'packaging'], 'Sélectionnez le type de damage'),
  comment: optionalComment,
});

export const boatSchema = z.object({
  bp: z.string().trim().min(1, 'Le champ BP est requis'),
  status: requiredChoice(['validated', 'in_process'], 'Sélectionnez le type (Valider ou In Progress)'),
  comment: optionalComment,
});

export const photoGridTitleSchema = z.object({
  title: z.string().trim().min(1, 'Le titre est requis').max(40, '40 caractères maximum'),
  comment: optionalComment,
});

export const confirmDossierSchema = z.object({
  grids: z.array(z.object({
    title: z.string().trim().min(1, 'Le titre est requis'),
    photoUri: z.string().min(1, 'Chaque grille doit contenir une photo'),
  })).min(4, 'Les quatre grilles photographiques doivent contenir une photo'),
  comment: optionalComment,
});

export const pdfImportSchema = z.object({
  name: z.string().trim().min(1, 'Sélectionnez un fichier PDF'),
  uri: z.string().min(1, 'Sélectionnez un fichier PDF'),
  mimeType: z.string().optional(),
  comment: optionalComment,
}).refine((value) => value.name.toLowerCase().endsWith('.pdf') || value.mimeType === 'application/pdf', {
  message: 'Seuls les fichiers PDF sont acceptés',
  path: ['name'],
});

export const overtimeSchema = z.object({
  hours: z.string().trim().refine((value) => {
    const hours = Number(value.replace(',', '.'));
    return value.trim() !== '' && !Number.isNaN(hours) && hours > 0 && hours <= 24;
  }, 'Le nombre d’heures est requis (entre 0 et 24)'),
  comment: optionalComment,
}).transform((value) => ({
  hours: Number(value.hours.replace(',', '.')),
  comment: value.comment ?? '',
}));

export const inspectionRecordSchema = z.object({
  sealNumber: z.string().trim().min(1, 'Seal #, Sub-lot #, and Photo are required'),
  subLotNumber: z.string().trim().min(1, 'Seal #, Sub-lot #, and Photo are required'),
  photoUri: z.string({ invalid_type_error: 'Seal #, Sub-lot #, and Photo are required' }).min(1, 'Seal #, Sub-lot #, and Photo are required'),
  comment: optionalComment,
});
