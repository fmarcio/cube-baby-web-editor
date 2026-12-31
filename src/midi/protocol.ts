import type { DeviceProfileId, HardwareSlot, PresetValues } from './presetTypes';

/**
 * ============================================================================
 * MIDI PROTOCOL — M-VAVE CUBE BABY AC & CUBE BABY (GUITAR)
 * ============================================================================
 * Real M-Vave / Cuvave / Sinco framing over USB-MIDI SysEx:
 *
 * Raw 8-bit internal frame (before bit-packing):
 *   [0x00, 0x59, cmd, len_lo, len_mid, len_hi, ...body, cs]
 *   - sync: 0x00 0x59 (8->7 bit packed becomes 0x00 0x32 -> "F0 00 32 ... F7")
 *   - cmd:  0x00 = ACK (status 0x00 = OK)
 *           0x11 = Identify / NameVersion (read-only)
 *           0x22 = Write Memory (type u8, addr u32 LE, len u24 LE, data[N])
 *           0x23 = Read Memory  (type u8, addr u32 LE, len u24 LE)
 *   - len:  body byte length encoded as uint24 little-endian (3 bytes)
 *   - cs:   (~sum(body)) & 0xFF (checksum over `body`; empty body => 0xFF)
 *
 * 8->7 bit packing (LSB-first):
 *   Each output byte k extracts stream bits [7k .. 7k+6] from the raw frame,
 *   with 1 trailing flush byte (packed length = n + floor(n / 7) + 1),
 *   wrapped in 0xF0 ... 0xF7.
 *
 * HARDWARE-VERIFIED MEMORY MAP — M-Vave Cube Baby AC (reg=0x05 @ 0x00000000):
 *   3 consecutive 16-byte slots (Slot A = 0x00, Slot B = 0x10, Slot C = 0x20):
 *     +0x00: eq_high     (TREB, 0..127)
 *     +0x01: eq_mid      (MID,  0..127)
 *     +0x02: eq_low      (BASS, 0..127)
 *     +0x03: space_time  (TIME, 0..127; Delay repeat time / Reverb tail)
 *     +0x04: mod         (MOD,  0..15; 0..6 = Chorus, 7..8 = Off, 9..15 = Tremolo)
 *     +0x05: volume      (Preset master level, 0..127)
 *     +0x06: anti_fb     (ANTI FB, 0..8)
 *     +0x07: space       (SPACE, 0..31; 0..13 = Reverb, 14..17 = Off, 18..31 = Delay)
 *     +0x08: compressor  (COMP, 0..8)
 *     +0x09: ir_cab      (IR CAB, 0..8; 0 = Off)
 *     +0x0A..0x0C: 01 01 01 (preserved firmware constants)
 *     +0x0D..0x0F: 00 00 00 (padding)
 */

export type ProtocolTransportMode = 'sysex' | 'cc';

export const DEFAULT_PROTOCOL_MODE: ProtocolTransportMode = 'sysex';
export const DEFAULT_MIDI_CHANNEL = 0; // MIDI Channel 1 (0-indexed: 0x00 .. 0x0F)
export const DEFAULT_MIDI_DEBOUNCE_MS = 40;
export const DEFAULT_MIDI_MAX_WAIT_MS = 85;

export const MIDI_STATUS = {
  CONTROL_CHANGE: 0xb0,
  PROGRAM_CHANGE: 0xc0,
  SYSEX_START: 0xf0,
  SYSEX_END: 0xf7,
} as const;

export const MWAVE_SYNC_HEADER = [0x00, 0x59] as const;

export const MWAVE_OPCODES = {
  ACK: 0x00,
  IDENTIFY: 0x11,
  ERASE_MEMORY: 0x21,
  WRITE_MEMORY: 0x22,
  READ_MEMORY: 0x23,
  REGISTER_WRITE: 0x24,
} as const;

export const MWAVE_MEMORY = {
  REGION_DEV: 0x04,
  REGION_USER: 0x05,
  PERSISTENT_PRESETS_ADDR: 0x00000000,
  LIVE_RAM_BASE_ADDR: 0x80000000,
  SLOT_STRIDE: 16,
  PRESET_BANK_LENGTH: 48, // 3 slots (A, B, C) x 16 bytes
} as const;

/**
 * Hardware-verified byte offsets within each 16-byte Cube Baby AC preset slot.
 */
export const CUBE_BABY_AC_SLOT_OFFSETS = {
  eq_high: 0x00,
  eq_mid: 0x01,
  eq_low: 0x02,
  space_time: 0x03, // TIME knob (Delay repeat speed / Reverb tail)
  mod: 0x04, // MOD knob: 0..6 = Chorus, 7..8 = Off, 9..15 = Tremolo
  volume: 0x05,
  anti_fb: 0x06,
  space: 0x07, // SPACE knob: 0..13 = Reverb, 14..17 = Off, 18..31 = Delay
  compressor: 0x08,
  ir_cab: 0x09,
} as const;

