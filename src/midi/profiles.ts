import type { DeviceProfileId, PresetValues } from './presetTypes';

export type ControlKind = 'slider' | 'select';

export interface ParameterOption {
  value: number;
  label: string;
  description?: string;
}

export interface ParameterDefinition {
  id: string;
  label: string;
  kind: ControlKind;
  min: number;
  max: number;
  step?: number;
  defaultValue: number;
  shortHint?: string;
  /** Friendly label displayed when a continuous value is 0 (e.g. 'Off'). */
  zeroLabel?: string;
  /** Visual center marker for bipolar-style controls (e.g. EQ / Tone). */
  centerDetent?: boolean;
  /** Discrete options for slot selectors (Preamp / IR-CAB). */
  options?: readonly ParameterOption[];
}

export interface ExclusiveEffectModuleDefinition {
  id: string;
  label: string;
  leftParamId: string;
  rightParamId: string;
  /** Default non-zero intensity used when switching from Off before any manual edit. */
  initialActiveValue: number;
}

export interface ControlGroupDefinition {
  id: string;
  title: string;
  description: string;
  controls: readonly ParameterDefinition[];
  /** Optional unified exclusive-pair modules (e.g. Cube Baby AC MOD & SPACE). */
  exclusiveModules?: readonly ExclusiveEffectModuleDefinition[];
}

export interface DeviceProfile {
  id: DeviceProfileId;
  name: string;
  shortName: string;
  badge: 'AC' | 'GTR';
  subtitle: string;
  accent: 'acoustic' | 'electric';
  irSlotCount: number;
  preampSlotCount: number;
  groups: readonly ControlGroupDefinition[];
}

function buildIrOptions(slotPrefix: string, count: number): ParameterOption[] {
  const options: ParameterOption[] = [
    { value: 0, label: 'OFF', description: 'Bypass (off)' },
  ];

  for (let slot = 1; slot <= count; slot += 1) {
    options.push({
      value: slot,
      label: `IR ${slot}`,
      description: `${slotPrefix} ${slot}`,
    });
  }

  return options;
}

function buildPreampOptions(count: number): ParameterOption[] {
  const options: ParameterOption[] = [];
  for (let slot = 1; slot <= count; slot += 1) {
    options.push({
      value: slot,
      label: `${slot}`,
      description: `Preamp ${slot}`,
    });
  }
  return options;
}

const CUBE_BABY_AC_IR_OPTIONS: readonly ParameterOption[] = [
  { value: 0, label: 'OFF', description: 'Bypass (off)' },
  { value: 1, label: 'IR 1', description: 'IR 1 · Mart 45 Piezo 3C' },
  { value: 2, label: 'IR 2', description: 'IR 2 · Acoustic2-Impulse' },
  { value: 3, label: 'IR 3', description: 'IR 3 · Wurlitzer 1' },
  { value: 4, label: 'IR 4', description: 'IR 4 · Mart 45 Soundhole 5c' },
  { value: 5, label: 'IR 5', description: 'IR 5 · Soldano 2inch cap-dc' },
  { value: 6, label: 'IR 6', description: 'IR 6 · On Axis grille' },
  { value: 7, label: 'IR 7', description: 'IR 7 · Taylor 314ce-Soundelux' },
  { value: 8, label: 'IR 8', description: 'IR 8 · Pro Jr floor' },
];

const CUBE_BABY_AC_PROFILE: DeviceProfile = {
  id: 'cube-baby-ac',
  name: 'Cube Baby AC (Acoustic)',
  shortName: 'Cube Baby AC',
  badge: 'AC',
  subtitle: 'Dynamics, 3-band EQ, Anti-FB, acoustic effects, and body IR',
  accent: 'acoustic',
  irSlotCount: 8,
  preampSlotCount: 0,
  groups: [
    {
      id: 'dynamics-eq',
      title: 'Dynamics / EQ',
      description: 'Preset volume, compression, 3-band EQ, and feedback suppression',
      controls: [
        {
          id: 'volume',
          label: 'Volume',
          shortHint: 'Preset level (byte 0x05)',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 100,
        },
        {
          id: 'compressor',
          label: 'Compressor',
          shortHint: 'COMP knob (0–8)',
          kind: 'slider',
          min: 0,
          max: 8,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'eq_low',
          label: 'EQ Low',
          shortHint: 'BASS knob',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 64,
          centerDetent: true,
        },
        {
          id: 'eq_mid',
          label: 'EQ Mid',
          shortHint: 'MID knob',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 64,
          centerDetent: true,
        },
        {
          id: 'eq_high',
          label: 'EQ High',
          shortHint: 'TREB knob',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 64,
          centerDetent: true,
        },
        {
          id: 'anti_fb',
          label: 'Anti-FB',
          shortHint: 'ANTI FB knob (0–8)',
          kind: 'slider',
          min: 0,
          max: 8,
          defaultValue: 4,
          zeroLabel: 'Off',
        },
      ],
    },
    {
      id: 'effects',
      title: 'Effects',
      description:
        'Choose 1 active effect per module (MOD and SPACE work together) and adjust time/decay',
      exclusiveModules: [
        {
          id: 'mod',
          label: 'MOD · Modulation',
          leftParamId: 'chorus',
          rightParamId: 'tremolo',
          initialActiveValue: 3,
        },
        {
          id: 'space',
          label: 'SPACE · Ambience',
          leftParamId: 'reverb',
          rightParamId: 'delay',
          initialActiveValue: 4,
        },
      ],
      controls: [
        {
          id: 'chorus',
          label: 'Chorus',
          shortHint: 'MOD left (0–7)',
          kind: 'slider',
          min: 0,
          max: 7,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'tremolo',
          label: 'Tremolo',
          shortHint: 'MOD right (0–7)',
          kind: 'slider',
          min: 0,
          max: 7,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'reverb',
          label: 'Reverb',
          shortHint: 'SPACE left (0–14)',
          kind: 'slider',
          min: 0,
          max: 14,
          defaultValue: 1,
          zeroLabel: 'Off',
        },
        {
          id: 'delay',
          label: 'Delay',
          shortHint: 'SPACE right (0–14)',
          kind: 'slider',
          min: 0,
          max: 14,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'space_time',
          label: 'Time / Decay',
          shortHint: 'TIME knob — Delay time / Reverb tail (0–127)',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 80,
        },
      ],
    },
    {
      id: 'ir-cab',
      title: 'Acoustic Body Sim (IR-CAB)',
      description: 'Select the acoustic guitar Impulse Response slot (0 = off, 1 to 8)',
      controls: [
        {
          id: 'ir_cab',
          label: 'IR-CAB Slot',
          shortHint: 'IR CAB knob (0 = Bypass, 1 to 8)',
          kind: 'select',
          min: 0,
          max: 8,
          defaultValue: 1,
          options: CUBE_BABY_AC_IR_OPTIONS,
        },
      ],
    },
  ],
};

