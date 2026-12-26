export type BoatSlug = 'boat';
export type BoatStatus = 'validated' | 'in_process';

export type BoatRecord = {
  id: string;
  slug: BoatSlug;
  bp: string;
  status: BoatStatus;
  comment: string;
  registeredAt: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatInput = {
  slug: BoatSlug;
  bp: string;
  status: BoatStatus;
  comment?: string;
  registeredAt?: string;
};