export const CUBE_BABY_AC_MOD_OFF = 8; // Official manual deadzone: 7..8 = Off
export const CUBE_BABY_AC_SPACE_OFF = 15; // Official manual deadzone: 14..17 = Off

/**
 * Provisional SysEx header used only for the Cube Baby (Guitar) profile
 * until its memory offsets are captured from physical hardware.
 */
export const SYSEX_MANUFACTURER_HEADER = [0x7d, 0x4d, 0x56] as const;
export const SYSEX_USE_CHECKSUM = false;

export const PROTOCOL_OPCODES = {
  IDENTIFY: 0x01,
  REQUEST_STATE: 0x02,
  SET_PARAMETER: 0x10,
  SELECT_PRESET: 0x20,
  SAVE_PRESET: 0x21,
} as const;

export const HARDWARE_SLOT_BYTES: Record<HardwareSlot, number> = {
  A: 0x00,
  B: 0x01,
  C: 0x02,
};

export interface ParameterProtocolSpec {
  sysexParamId: number;
  ccNumber: number;
  min: number;
  max: number;
}

export interface DeviceProtocolDefinition {
  profileId: DeviceProfileId;
  modelId: number;
  midiChannel: number;
  presetSlotBytes: Record<HardwareSlot, number>;
  parameters: Record<string, ParameterProtocolSpec>;
}

export const DEVICE_PROTOCOLS: Record<DeviceProfileId, DeviceProtocolDefinition> = {
  'cube-baby-ac': {
    profileId: 'cube-baby-ac',
    modelId: 0x02,
    midiChannel: DEFAULT_MIDI_CHANNEL,
    presetSlotBytes: { ...HARDWARE_SLOT_BYTES },
    parameters: {
      volume: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.volume, ccNumber: 7, min: 0, max: 127 },
      compressor: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.compressor, ccNumber: 20, min: 0, max: 8 },
      eq_low: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.eq_low, ccNumber: 21, min: 0, max: 127 },
      eq_mid: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.eq_mid, ccNumber: 22, min: 0, max: 127 },
      eq_high: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.eq_high, ccNumber: 23, min: 0, max: 127 },
      anti_fb: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.anti_fb, ccNumber: 24, min: 0, max: 8 },
      chorus: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.mod, ccNumber: 25, min: 0, max: 7 },
      tremolo: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.mod, ccNumber: 26, min: 0, max: 7 },
      reverb: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.space, ccNumber: 27, min: 0, max: 14 },
      delay: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.space, ccNumber: 28, min: 0, max: 14 },
      space_time: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.space_time, ccNumber: 30, min: 0, max: 127 },
      ir_cab: { sysexParamId: CUBE_BABY_AC_SLOT_OFFSETS.ir_cab, ccNumber: 29, min: 0, max: 8 },
    },
  },
  'cube-baby-guitar': {
    profileId: 'cube-baby-guitar',
    modelId: 0x01,
    midiChannel: DEFAULT_MIDI_CHANNEL,
    presetSlotBytes: { ...HARDWARE_SLOT_BYTES },
    parameters: {
      preamp_type: { sysexParamId: 0x01, ccNumber: 20, min: 1, max: 9 },
      gain: { sysexParamId: 0x02, ccNumber: 21, min: 0, max: 127 },
      tone: { sysexParamId: 0x03, ccNumber: 22, min: 0, max: 127 },
      chorus: { sysexParamId: 0x04, ccNumber: 23, min: 0, max: 127 },
      phaser: { sysexParamId: 0x05, ccNumber: 24, min: 0, max: 127 },
      tremolo: { sysexParamId: 0x06, ccNumber: 25, min: 0, max: 127 },
      delay_time: { sysexParamId: 0x07, ccNumber: 26, min: 0, max: 127 },
      delay_feedback: { sysexParamId: 0x08, ccNumber: 27, min: 0, max: 127 },
      delay_mix: { sysexParamId: 0x09, ccNumber: 28, min: 0, max: 127 },
      reverb: { sysexParamId: 0x0a, ccNumber: 29, min: 0, max: 127 },
      ir_cab: { sysexParamId: 0x0b, ccNumber: 30, min: 0, max: 8 },
    },
  },
};

export function clampMidiByte(value: number, min = 0, max = 127): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  const clamped = Math.min(max, Math.max(min, rounded));
  return clamped & 0x7f;
}

export function compute7BitChecksum(payload: readonly number[]): number {
  let sum = 0;
  for (const byte of payload) {
    sum += byte & 0x7f;
  }
  return sum & 0x7f;
}

/**
 * M-Vave / Sinco inverted-sum checksum: `(~sum(body)) & 0xFF`.
 */
