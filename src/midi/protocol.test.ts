import {
  buildMwaveSysExFrame,
  buildMwaveWriteMemoryMessage,
  buildParameterMessage,
  buildReadPresetBankMessage,
  buildSavePresetMessage,
  bytesToHex,
  computeMwaveChecksum,
  createMidiDebouncer,
  decode7BitMwave,
  decodeCubeBabyAcBank,
  decodeCubeBabyAcModByte,
  decodeCubeBabyAcSpaceByte,
  decodeMwaveSysExFrame,
  encode7BitMwave,
  encodeCubeBabyAcModByte,
  encodeCubeBabyAcSlot,
  encodeCubeBabyAcSpaceByte,
  MWAVE_MEMORY,
  MWAVE_OPCODES,
  parseIncomingMidiMessage,
} from './protocol';

describe('M-Vave SysEx codec and Cube Baby AC protocol', () => {
  test('computes inverted-sum checksum accurately', () => {
    expect(computeMwaveChecksum([])).toBe(0xff);
    // Reference 0x22 body: [05, 2B, 00, 00, 00, 01, 00, 00, 20] -> sum = 0x51 -> ~0x51 & 0xFF = 0xAE
    expect(
      computeMwaveChecksum([0x05, 0x2b, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x20]),
    ).toBe(0xae);
  });

  test('round-trips 8->7 bit packing and SysEx framing with F0 00 32 header', () => {
    const raw = new Uint8Array([0x00, 0x59, 0x22, 0x09, 0x00, 0x00, 0x05, 0x2b, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x20, 0xae]);
    const packed = encode7BitMwave(raw);
    const unpacked = decode7BitMwave(packed);
    expect(Array.from(unpacked.slice(0, raw.length))).toEqual(Array.from(raw));

    const frame = buildMwaveWriteMemoryMessage(MWAVE_MEMORY.REGION_USER, 0x2b, [0x20]);
    expect(frame[0]).toBe(0xf0);
    expect(frame[1]).toBe(0x00);
    expect(frame[2]).toBe(0x32);
    expect(frame[frame.length - 1]).toBe(0xf7);

    const decoded = decodeMwaveSysExFrame(frame);
    expect(decoded).not.toBeNull();
    expect(decoded?.checksumValid).toBe(true);
    expect(decoded?.cmd).toBe(MWAVE_OPCODES.WRITE_MEMORY);
    expect(Array.from(decoded?.raw ?? [])).toEqual(Array.from(raw));
  });

  test('encodes and decodes MOD split byte around official 7..8 deadzone', () => {
    expect(encodeCubeBabyAcModByte(0, 0)).toBe(8);
    expect(encodeCubeBabyAcModByte(1, 0)).toBe(6);
    expect(encodeCubeBabyAcModByte(7, 0)).toBe(0);
    expect(encodeCubeBabyAcModByte(0, 1)).toBe(9);
    expect(encodeCubeBabyAcModByte(0, 7)).toBe(15);

    expect(decodeCubeBabyAcModByte(0)).toEqual({ chorus: 7, tremolo: 0 });
    expect(decodeCubeBabyAcModByte(6)).toEqual({ chorus: 1, tremolo: 0 });
    expect(decodeCubeBabyAcModByte(7)).toEqual({ chorus: 0, tremolo: 0 });
    expect(decodeCubeBabyAcModByte(8)).toEqual({ chorus: 0, tremolo: 0 });
    expect(decodeCubeBabyAcModByte(9)).toEqual({ chorus: 0, tremolo: 1 });
    expect(decodeCubeBabyAcModByte(15)).toEqual({ chorus: 0, tremolo: 7 });
  });

  test('encodes and decodes SPACE split byte around official 14..17 deadzone', () => {
    expect(encodeCubeBabyAcSpaceByte(0, 0)).toBe(15);
    expect(encodeCubeBabyAcSpaceByte(1, 0)).toBe(13);
    expect(encodeCubeBabyAcSpaceByte(14, 0)).toBe(0);
    expect(encodeCubeBabyAcSpaceByte(0, 1)).toBe(18);
    expect(encodeCubeBabyAcSpaceByte(0, 14)).toBe(31);

    expect(decodeCubeBabyAcSpaceByte(0)).toEqual({ reverb: 14, delay: 0 });
    expect(decodeCubeBabyAcSpaceByte(13)).toEqual({ reverb: 1, delay: 0 });
    expect(decodeCubeBabyAcSpaceByte(14)).toEqual({ reverb: 0, delay: 0 });
    expect(decodeCubeBabyAcSpaceByte(17)).toEqual({ reverb: 0, delay: 0 });
    expect(decodeCubeBabyAcSpaceByte(18)).toEqual({ reverb: 0, delay: 1 });
    expect(decodeCubeBabyAcSpaceByte(31)).toEqual({ reverb: 0, delay: 14 });
  });

  test('decodes real 48-byte factory Cube Baby AC preset bank (A, B, C)', () => {
    const factoryBank = new Uint8Array([
      // Slot A
      0x09, 0x04, 0x32, 0x50, 0x07, 0x64, 0x04, 0x0d, 0x00, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00,
      // Slot B
      0x08, 0x06, 0x60, 0x00, 0x05, 0x64, 0x04, 0x0e, 0x00, 0x02, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00,
      // Slot C
      0x1d, 0x18, 0x3f, 0x00, 0x07, 0x64, 0x04, 0x0f, 0x00, 0x00, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00,
    ]);

    const bank = decodeCubeBabyAcBank(factoryBank);
    expect(bank).not.toBeNull();
    expect(bank?.A).toMatchObject({
      eq_high: 9,
      eq_mid: 4,
      eq_low: 50,
      space_time: 80,
      chorus: 0,
      tremolo: 0,
      volume: 100,
      anti_fb: 4,
      reverb: 1,
      delay: 0,
      compressor: 0,
      ir_cab: 1,
    });
    expect(bank?.B).toMatchObject({ chorus: 2, tremolo: 0, reverb: 0, delay: 0, ir_cab: 2 });
    expect(bank?.C).toMatchObject({ eq_high: 29, eq_mid: 24, eq_low: 63, ir_cab: 0 });

    // Full RX SysEx parsing triggers syncedAcBank
    const rxBody = new Uint8Array(8 + 48);
    rxBody[0] = MWAVE_MEMORY.REGION_USER;
    rxBody[5] = 48;
    rxBody.set(factoryBank, 8);
    const rxFrame = buildMwaveSysExFrame(MWAVE_OPCODES.READ_MEMORY, rxBody);
    const parsed = parseIncomingMidiMessage(rxFrame);
    expect(parsed.kind).toBe('sysex');
    expect(parsed.summary).toContain('48/48B, CS OK');
    expect(parsed.syncedAcBank?.A.ir_cab).toBe(1);
    expect(parsed.syncedAcBank?.B.chorus).toBe(2);
    expect(parsed.syncedAcBank?.C.ir_cab).toBe(0);
  });

  test('builds accurate 1-byte parameter writes, 16-byte slot saves, and CC messages', () => {
    // Write IR-CAB = 7 to Slot C -> address 0x20 + 0x09 = 0x29
    const irFrame = buildParameterMessage('cube-baby-ac', 'ir_cab', 7, 'sysex', { slot: 'C' });
    const decodedIr = decodeMwaveSysExFrame(irFrame);
    expect(decodedIr?.cmd).toBe(MWAVE_OPCODES.WRITE_MEMORY);
    expect(decodedIr?.body[0]).toBe(MWAVE_MEMORY.REGION_USER);
    expect(decodedIr?.body[1]).toBe(0x29);
    expect(decodedIr?.body[8]).toBe(7);

    // Full 16-byte slot save for Slot B -> address 0x10, 16 data bytes
    const slotValues = {
      eq_high: 64,
      eq_mid: 52,
      eq_low: 60,
      space_time: 72,
      chorus: 3,
      tremolo: 0,
      volume: 100,
      anti_fb: 4,
      reverb: 5,
      delay: 0,
      compressor: 2,
      ir_cab: 7,
    };
    const encodedSlot = encodeCubeBabyAcSlot(slotValues);
    expect(encodedSlot.length).toBe(16);
    expect(encodedSlot[0x04]).toBe(4); // Chorus 3 => 7 - 3 = 4
    expect(encodedSlot[0x07]).toBe(9); // Reverb 5 => 14 - 5 = 9
    expect(Array.from(encodedSlot.slice(0x0a, 0x10))).toEqual([1, 1, 1, 0, 0, 0]);

    const saveFrame = buildSavePresetMessage('cube-baby-ac', 'B', slotValues);
    const decodedSave = decodeMwaveSysExFrame(saveFrame);
    expect(decodedSave?.body[1]).toBe(0x10);
    expect(decodedSave?.body[5]).toBe(16);

    // CC fallback mode
    const ccMsg = buildParameterMessage('cube-baby-ac', 'volume', 90, 'cc');
    expect(Array.from(ccMsg)).toEqual([0xb0, 7, 90]);

    // Read bank query matches hardware-verified command bytes
    expect(bytesToHex(buildReadPresetBankMessage())).toBe(
      'F0 00 32 0D 41 00 00 40 02 00 00 00 00 00 06 00 00 4A 01 F7',
    );
  });

  test('parses M-Vave ACK reply cleanly', () => {
    const ackFrame = buildMwaveSysExFrame(MWAVE_OPCODES.ACK, [0x00]);
    const parsed = parseIncomingMidiMessage(ackFrame);
    expect(parsed.kind).toBe('sysex');
    expect(parsed.summary).toContain('ACK (OK');
  });

  test('debounces rapid updates per key and supports cancel and flushAll', () => {
    jest.useFakeTimers();
    const debouncer = createMidiDebouncer(40, 100);
    const calls: number[] = [];

    debouncer.schedule('slider', () => calls.push(1));
    jest.advanceTimersByTime(20);
    debouncer.schedule('slider', () => calls.push(2));
    jest.advanceTimersByTime(40);
    expect(calls).toEqual([2]);

    debouncer.schedule('slider', () => calls.push(3));
    debouncer.cancel('slider');
    jest.advanceTimersByTime(100);
    expect(calls).toEqual([2]);

    debouncer.schedule('slider', () => calls.push(4));
    debouncer.flushAll();
    expect(calls).toEqual([2, 4]);

    jest.useRealTimers();
  });
});
