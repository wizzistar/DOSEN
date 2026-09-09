export type MedicationForm =
  | 'tablet'
  | 'capsule'
  | 'softCapsule'
  | 'syrup'
  | 'drops'
  | 'spray'
  | 'ointment'
  | 'powder'
  | 'inhaler'
  | 'injection'
  | 'solution'
  | 'other';

export type MedicationDraft = {
  appearanceColor: string;
  currentQuantity: string;
  currentUnit: string;
  form: MedicationForm;
  lowStockEnabled: boolean;
  lowStockThreshold: string;
  name: string;
  note: string;
  packageQuantity: string;
  packageUnit: string;
  strengthUnit: string;
  strengthValue: string;
};

export type MedicationRecord = {
  appearanceColor: string;
  currentQuantity: number;
  currentUnit: string;
  form: MedicationForm;
  id: string;
  lowStockEnabled: boolean;
  lowStockThreshold: number | null;
  name: string;
  note: string | null;
  packageQuantity: number;
  packageUnit: string;
  strengthUnit: string;
  strengthValue: string;
  userId: string;
};