export function computeMwaveChecksum(body: Uint8Array | readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    sum = (sum + (body[i] ?? 0)) & 0xff;
  }
  return (~sum) & 0xff;
}

/**
 * LSB-first 8->7 bit packing used by M-Vave devices over USB-MIDI SysEx.
 */
export function encode7BitMwave(raw: Uint8Array): Uint8Array {
  const n = raw.length;
  if (n === 0) {
    return new Uint8Array(0);
  }

  const outLen = n + Math.floor(n / 7) + 1;
  const out = new Uint8Array(outLen);
  const totalInputBits = n * 8;

  for (let k = 0; k < outLen; k += 1) {
    let value = 0;
    for (let b = 0; b < 7; b += 1) {
      const bitIndex = k * 7 + b;
      if (bitIndex < totalInputBits) {
        const byteIdx = bitIndex >> 3;
        const bitInByte = bitIndex & 7;
        const bit = ((raw[byteIdx] ?? 0) >> bitInByte) & 1;
        value |= bit << b;
      }
    }
    out[k] = value & 0x7f;
  }

  return out;
}

/**
 * LSB-first 7->8 bit unpacking for M-Vave SysEx frames (`F0 00 32 ... F7`).
 */
export function decode7BitMwave(packed: Uint8Array): Uint8Array {
  const totalBits = packed.length * 7;
  const outLen = Math.floor(totalBits / 8);
  const out = new Uint8Array(outLen);

  for (let i = 0; i < outLen; i += 1) {
    let value = 0;
    for (let b = 0; b < 8; b += 1) {
      const bitIndex = i * 8 + b;
      const srcIdx = Math.floor(bitIndex / 7);
      const srcBit = bitIndex % 7;
      const bit = ((packed[srcIdx] ?? 0) >> srcBit) & 1;
      value |= bit << b;
    }
    out[i] = value & 0xff;
  }

  return out;
}

/**
 * Builds a complete M-Vave / Sinco SysEx frame (`F0 00 32 ... F7`).
 */
export function buildMwaveSysExFrame(
  cmd: number,
  body: Uint8Array | readonly number[] = [],
): Uint8Array {
  const bodyLen = body.length;
  const raw = new Uint8Array(6 + bodyLen + 1);

  raw[0] = MWAVE_SYNC_HEADER[0];
  raw[1] = MWAVE_SYNC_HEADER[1];
  raw[2] = cmd & 0xff;
  raw[3] = bodyLen & 0xff;
  raw[4] = (bodyLen >> 8) & 0xff;
  raw[5] = (bodyLen >> 16) & 0xff;

  for (let i = 0; i < bodyLen; i += 1) {
    raw[6 + i] = (body[i] ?? 0) & 0xff;
  }

  raw[6 + bodyLen] = computeMwaveChecksum(body);

  const packed = encode7BitMwave(raw);
  const frame = new Uint8Array(packed.length + 2);
  frame[0] = MIDI_STATUS.SYSEX_START;
  frame.set(packed, 1);
  frame[frame.length - 1] = MIDI_STATUS.SYSEX_END;
  return frame;
}

export interface DecodedMwaveFrame {
  cmd: number;
  body: Uint8Array;
  checksum: number;
  expectedChecksum: number;
  checksumValid: boolean;
  raw: Uint8Array;
}

export function decodeMwaveSysExFrame(sysex: Uint8Array): DecodedMwaveFrame | null {
  if (
    sysex.length < 10 ||
    sysex[0] !== MIDI_STATUS.SYSEX_START ||
    sysex[sysex.length - 1] !== MIDI_STATUS.SYSEX_END
  ) {
    return null;
  }

  const packed = sysex.subarray(1, sysex.length - 1);
  const unpacked = decode7BitMwave(packed);

  if (
    unpacked.length < 7 ||
    unpacked[0] !== MWAVE_SYNC_HEADER[0] ||
    unpacked[1] !== MWAVE_SYNC_HEADER[1]
  ) {
    return null;
  }

  const cmd = unpacked[2] ?? 0;
  const bodyLen =
    (unpacked[3] ?? 0) | ((unpacked[4] ?? 0) << 8) | ((unpacked[5] ?? 0) << 16);

  if (6 + bodyLen + 1 > unpacked.length) {
    return null;
  }

  const body = unpacked.slice(6, 6 + bodyLen);
  const checksum = unpacked[6 + bodyLen] ?? 0;
  const expectedChecksum = computeMwaveChecksum(body);

  return {
    cmd,
    body,
    checksum,
    expectedChecksum,
    checksumValid: checksum === expectedChecksum,
    raw: unpacked.slice(0, 6 + bodyLen + 1),
  };
}

/**
 * Converts independent Chorus (0..7) and Tremolo (0..7) sliders into the single
 * Cube Baby AC MOD byte (0..15) according to the official user manual:
 * - 0..6  = Chorus (6 = light, 0 = max)
 * - 7..8  = Off (center deadzone)
 * - 9..15 = Tremolo (9 = light, 15 = max)
 */
