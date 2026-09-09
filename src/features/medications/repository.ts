import { getCurrentLocalUserId, getDatabase } from '../../storage/database';
import { MedicationDraft, MedicationRecord } from './types';

type MedicationRow = {
  appearance_color: string;
  current_quantity: number;
  current_unit: string;
  form: MedicationRecord['form'];
  id: string;
  low_stock_enabled: number;
  low_stock_threshold: number | null;
  name: string;
  note: string | null;
  package_quantity: number;
  package_unit: string;
  strength_unit: string;
  strength_value: string;
  user_id: string;
};

function createId() {
  return `med_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function toPositiveInteger(value: string, fallback = 0) {
  const parsedValue = Number.parseInt(value, 10);

  return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : fallback;
}

export async function saveMedication(draft: MedicationDraft): Promise<MedicationRecord> {
  const database = await getDatabase();
  const localUserId = await getCurrentLocalUserId();
  const now = new Date().toISOString();
  const medication: MedicationRecord = {
    appearanceColor: draft.appearanceColor,
    currentQuantity: toPositiveInteger(draft.currentQuantity),
    currentUnit: draft.currentUnit,
    form: draft.form,
    id: createId(),
    lowStockEnabled: draft.lowStockEnabled,
    lowStockThreshold: draft.lowStockEnabled ? toPositiveInteger(draft.lowStockThreshold) : null,
    name: draft.name.trim(),
    note: draft.note.trim() || null,
    packageQuantity: toPositiveInteger(draft.packageQuantity),
    packageUnit: draft.packageUnit,
    strengthUnit: draft.strengthUnit,
    strengthValue: draft.strengthValue.trim(),
    userId: localUserId,
  };

  await database.runAsync(
    `INSERT INTO medications (
      id,
      user_id,
      name,
      form,
      strength_value,
      strength_unit,
      appearance_color,
      note,
      package_quantity,
      package_unit,
      current_quantity,
      current_unit,
      low_stock_enabled,
      low_stock_threshold,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    medication.id,
    medication.userId,
    medication.name,
    medication.form,
    medication.strengthValue,
    medication.strengthUnit,
    medication.appearanceColor,
    medication.note,
    medication.packageQuantity,
    medication.packageUnit,
    medication.currentQuantity,
    medication.currentUnit,
    medication.lowStockEnabled ? 1 : 0,
    medication.lowStockThreshold,
    now,
    now,
  );

  return medication;
}

function mapMedicationRow(row: MedicationRow): MedicationRecord {
  return {
    appearanceColor: row.appearance_color,
    currentQuantity: row.current_quantity,
    currentUnit: row.current_unit,
    form: row.form,
    id: row.id,
    lowStockEnabled: row.low_stock_enabled === 1,
    lowStockThreshold: row.low_stock_threshold,
    name: row.name,
    note: row.note,
    packageQuantity: row.package_quantity,
    packageUnit: row.package_unit,
    strengthUnit: row.strength_unit,
    strengthValue: row.strength_value,
    userId: row.user_id,
  };
}

export async function listMedications(): Promise<MedicationRecord[]> {
  const database = await getDatabase();
  const localUserId = await getCurrentLocalUserId();
  const rows = await database.getAllAsync<MedicationRow>(
    `SELECT
      id,
      user_id,
      name,
      form,
      strength_value,
      strength_unit,
      appearance_color,
      note,
      package_quantity,
      package_unit,
      current_quantity,
      current_unit,
      low_stock_enabled,
      low_stock_threshold
    FROM medications
    WHERE user_id = ?
    ORDER BY created_at DESC`,
    localUserId,
  );

  return rows.map(mapMedicationRow);
}
