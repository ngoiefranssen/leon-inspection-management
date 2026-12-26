import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';
import { canonicalOperationSlug } from '@/utils/operationSlug';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type OperationMenuItem = {
  slug: string;
  label: string;
  icon: IconName;
  href: string;
  match: string;
  description: string;
};

export const OPERATION_MENU: OperationMenuItem[] = [
  {
    slug: 'weightbridge-bulk',
    label: 'WEIGHTBRIDGE BULK',
    icon: 'scale-balance',
    href: '/(app)/modules/weightbridge-bulk',
    match: '/modules/weightbridge-bulk',
    description: 'Pesées vrac au pont-bascule.',
  },
  {
    slug: 'weightbridge-mnn',
    label: 'WEIGHTBRIDGE MNN',
    icon: 'scale',
    href: '/(app)/modules/weightbridge-mnn',
    match: '/modules/weightbridge-mnn',
    description: 'Pesées MNN au pont-bascule.',
  },
  {
    slug: 'weightbridge-packaging',
    label: 'WEIGHTBRIDGE PACKAGING',
    icon: 'package-variant-closed',
    href: '/(app)/modules/weightbridge-packaging',
    match: '/modules/weightbridge-packaging',
    description: 'Pesées packaging au pont-bascule.',
  },
  {
    slug: 'offloading-bulk',
    label: 'OFFLOADING BULK',
    icon: 'truck-cargo-container',
    href: '/(app)/modules/offloading-bulk',
    match: '/modules/offloading-bulk',
    description: 'Déchargement vrac.',
  },
  {
    slug: 'offloading-mnn',
    label: 'OFFLOADING MNN',
    icon: 'truck-delivery',
    href: '/(app)/modules/offloading-mnn',
    match: '/modules/offloading-mnn',
    description: 'Déchargement MNN.',
  },
  {
    slug: 'offloading-packaging',
    label: 'OFFLOADING PACKAGING',
    icon: 'package-down',
    href: '/(app)/modules/offloading-packaging',
    match: '/modules/offloading-packaging',
    description: 'Déchargement packaging.',
  },
  {
    slug: 'loading-packaging',
    label: 'LOADING PACKAGING',
    icon: 'package-up',
    href: '/(app)/modules/loading-packaging',
    match: '/modules/loading-packaging',
    description: 'Chargement packaging.',
  },
  {
    slug: 'sampling',
    label: 'SAMPLING',
    icon: 'eyedropper',
    href: '/(app)/modules/sampling',
    match: '/modules/sampling',
    description: 'Échantillonnage MNN et packaging.',
  },
  {
    slug: 'embarquement',
    label: 'EMBARQUEMENT',
    icon: 'ferry',
    href: '/(app)/modules/embarquement',
    match: '/modules/embarquement',
    description: 'Chargement et embarquement.',
  },
  {
    slug: 'damage',
    label: 'DAMAGE',
    icon: 'alert-octagon-outline',
    href: '/(app)/modules/damage',
    match: '/modules/damage',
    description: 'Constats de dommages.',
  },
  {
    slug: 'boat',
    label: 'BOAT',
    icon: 'sail-boat',
    href: '/(app)/modules/boat',
    match: '/modules/boat',
    description: 'Dossiers bateaux.',
  },
  {
    slug: 'presence',
    label: 'PRESENCE',
    icon: 'qrcode-scan',
    href: '/(app)/modules/presence',
    match: '/modules/presence',
    description: 'Pointage par scan du badge.',
  },
  {
    slug: 'heures-supplementaires',
    label: 'HEURES SUPPLEMENTAIRES',
    icon: 'clock-plus-outline',
    href: '/(app)/modules/heures-supplementaires',
    match: '/modules/heures-supplementaires',
    description: 'Heures supplémentaires.',
  },
  {
    slug: 'gestion-absences',
    label: 'GESTION DES ABSENCES',
    icon: 'calendar-remove-outline',
    href: '/(app)/modules/gestion-absences',
    match: '/modules/gestion-absences',
    description: 'Gestion des absences.',
  },
  {
    slug: 'affectation-taches',
    label: 'AFFECTATION DES TACHES',
    icon: 'clipboard-check-outline',
    href: '/(app)/modules/affectation-taches',
    match: '/modules/affectation-taches',
    description: 'Affectation des tâches.',
  },
  {
    slug: 'equipe',
    label: 'EQUIPE',
    icon: 'account-group-outline',
    href: '/(app)/modules/equipe',
    match: '/modules/equipe',
    description: 'Équipes d’inspection.',
  },
  {
    slug: 'roles',
    label: 'ROLES',
    icon: 'shield-account-outline',
    href: '/(app)/modules/roles',
    match: '/modules/roles',
    description: 'DG, Supervisor, Chef de bureau, Resp. d’équipe information.',
  },
  {
    slug: 'validation-users',
    label: 'VALIDATION USERS',
    icon: 'account-check-outline',
    href: '/(app)/modules/validation-users',
    match: '/modules/validation-users',
    description: 'Validation des comptes utilisateurs.',
  },
  {
    slug: 'leave-planning-sheet',
    label: 'LEAVE PLANNING SHEET',
    icon: 'calendar-month-outline',
    href: '/(app)/modules/leave-planning-sheet',
    match: '/modules/leave-planning-sheet',
    description: 'Planning des congés.',
  },
  {
    slug: 'traceability-boat',
    label: 'TRACEABILITY BOAT',
    icon: 'map-marker-path',
    href: '/(app)/modules/traceability-boat',
    match: '/modules/traceability-boat',
    description: 'Traçabilité bateaux.',
  },
  {
    slug: 'historique',
    label: 'HISTORIQUE',
    icon: 'history',
    href: '/(app)/modules/historique',
    match: '/modules/historique',
    description: 'Historique des opérations.',
  },
];

export function findOperation(slug: string | undefined) {
  const canonical = canonicalOperationSlug(slug);
  return OPERATION_MENU.find((item) => item.slug === canonical);
}