export function encodeCubeBabyAcModByte(chorus: number, tremolo: number): number {
  const cleanTremolo = clampMidiByte(tremolo, 0, 7);
  const cleanChorus = clampMidiByte(chorus, 0, 7);
  if (cleanTremolo > 0) {
    return 8 + cleanTremolo;
  }
  if (cleanChorus > 0) {
    return 7 - cleanChorus;
  }
  return CUBE_BABY_AC_MOD_OFF;
}

export function decodeCubeBabyAcModByte(rawByte: number): {
  chorus: number;
  tremolo: number;
} {
  const clamped = clampMidiByte(rawByte, 0, 15);
  if (clamped <= 6) {
    return { chorus: 7 - clamped, tremolo: 0 };
  }
  if (clamped >= 9) {
    return { chorus: 0, tremolo: clamped - 8 };
  }
  return { chorus: 0, tremolo: 0 };
}

/**
 * Converts independent Reverb (0..14) and Delay (0..14) sliders into the single
 * Cube Baby AC SPACE byte (0..31) according to the official user manual:
 * - 0..13  = Reverb (13 = light, 0 = max)
 * - 14..17 = Off (center deadzone)
 * - 18..31 = Delay (18 = light, 31 = max)
 */
export function encodeCubeBabyAcSpaceByte(reverb: number, delay: number): number {
  const cleanDelay = clampMidiByte(delay, 0, 14);
  const cleanReverb = clampMidiByte(reverb, 0, 14);
  if (cleanDelay > 0) {
    return 17 + cleanDelay;
  }
  if (cleanReverb > 0) {
    return 14 - cleanReverb;
  }
  return CUBE_BABY_AC_SPACE_OFF;
}

export function decodeCubeBabyAcSpaceByte(rawByte: number): {
  reverb: number;
  delay: number;
} {
  const clamped = clampMidiByte(rawByte, 0, 31);
  if (clamped <= 13) {
    return { reverb: 14 - clamped, delay: 0 };
  }
  if (clamped >= 18) {
    return { reverb: 0, delay: clamped - 17 };
  }
  return { reverb: 0, delay: 0 };
}

/**
 * Decodes a 16-byte Cube Baby AC preset block into `PresetValues`.
 */
export function decodeCubeBabyAcSlot(slotBytes: Uint8Array): PresetValues {
  const mod = decodeCubeBabyAcModByte(
    slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.mod] ?? CUBE_BABY_AC_MOD_OFF,
  );
  const space = decodeCubeBabyAcSpaceByte(
    slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.space] ?? CUBE_BABY_AC_SPACE_OFF,
  );
  return {
    eq_high: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_high] ?? 64, 0, 127),
    eq_mid: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_mid] ?? 64, 0, 127),
    eq_low: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_low] ?? 64, 0, 127),
    space_time: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.space_time] ?? 80, 0, 127),
    chorus: mod.chorus,
    tremolo: mod.tremolo,
    volume: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.volume] ?? 100, 0, 127),
    anti_fb: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.anti_fb] ?? 4, 0, 8),
    reverb: space.reverb,
    delay: space.delay,
    compressor: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.compressor] ?? 0, 0, 8),
    ir_cab: clampMidiByte(slotBytes[CUBE_BABY_AC_SLOT_OFFSETS.ir_cab] ?? 1, 0, 8),
  };
}

/**
 * Decodes the full 48-byte bank (`0x05 @ 0x00000000`) into hardware slots A, B, and C.
 */
export function decodeCubeBabyAcBank(
  bankBytes: Uint8Array,
): Record<HardwareSlot, PresetValues> | null {
  if (bankBytes.length < MWAVE_MEMORY.PRESET_BANK_LENGTH) {
    return null;
  }

  return {
    A: decodeCubeBabyAcSlot(bankBytes.subarray(0, 16)),
    B: decodeCubeBabyAcSlot(bankBytes.subarray(16, 32)),
    C: decodeCubeBabyAcSlot(bankBytes.subarray(32, 48)),
  };
}

/**
 * Encodes Cube Baby AC `PresetValues` into a 16-byte hardware slot block for `0x22` writes.
 */
