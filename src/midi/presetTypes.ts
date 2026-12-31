export type DeviceProfileId = 'cube-baby-ac' | 'cube-baby-guitar';

/**
 * Physical hardware preset slots available on M-Vave Cube Baby pedals (A, B, C).
 */
export type HardwareSlot = 'A' | 'B' | 'C';

export const HARDWARE_SLOTS: readonly HardwareSlot[] = ['A', 'B', 'C'] as const;

/**
 * Map of parameter values for a device profile (paramId -> numeric value).
 */
export type PresetValues = Record<string, number>;

/**
 * Preset origin:
 * - 'hardware': bound to one of the 3 physical slots (A, B, C) on the pedal
 * - 'local': virtual preset stored in localStorage
 */
export type PresetOrigin = 'hardware' | 'local';

/**
 * Decoupled preset shape compatible with both the 3 physical hardware slots
 * and the localStorage-backed virtual preset library.
 */
export interface LocalPreset {
  id: string;
  name: string;
  deviceProfileId: DeviceProfileId;
  values: PresetValues;
  origin: PresetOrigin;
  hardwareSlot?: HardwareSlot;
  shortLabel?: string;
  updatedAt?: string;
}

/**
 * Reserved localStorage key for virtual presets.
 */
export const LOCAL_PRESETS_STORAGE_KEY = 'cube-baby-editor:local-presets:v1';

/**
 * Persistence contract for virtual preset storage implementations.
 */
export interface PresetStorageAdapter {
  load(deviceProfileId: DeviceProfileId): LocalPreset[];
  save(deviceProfileId: DeviceProfileId, presets: LocalPreset[]): void;
}

/**
 * Creates the 3 initial hardware slot presets (A, B, C) using the shared `LocalPreset` shape.
 */
export function createHardwarePresets(
  deviceProfileId: DeviceProfileId,
  defaultValues: PresetValues,
): LocalPreset[] {
  return HARDWARE_SLOTS.map((slot) => ({
    id: `${deviceProfileId}:slot-${slot.toLowerCase()}`,
    name: `Preset ${slot}`,
    shortLabel: slot,
    deviceProfileId,
    values: { ...defaultValues },
    origin: 'hardware',
    hardwareSlot: slot,
  }));
}
