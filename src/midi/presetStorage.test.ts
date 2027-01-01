import {
  createLocalPreset,
  loadAllLocalPresets,
  MAX_IMPORT_FILE_BYTES,
  MAX_IMPORT_PRESETS,
  mergeImportedPresets,
  parseImportedPresetsJson,
  PRESET_EXPORT_SCHEMA_VERSION,
  sanitizeLocalPreset,
  sanitizePresetValues,
  saveAllLocalPresets,
  serializePresetsToJson,
} from './presetStorage';

describe('Virtual preset storage and JSON export/import', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('sanitizes out-of-range values and enforces AC exclusive MOD/SPACE rules', () => {
    const sanitized = sanitizePresetValues('cube-baby-ac', {
      volume: 999,
      compressor: -5,
      ir_cab: 12,
      chorus: 5,
      tremolo: 3,
      reverb: 6,
      delay: 4,
    });

    expect(sanitized.volume).toBe(127);
    expect(sanitized.compressor).toBe(0);
    expect(sanitized.ir_cab).toBe(8);
    // Right side (tremolo / delay) takes precedence when both are non-zero
    expect(sanitized.chorus).toBe(0);
    expect(sanitized.tremolo).toBe(3);
    expect(sanitized.reverb).toBe(0);
    expect(sanitized.delay).toBe(4);
  });

  test('exports and imports JSON bundles cleanly and rejects invalid JSON', () => {
    const presetA = createLocalPreset('cube-baby-ac', 'Fingerstyle Folk', {
      ir_cab: 7,
      reverb: 4,
      chorus: 0,
      tremolo: 0,
      delay: 0,
      volume: 100,
    });

    const json = serializePresetsToJson([presetA]);
    const rawBundle = JSON.parse(json) as { schemaVersion: number; presets: unknown[] };
    expect(rawBundle.schemaVersion).toBe(PRESET_EXPORT_SCHEMA_VERSION);
    expect(rawBundle.presets).toHaveLength(1);

    const parsed = parseImportedPresetsJson(json);
    expect(parsed.skippedCount).toBe(0);
    expect(parsed.presets[0]?.name).toBe('Fingerstyle Folk');
    expect(parsed.presets[0]?.values.ir_cab).toBe(7);

    expect(() => parseImportedPresetsJson('not-json')).toThrow();
    expect(() => parseImportedPresetsJson('{"presets": []}')).toThrow('NO_VALID_PRESETS');
  });

  test('merges imported presets without deleting existing ones', () => {
    const existingA = createLocalPreset('cube-baby-ac', 'Warm Folk', { ir_cab: 1 });
    const existingB = createLocalPreset('cube-baby-guitar', 'Crunch Lead', { preamp_type: 5 });

    const updatedA = {
      ...existingA,
      name: 'Warm Folk v2',
      values: { ...existingA.values, ir_cab: 7 },
    };
    const brandNew = createLocalPreset('cube-baby-ac', 'Ambient Delay', { delay: 6, reverb: 0 });

    const result = mergeImportedPresets([existingA, existingB], [updatedA, brandNew]);
    expect(result.addedCount).toBe(1);
    expect(result.updatedCount).toBe(1);
    expect(result.merged).toHaveLength(3);
    expect(result.merged.find((p) => p.id === existingA.id)?.name).toBe('Warm Folk v2');
    expect(result.merged.find((p) => p.id === existingB.id)?.name).toBe('Crunch Lead');
  });

  test('persists and reloads local presets in localStorage', () => {
    const localPreset = createLocalPreset('cube-baby-ac', 'Studio Acoustic', {
      ir_cab: 2,
      chorus: 2,
    });
    const hardwarePreset = {
      ...localPreset,
      id: 'cube-baby-ac:slot-a',
      origin: 'hardware' as const,
    };

    expect(saveAllLocalPresets([localPreset, hardwarePreset])).toBe(true);

    const loaded = loadAllLocalPresets();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.name).toBe('Studio Acoustic');
    expect(loaded[0]?.values.chorus).toBe(2);
  });

  test('rejects oversized JSON payloads and bundles exceeding preset count limit', () => {
    const oversized = ' '.repeat(MAX_IMPORT_FILE_BYTES + 1);
    expect(() => parseImportedPresetsJson(oversized)).toThrow('FILE_TOO_LARGE');

    const tooMany = Array.from({ length: MAX_IMPORT_PRESETS + 1 }, (_, i) => ({
      id: `p-${i}`,
      name: `Preset ${i}`,
      deviceProfileId: 'cube-baby-ac',
      values: { volume: 100 },
    }));
    expect(() => parseImportedPresetsJson(JSON.stringify(tooMany))).toThrow(
      'TOO_MANY_PRESETS',
    );
  });

  test('sanitizes unsafe or oversized preset IDs, invalid timestamps, and prototype pollution keys', () => {
    const payload = JSON.parse(
      '{"id":"__proto__","name":"Untrusted","deviceProfileId":"cube-baby-ac","updatedAt":"not-a-date","values":{"__proto__":{"polluted":true},"volume":88}}',
    );
    const clean = sanitizeLocalPreset(payload);
    expect(clean).not.toBeNull();
    expect(clean?.id).not.toBe('__proto__');
    expect(clean?.id.startsWith('local-')).toBe(true);
    expect(Number.isFinite(Date.parse(clean?.updatedAt ?? ''))).toBe(true);
    expect(clean?.values.volume).toBe(88);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    const oversizedId = sanitizeLocalPreset({
      id: 'a'.repeat(200),
      name: 'Long ID',
      deviceProfileId: 'cube-baby-ac',
      values: {},
    });
    expect(oversizedId?.id.startsWith('local-')).toBe(true);
  });
});