export function encodeCubeBabyAcSlot(values: PresetValues): Uint8Array {
  const bytes = new Uint8Array(MWAVE_MEMORY.SLOT_STRIDE);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_high] = clampMidiByte(values.eq_high ?? 64, 0, 127);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_mid] = clampMidiByte(values.eq_mid ?? 64, 0, 127);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.eq_low] = clampMidiByte(values.eq_low ?? 64, 0, 127);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.space_time] = clampMidiByte(values.space_time ?? 80, 0, 127);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.mod] = encodeCubeBabyAcModByte(
    values.chorus ?? 0,
    values.tremolo ?? 0,
  );
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.volume] = clampMidiByte(values.volume ?? 100, 0, 127);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.anti_fb] = clampMidiByte(values.anti_fb ?? 4, 0, 8);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.space] = encodeCubeBabyAcSpaceByte(
    values.reverb ?? 0,
    values.delay ?? 0,
  );
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.compressor] = clampMidiByte(values.compressor ?? 0, 0, 8);
  bytes[CUBE_BABY_AC_SLOT_OFFSETS.ir_cab] = clampMidiByte(values.ir_cab ?? 1, 0, 8);
  // Constant tail bytes observed across all 3 slots in real Cube Baby AC firmware
  bytes[0x0a] = 0x01;
  bytes[0x0b] = 0x01;
  bytes[0x0c] = 0x01;
  bytes[0x0d] = 0x00;
  bytes[0x0e] = 0x00;
  bytes[0x0f] = 0x00;
  return bytes;
}

/**
 * M-Vave read-only Identify / NameVersion query (`0x11`).
 */
export function buildIdentifyMessage(_profileId?: DeviceProfileId): Uint8Array {
  return buildMwaveSysExFrame(MWAVE_OPCODES.IDENTIFY, []);
}

/**
 * M-Vave read-only Memory Read command (`0x23`).
 * Body (8 bytes): [regionType(u8), address(u32 LE), length(u24 LE)]
 */
export function buildMwaveReadMemoryMessage(
  regionType: number,
  address: number,
  length: number,
): Uint8Array {
  const addr = address >>> 0;
  const len = length >>> 0;
  const body = new Uint8Array([
    regionType & 0xff,
    addr & 0xff,
    (addr >>> 8) & 0xff,
    (addr >>> 16) & 0xff,
    (addr >>> 24) & 0xff,
    len & 0xff,
    (len >>> 8) & 0xff,
    (len >>> 16) & 0xff,
  ]);

  return buildMwaveSysExFrame(MWAVE_OPCODES.READ_MEMORY, body);
}

/**
 * M-Vave Memory Write command (`0x22`).
 * Body (8 + N bytes): [regionType(u8), address(u32 LE), dataLen(u24 LE), ...data]
 */
export function buildMwaveWriteMemoryMessage(
  regionType: number,
  address: number,
  data: Uint8Array | readonly number[],
): Uint8Array {
  const addr = address >>> 0;
  const dataLen = data.length >>> 0;
  const body = new Uint8Array(8 + dataLen);

  body[0] = regionType & 0xff;
  body[1] = addr & 0xff;
  body[2] = (addr >>> 8) & 0xff;
  body[3] = (addr >>> 16) & 0xff;
  body[4] = (addr >>> 24) & 0xff;
  body[5] = dataLen & 0xff;
  body[6] = (dataLen >>> 8) & 0xff;
  body[7] = (dataLen >>> 16) & 0xff;

  for (let i = 0; i < dataLen; i += 1) {
    body[8 + i] = (data[i] ?? 0) & 0xff;
  }

  return buildMwaveSysExFrame(MWAVE_OPCODES.WRITE_MEMORY, body);
}

export function buildReadPresetBankMessage(): Uint8Array {
  return buildMwaveReadMemoryMessage(
    MWAVE_MEMORY.REGION_USER,
    MWAVE_MEMORY.PERSISTENT_PRESETS_ADDR,
    MWAVE_MEMORY.PRESET_BANK_LENGTH,
  );
}

export function buildReadLiveRamMessage(): Uint8Array {
  return buildMwaveReadMemoryMessage(
    MWAVE_MEMORY.REGION_USER,
    MWAVE_MEMORY.LIVE_RAM_BASE_ADDR,
    MWAVE_MEMORY.PRESET_BANK_LENGTH,
  );
}

export function buildReadDevRegionMessage(): Uint8Array {
  return buildMwaveReadMemoryMessage(
    MWAVE_MEMORY.REGION_DEV,
    0x00000000,
    MWAVE_MEMORY.PRESET_BANK_LENGTH,
  );
}

export function buildReadPresetExtraMessage(): Uint8Array {
  return buildMwaveReadMemoryMessage(
    MWAVE_MEMORY.REGION_USER,
    MWAVE_MEMORY.PRESET_BANK_LENGTH,
    MWAVE_MEMORY.PRESET_BANK_LENGTH,
  );
}

export function buildSysExFrame(
  profileId: DeviceProfileId,
  opcode: number,
  payload: readonly number[] = [],
): Uint8Array {
  const protocol = DEVICE_PROTOCOLS[profileId];
  const body: number[] = [
    ...SYSEX_MANUFACTURER_HEADER,
    protocol.modelId & 0x7f,
    opcode & 0x7f,
    ...payload.map((byte) => byte & 0x7f),
  ];

  if (SYSEX_USE_CHECKSUM) {
    body.push(compute7BitChecksum(body));
  }

  return new Uint8Array([MIDI_STATUS.SYSEX_START, ...body, MIDI_STATUS.SYSEX_END]);
}

