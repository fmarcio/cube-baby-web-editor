import {
  LOCAL_PRESETS_STORAGE_KEY,
  type DeviceProfileId,
  type LocalPreset,
  type PresetStorageAdapter,
  type PresetValues,
} from './presetTypes';
import { DEVICE_PROFILES, getDefaultParameterValues } from './profiles';

export const PRESET_EXPORT_SCHEMA_VERSION = 1;

export interface PresetExportBundle {
  schemaVersion: number;
  exportedAt: string;
  presets: LocalPreset[];
}

export interface PresetImportResult {
  presets: LocalPreset[];
  skippedCount: number;
}

export interface PresetMergeResult {
  merged: LocalPreset[];
  addedCount: number;
  updatedCount: number;
}

function isDeviceProfileId(value: unknown): value is DeviceProfileId {
  return value === 'cube-baby-ac' || value === 'cube-baby-guitar';
}

export function sanitizePresetValues(
  profileId: DeviceProfileId,
  rawValues: unknown,
): PresetValues {
  const defaults = getDefaultParameterValues(profileId);
  const profile = DEVICE_PROFILES[profileId];

  if (!rawValues || typeof rawValues !== 'object') {
    return defaults;
  }

  const record = rawValues as Record<string, unknown>;
  const sanitized: PresetValues = { ...defaults };

  for (const group of profile.groups) {
    for (const control of group.controls) {
      const candidate = record[control.id];
      if (typeof candidate === 'number' && Number.isFinite(candidate)) {
        const rounded = Math.round(candidate);
        sanitized[control.id] = Math.min(
          control.max,
          Math.max(control.min, rounded),
        );
      }
    }

    if (group.exclusiveModules) {
      for (const mod of group.exclusiveModules) {
        if ((sanitized[mod.rightParamId] ?? 0) > 0) {
          sanitized[mod.leftParamId] = 0;
        }
      }
    }
  }

  return sanitized;
}

export function sanitizeLocalPreset(raw: unknown): LocalPreset | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const item = raw as Record<string, unknown>;
  if (!isDeviceProfileId(item.deviceProfileId)) {
    return null;
  }

  const name = typeof item.name === 'string' ? item.name.trim() : '';
  if (!name) {
    return null;
  }

  const id =
    typeof item.id === 'string' && item.id.trim().length > 0
      ? item.id.trim()
      : createLocalPresetId();

  const updatedAt =
    typeof item.updatedAt === 'string' && item.updatedAt.trim().length > 0
      ? item.updatedAt
      : new Date().toISOString();

  return {
    id,
    name: name.slice(0, 60),
    deviceProfileId: item.deviceProfileId,
    values: sanitizePresetValues(item.deviceProfileId, item.values),
    origin: 'local',
    updatedAt,
  };
}

export function createLocalPresetId(): string {
  const randomPart = Math.random().toString(36).slice(2, 7);
  return `local-${Date.now()}-${randomPart}`;
}

export function createLocalPreset(
  deviceProfileId: DeviceProfileId,
  name: string,
  values: PresetValues,
): LocalPreset {
  return {
    id: createLocalPresetId(),
    name: name.trim().slice(0, 60),
    deviceProfileId,
    values: sanitizePresetValues(deviceProfileId, values),
    origin: 'local',
    updatedAt: new Date().toISOString(),
  };
}

export function loadAllLocalPresets(): LocalPreset[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_PRESETS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const valid: LocalPreset[] = [];
    for (const entry of parsed) {
      const sanitized = sanitizeLocalPreset(entry);
      if (sanitized) {
        valid.push(sanitized);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveAllLocalPresets(presets: readonly LocalPreset[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const payload = presets.filter((preset) => preset.origin === 'local');
    window.localStorage.setItem(LOCAL_PRESETS_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Concrete `PresetStorageAdapter` implementation backed by `localStorage`.
 */
export const localStoragePresetAdapter: PresetStorageAdapter = {
  load(deviceProfileId: DeviceProfileId): LocalPreset[] {
    return loadAllLocalPresets().filter(
      (preset) => preset.deviceProfileId === deviceProfileId,
    );
  },

  save(deviceProfileId: DeviceProfileId, presets: LocalPreset[]): void {
    const others = loadAllLocalPresets().filter(
      (preset) => preset.deviceProfileId !== deviceProfileId,
    );
    saveAllLocalPresets([...others, ...presets]);
  },
};

export function serializePresetsToJson(presets: readonly LocalPreset[]): string {
  const bundle: PresetExportBundle = {
    schemaVersion: PRESET_EXPORT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    presets: presets.filter((preset) => preset.origin === 'local'),
  };

  return JSON.stringify(bundle, null, 2);
}

export function parseImportedPresetsJson(jsonText: string): PresetImportResult {
  const parsed: unknown = JSON.parse(jsonText);

  let rawList: unknown[];
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (
    parsed &&
    typeof parsed === 'object' &&
    Array.isArray((parsed as Record<string, unknown>).presets)
  ) {
    rawList = (parsed as Record<string, unknown>).presets as unknown[];
  } else {
    throw new Error('INVALID_FORMAT');
  }

  const presets: LocalPreset[] = [];
  let skippedCount = 0;

  for (const item of rawList) {
    const sanitized = sanitizeLocalPreset(item);
    if (sanitized) {
      presets.push(sanitized);
    } else {
      skippedCount += 1;
    }
  }

  if (presets.length === 0) {
    throw new Error('NO_VALID_PRESETS');
  }

  return { presets, skippedCount };
}

export function mergeImportedPresets(
  existing: readonly LocalPreset[],
  incoming: readonly LocalPreset[],
): PresetMergeResult {
  const merged = [...existing];
  let addedCount = 0;
  let updatedCount = 0;

  for (const candidate of incoming) {
    const existingIndex = merged.findIndex((item) => item.id === candidate.id);
    if (existingIndex >= 0) {
      merged[existingIndex] = candidate;
      updatedCount += 1;
    } else {
      merged.push(candidate);
      addedCount += 1;
    }
  }

  return { merged, addedCount, updatedCount };
}