const CUBE_BABY_GUITAR_PROFILE: DeviceProfile = {
  id: 'cube-baby-guitar',
  name: 'Cube Baby (Guitar)',
  shortName: 'Cube Baby',
  badge: 'GTR',
  subtitle: '9 preamp models, modulation, full ambience, and cabinet IR',
  accent: 'electric',
  irSlotCount: 8,
  preampSlotCount: 9,
  groups: [
    {
      id: 'preamp-drive',
      title: 'Preamp / Drive',
      description: 'Select the preamp model (1 to 9) and adjust gain and tone',
      controls: [
        {
          id: 'preamp_type',
          label: 'Preamp / Type',
          shortHint: 'Models 1 to 9',
          kind: 'select',
          min: 1,
          max: 9,
          defaultValue: 1,
          options: buildPreampOptions(9),
        },
        {
          id: 'gain',
          label: 'Gain',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 52,
        },
        {
          id: 'tone',
          label: 'Tone',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 64,
          centerDetent: true,
        },
      ],
    },
    {
      id: 'modulation',
      title: 'Modulation',
      description: 'Depth / intensity for Chorus, Phaser, and Tremolo',
      controls: [
        {
          id: 'chorus',
          label: 'Chorus',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'phaser',
          label: 'Phaser',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
        {
          id: 'tremolo',
          label: 'Tremolo',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 0,
          zeroLabel: 'Off',
        },
      ],
    },
    {
      id: 'ambience',
      title: 'Ambience',
      description: 'Delay with independent time, feedback, mix controls and Reverb',
      controls: [
        {
          id: 'delay_time',
          label: 'Delay Time',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 48,
        },
        {
          id: 'delay_feedback',
          label: 'Delay Feedback',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 32,
          zeroLabel: 'Off',
        },
        {
          id: 'delay_mix',
          label: 'Delay Mix',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 24,
          zeroLabel: 'Off',
        },
        {
          id: 'reverb',
          label: 'Reverb',
          kind: 'slider',
          min: 0,
          max: 127,
          defaultValue: 38,
          zeroLabel: 'Off',
        },
      ],
    },
    {
      id: 'ir-cab',
      title: 'Cabinet Sim (IR-CAB)',
      description: 'Select the cabinet Impulse Response slot (0 = off, 1 to 8)',
      controls: [
        {
          id: 'ir_cab',
          label: 'IR-CAB Slot',
          shortHint: '0 = Bypass, 1 to 8 = Cab IR',
          kind: 'select',
          min: 0,
          max: 8,
          defaultValue: 1,
          options: buildIrOptions('Cab IR', 8),
        },
      ],
    },
  ],
};

export const DEVICE_PROFILES: Record<DeviceProfileId, DeviceProfile> = {
  'cube-baby-ac': CUBE_BABY_AC_PROFILE,
  'cube-baby-guitar': CUBE_BABY_GUITAR_PROFILE,
};

export const DEVICE_PROFILE_LIST: readonly DeviceProfile[] = [
  CUBE_BABY_AC_PROFILE,
  CUBE_BABY_GUITAR_PROFILE,
];

export function getDefaultParameterValues(profileId: DeviceProfileId): PresetValues {
  const profile = DEVICE_PROFILES[profileId];
  const values: PresetValues = {};

  for (const group of profile.groups) {
    for (const control of group.controls) {
      values[control.id] = control.defaultValue;
    }
  }

  return values;
}

export function getParameterDefinition(
  profileId: DeviceProfileId,
  paramId: string,
): ParameterDefinition | undefined {
  const profile = DEVICE_PROFILES[profileId];

  for (const group of profile.groups) {
    const found = group.controls.find((control) => control.id === paramId);
    if (found) {
      return found;
    }
  }

  return undefined;
}

export function formatParameterValue(
  param: ParameterDefinition,
  value: number,
): string {
  if (param.kind === 'select' && param.options) {
    const match = param.options.find((option) => option.value === value);
    if (match) {
      return match.value === 0 ? match.label : `${match.label}`;
    }
  }

  if (value === 0 && param.zeroLabel) {
    return `0 (${param.zeroLabel})`;
  }

  return String(value);
}