export function buildRequestStateMessage(
  _profileId: DeviceProfileId,
  _slot?: HardwareSlot,
): Uint8Array {
  return buildReadPresetBankMessage();
}

export interface ParameterMessageContext {
  slot?: HardwareSlot;
  currentValues?: PresetValues;
}

/**
 * Builds the MIDI payload to update a pedal parameter:
 * - Cube Baby AC in 'sysex' mode: real M-Vave `0x22` 1-byte Memory Write at
 *   `0x05 @ (slotIndex * 16 + fieldOffset)`.
 * - 'cc' mode: standard Control Change `[B0 | ch, ccNumber, value]`.
 * - Cube Baby Guitar in 'sysex' mode: provisional frame pending hardware capture.
 */
export function buildParameterMessage(
  profileId: DeviceProfileId,
  paramId: string,
  rawValue: number,
  mode: ProtocolTransportMode = DEFAULT_PROTOCOL_MODE,
  context: ParameterMessageContext = {},
): Uint8Array {
  const protocol = DEVICE_PROTOCOLS[profileId];
  const spec = protocol.parameters[paramId];

  if (!spec) {
    throw new Error(
      `Parameter "${paramId}" is not mapped in protocol for profile "${profileId}".`,
    );
  }

  const valueByte = clampMidiByte(rawValue, spec.min, spec.max);

  if (mode === 'cc') {
    const status = MIDI_STATUS.CONTROL_CHANGE | (protocol.midiChannel & 0x0f);
    return new Uint8Array([status, spec.ccNumber & 0x7f, valueByte]);
  }

  if (profileId === 'cube-baby-ac') {
    const slot: HardwareSlot = context.slot ?? 'C';
    const slotBase = HARDWARE_SLOT_BYTES[slot] * MWAVE_MEMORY.SLOT_STRIDE;

    let hardwareByte = valueByte;
    if (paramId === 'chorus') {
      const tremolo = valueByte > 0 ? 0 : (context.currentValues?.tremolo ?? 0);
      hardwareByte = encodeCubeBabyAcModByte(valueByte, tremolo);
    } else if (paramId === 'tremolo') {
      const chorus = valueByte > 0 ? 0 : (context.currentValues?.chorus ?? 0);
      hardwareByte = encodeCubeBabyAcModByte(chorus, valueByte);
    } else if (paramId === 'reverb') {
      const delay = valueByte > 0 ? 0 : (context.currentValues?.delay ?? 0);
      hardwareByte = encodeCubeBabyAcSpaceByte(valueByte, delay);
    } else if (paramId === 'delay') {
      const reverb = valueByte > 0 ? 0 : (context.currentValues?.reverb ?? 0);
      hardwareByte = encodeCubeBabyAcSpaceByte(reverb, valueByte);
    }

    return buildMwaveWriteMemoryMessage(
      MWAVE_MEMORY.REGION_USER,
      slotBase + spec.sysexParamId,
      [hardwareByte],
    );
  }

  return buildSysExFrame(profileId, PROTOCOL_OPCODES.SET_PARAMETER, [
    spec.sysexParamId,
    valueByte,
  ]);
}

/**
 * Builds the MIDI message for selecting one of the 3 hardware slots (A, B, C).
 */
export function buildSelectPresetMessage(
  profileId: DeviceProfileId,
  slot: HardwareSlot,
  mode: ProtocolTransportMode = DEFAULT_PROTOCOL_MODE,
): Uint8Array {
  const protocol = DEVICE_PROTOCOLS[profileId];
  const slotByte = protocol.presetSlotBytes[slot];

  if (mode === 'cc') {
    const status = MIDI_STATUS.PROGRAM_CHANGE | (protocol.midiChannel & 0x0f);
    return new Uint8Array([status, slotByte & 0x7f]);
  }

  return buildSysExFrame(profileId, PROTOCOL_OPCODES.SELECT_PRESET, [slotByte]);
}

/**
 * Builds the command to persist a full slot on hardware:
 * - Cube Baby AC: writes the complete 16-byte slot block via `0x22` at `0x05 @ (slotIndex * 16)`.
 * - Cube Baby Guitar: provisional frame pending hardware capture.
 */
export function buildSavePresetMessage(
  profileId: DeviceProfileId,
  slot: HardwareSlot,
  values?: PresetValues,
): Uint8Array {
  if (profileId === 'cube-baby-ac' && values) {
    const slotBase = HARDWARE_SLOT_BYTES[slot] * MWAVE_MEMORY.SLOT_STRIDE;
    const slotBytes = encodeCubeBabyAcSlot(values);
    return buildMwaveWriteMemoryMessage(MWAVE_MEMORY.REGION_USER, slotBase, slotBytes);
  }

  const protocol = DEVICE_PROTOCOLS[profileId];
  const slotByte = protocol.presetSlotBytes[slot];
  return buildSysExFrame(profileId, PROTOCOL_OPCODES.SAVE_PRESET, [slotByte]);
}

/**
 * Converts a `PresetValues` map into outbound MIDI message(s) to apply a preset.
 */
export function buildApplyPresetMessages(
  profileId: DeviceProfileId,
  values: PresetValues,
  mode: ProtocolTransportMode = DEFAULT_PROTOCOL_MODE,
  slot: HardwareSlot = 'C',
): Array<{ paramId: string; value: number; bytes: Uint8Array }> {
  if (profileId === 'cube-baby-ac' && mode === 'sysex') {
    return [
      {
        paramId: `slot_${slot}`,
        value: HARDWARE_SLOT_BYTES[slot],
        bytes: buildSavePresetMessage(profileId, slot, values),
      },
    ];
  }

  const protocol = DEVICE_PROTOCOLS[profileId];
  const messages: Array<{ paramId: string; value: number; bytes: Uint8Array }> = [];

  for (const [paramId, spec] of Object.entries(protocol.parameters)) {
    const candidate = values[paramId];
    if (typeof candidate !== 'number') {
      continue;
    }

    const clamped = clampMidiByte(candidate, spec.min, spec.max);
    messages.push({
      paramId,
      value: clamped,
      bytes: buildParameterMessage(profileId, paramId, clamped, mode, {
        slot,
        currentValues: values,
      }),
    });
  }

  return messages;
}

export function bytesToHex(bytes: Uint8Array | readonly number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    parts.push((byte & 0xff).toString(16).toUpperCase().padStart(2, '0'));
  }
  return parts.join(' ');
}

function bytesToPrintableAscii(bytes: Uint8Array): string {
  let text = '';
  for (let i = 0; i < bytes.length; i += 1) {
    const code = bytes[i] ?? 0;
    if (code >= 32 && code <= 126) {
      text += String.fromCharCode(code);
    } else if (code === 0 && text.length > 0) {
      text += ' ';
    }
  }
  return text.trim();
}

export interface ParsedMidiMessage {
  kind: 'sysex' | 'cc' | 'pc' | 'realtime' | 'other';
  detectedProfileId?: DeviceProfileId;
  summary: string;
  decodedDetail?: string;
  /** Decoded A/B/C bank when a 48-byte `0x23` reply for `0x05 @ 0x00000000` arrives. */
  syncedAcBank?: Record<HardwareSlot, PresetValues>;
}

export function parseIncomingMidiMessage(data: Uint8Array): ParsedMidiMessage {
  const status = data[0];
  if (status === undefined) {
    return { kind: 'other', summary: 'Empty packet' };
  }

  if (status === MIDI_STATUS.SYSEX_START) {
    const mwave = decodeMwaveSysExFrame(data);
    if (mwave) {
      const csStatus = mwave.checksumValid ? 'CS OK' : 'CS ERR';
      const cmdHex = `0x${mwave.cmd.toString(16).toUpperCase().padStart(2, '0')}`;

      if (mwave.cmd === MWAVE_OPCODES.IDENTIFY) {
        const ascii = bytesToPrintableAscii(mwave.body);
        const detectedProfileId: DeviceProfileId | undefined = /ac/i.test(ascii)
          ? 'cube-baby-ac'
          : /cube\s*baby/i.test(ascii)
            ? 'cube-baby-guitar'
            : undefined;

        return {
          kind: 'sysex',
          detectedProfileId,
          summary: `M-Vave Identify (${csStatus}): ${ascii || `${mwave.body.length}B`}`,
          decodedDetail: `UNPACKED [${cmdHex}]: ${bytesToHex(mwave.body)}`,
        };
      }

      if (mwave.cmd === MWAVE_OPCODES.READ_MEMORY && mwave.body.length >= 8) {
        const region = mwave.body[0] ?? 0;
        const addr =
          ((mwave.body[1] ?? 0) |
            ((mwave.body[2] ?? 0) << 8) |
            ((mwave.body[3] ?? 0) << 16) |
            ((mwave.body[4] ?? 0) << 24)) >>>
          0;
        const readLen =
          (mwave.body[5] ?? 0) |
          ((mwave.body[6] ?? 0) << 8) |
          ((mwave.body[7] ?? 0) << 16);
        const memData = mwave.body.subarray(8);
        const addrHex = `0x${addr.toString(16).toUpperCase().padStart(8, '0')}`;
        let formattedData = `DATA: ${bytesToHex(memData)}`;
        if (memData.length === 48) {
          formattedData = [
            `+00 (A): ${bytesToHex(memData.subarray(0, 16))}`,
            `+10 (B): ${bytesToHex(memData.subarray(16, 32))}`,
            `+20 (C): ${bytesToHex(memData.subarray(32, 48))}`,
          ].join('\n');
        }

        const syncedAcBank =
          mwave.checksumValid &&
          region === MWAVE_MEMORY.REGION_USER &&
          addr === MWAVE_MEMORY.PERSISTENT_PRESETS_ADDR &&
          memData.length === MWAVE_MEMORY.PRESET_BANK_LENGTH
            ? decodeCubeBabyAcBank(memData) ?? undefined
            : undefined;

        return {
          kind: 'sysex',
          summary: `M-Vave Read reg=0x${region.toString(16).toUpperCase().padStart(2, '0')} @ ${addrHex} (${memData.length}/${readLen}B, ${csStatus})`,
          decodedDetail: formattedData,
          syncedAcBank,
        };
      }

      if (mwave.cmd === MWAVE_OPCODES.ACK || mwave.cmd === MWAVE_OPCODES.WRITE_MEMORY) {
        const statusCode = mwave.body[0] ?? 0;
        const statusText =
          statusCode === 0 ? 'OK' : `status=0x${statusCode.toString(16).toUpperCase()}`;
        return {
          kind: 'sysex',
          summary: `M-Vave ACK (${statusText}, ${csStatus})`,
          decodedDetail: `ACK RAW: ${bytesToHex(mwave.raw)}`,
        };
      }

      return {
        kind: 'sysex',
        summary: `M-Vave cmd ${cmdHex} (${mwave.body.length}B, ${csStatus})`,
        decodedDetail: `RAW: ${bytesToHex(mwave.raw)}`,
      };
    }

    return {
      kind: 'sysex',
      summary: `SysEx (${data.length} bytes)`,
    };
  }

  const command = status & 0xf0;
  const channel = (status & 0x0f) + 1;

  if (command === MIDI_STATUS.CONTROL_CHANGE && data.length >= 3) {
    return {
      kind: 'cc',
      summary: `CC#${data[1]} = ${data[2]} (Ch ${channel})`,
    };
  }

  if (command === MIDI_STATUS.PROGRAM_CHANGE && data.length >= 2) {
    return {
      kind: 'pc',
      summary: `Program Change #${data[1]} (Ch ${channel})`,
    };
  }

  if (status >= 0xf8) {
    return {
      kind: 'realtime',
      summary: `System Realtime 0x${status.toString(16).toUpperCase()}`,
    };
  }

  return {
    kind: 'other',
    summary: `MIDI 0x${status.toString(16).toUpperCase()} (${data.length} bytes)`,
  };
}

export interface MidiDebouncer {
  schedule(key: string, task: () => void): void;
  flush(key: string): void;
  flushAll(): void;
  cancel(key: string): void;
  cancelAll(): void;
}

interface PendingDebounceEntry {
  timerId: ReturnType<typeof setTimeout>;
  firstScheduledAt: number;
  task: () => void;
}

/**
 * Per-key debounce (~40ms, maxWait ~85ms) to keep USB-MIDI traffic smooth
 * while dragging sliders without choking the port or dropping final values.
 */
export function createMidiDebouncer(
  delayMs = DEFAULT_MIDI_DEBOUNCE_MS,
  maxWaitMs = DEFAULT_MIDI_MAX_WAIT_MS,
): MidiDebouncer {
  const entries = new Map<string, PendingDebounceEntry>();

  const runEntry = (key: string) => {
    const entry = entries.get(key);
    if (!entry) {
      return;
    }
    clearTimeout(entry.timerId);
    entries.delete(key);
    entry.task();
  };

  return {
    schedule(key, task) {
      const now = Date.now();
      const existing = entries.get(key);

      if (existing) {
        clearTimeout(existing.timerId);
      }

      const firstScheduledAt = existing ? existing.firstScheduledAt : now;
      const elapsed = now - firstScheduledAt;
      const remainingMaxWait = Math.max(0, maxWaitMs - elapsed);
      const effectiveDelay = Math.min(delayMs, remainingMaxWait);

      const timerId = setTimeout(() => {
        runEntry(key);
      }, effectiveDelay);

      entries.set(key, {
        timerId,
        firstScheduledAt,
        task,
      });
    },

    flush(key) {
      runEntry(key);
    },

    flushAll() {
      const keys = Array.from(entries.keys());
      for (const key of keys) {
        runEntry(key);
      }
    },

    cancel(key) {
      const entry = entries.get(key);
      if (!entry) {
        return;
      }
      clearTimeout(entry.timerId);
      entries.delete(key);
    },

    cancelAll() {
      for (const entry of entries.values()) {
        clearTimeout(entry.timerId);
      }
      entries.clear();
    },
  };
}
