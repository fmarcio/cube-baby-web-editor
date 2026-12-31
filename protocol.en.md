# MIDI Protocol — M-Vave Cube Baby AC & Cube Baby (Guitar)

> **Language / Idioma:** English | [Português (BR) (`protocol.md`)](./protocol.md)

This document describes the current command map implemented in `src/midi/protocol.ts` for the **M-Vave Cube Baby AC (Acoustic)** and **M-Vave Cube Baby (Guitar)** pedals over the **WebMIDI API (`sysex: true`)**.

> **Protocol Status:**
> - **M-Vave Cube Baby AC (Acoustic):** **VERIFIED AND VALIDATED ON REAL HARDWARE** (`0x23` read, `0x22` live write, real ranges, official deadzones, and audio tests completed).
> - **M-Vave Cube Baby (Guitar):** **PENDING** — waiting for physical hardware arrival to map real memory offsets and ranges. See also `PROJECT_NOTES.en.md` for the preserved factory slot backup of the Cube Baby AC.

---

## 1. Framing Overview

`src/midi/protocol.ts` supports two transport modes to assist with hardware testing (also switchable in the **MIDI Monitor** panel):

1. **`sysex` mode (default):** uses MIDI System Exclusive messages (`0xF0 ... 0xF7`), supporting memory read/write, device identification, and full preset persistence.
2. **`cc` mode (fallback/diagnostic):** uses standard MIDI Control Change (`0xB0`) for parameters and Program Change (`0xC0`) for preset slots `A / B / C`.

### 1.1 Real M-Vave / Sinco Protocol (Active for Cube Baby AC)

Pedals in the **M-Vave / Cuvave / Sinco** family (Cube Baby, Cube Baby AC, IR Box) use a **host-initiated Request-Response** protocol over USB-MIDI SysEx — the pedal does **not** broadcast unsolicited messages when physical knobs or footswitches are moved. It replies when receiving a valid frame structured as:

```text
Raw 8-bit frame:
  offset  0    1    2    3..5          6 .. 6+len-1   6+len
          00   59   cmd  len (u24 LE)  body           cs

  cs = (~sum(body)) & 0xFF
```

Before transmission over MIDI, the raw frame undergoes **LSB-first 8→7 bit packing** with 1 trailing flush byte (`n + floor(n / 7) + 1` bytes) and is wrapped in `F0 ... F7`. Because `00 59` packs to `00 32`, every valid M-Vave SysEx frame begins with **`F0 00 32 ... F7`**.

| Real M-Vave Command | Opcode | Raw Frame | Wire SysEx Packet |
| --- | --- | --- | --- |
| **ACK Reply** *(device → host)* | `0x00` | `00 59 00 01 00 00 00 FF` | `F0 00 32 01 08 00 00 00 00 7F 01 F7` |
| **Identify / NameVersion** (`buildIdentifyMessage`) | `0x11` | `00 59 11 00 00 00 FF` | `F0 00 32 45 00 00 00 40 7F 00 F7` |
| **Read Presets A/B/C** (`buildReadPresetBankMessage`) | `0x23` | `00 59 23 08 00 00 05 00 00 00 00 30 00 00 CA` | Packed via `buildMwaveSysExFrame` (`0x05 @ 0x00000000`, 48B) |
| **Write Parameter (1B)** (`buildParameterMessage` AC) | `0x22` | `00 59 22 09 00 00 05 <ADDR u32 LE> 01 00 00 <VAL> <CS>` | Packed via `buildMwaveSysExFrame` (`0x05 @ slot*16 + offset`) |
| **Write Full Slot (16B)** (`buildSavePresetMessage` AC) | `0x22` | `00 59 22 18 00 00 05 <SLOT_BASE u32 LE> 10 00 00 <16B> <CS>` | Packed via `buildMwaveSysExFrame` (`0x05 @ slot*16`, 16B) |

### 1.2 Provisional SysEx Frame (Cube Baby Guitar — Pending Hardware Capture)

```text
F0  7D  4D  56  <MODEL_ID>  <OPCODE>  [PAYLOAD...]  [CHECKSUM?]  F7
│   └───┬────┘  └────┬───┘  └───┬──┘  └────┬─────┘  └────┬────┘  │
│       │            │          │          │             │       └─ SysEx End (0xF7)
│       │            │          │          │             └───────── Optional (SYSEX_USE_CHECKSUM = false) [VALIDATE]
│       │            │          │          └─────────────────────── 7-bit data bytes (0x00..0x7F)
│       │            │          └────────────────────────────────── Operation opcode [VALIDATE]
│       │            └───────────────────────────────────────────── Model identifier [VALIDATE]
│       └────────────────────────────────────────────────────────── Provisional header ('MV') [VALIDATE]
└────────────────────────────────────────────────────────────────── SysEx Start (0xF0)
```

---

## 2. Hardware Slots (`HARDWARE_SLOT_BYTES`)

| UI Slot | Slot Index | Memory Address on Cube Baby AC (`reg=0x05`) |
| --- | --- | --- |
| `A` | `0x00` | `0x00000000 .. 0x0000000F` (16 bytes) |
| `B` | `0x01` | `0x00000010 .. 0x0000001F` (16 bytes) |
| `C` | `0x02` | `0x00000020 .. 0x0000002F` (16 bytes) |

---

## 3. Parameter Map — M-Vave Cube Baby AC (Acoustic) — **HARDWARE-VERIFIED**

- **Profile ID:** `cube-baby-ac`
- **Memory:** region `0x05`, base address `0x00000000`, total size `48` bytes (`3` slots × `16` bytes)

| Slot Offset | `paramId` | UI Control / Physical Knob | Real Range | Notes |
| --- | --- | --- | --- | --- |
| `+0x00` | `eq_high` | EQ High (`TREB`) | `0–127` (`0x00–0x7F`) | Hardware-verified |
| `+0x01` | `eq_mid` | EQ Mid (`MID`) | `0–127` (`0x00–0x7F`) | Hardware-verified |
| `+0x02` | `eq_low` | EQ Low (`BASS`) | `0–127` (`0x00–0x7F`) | Hardware-verified |
| `+0x03` | `space_time` | Time / Decay (`TIME`) | `0–127` (`0x00–0x7F`) | Delay echo repeat speed / Reverb tail length |
| `+0x04` | `chorus` / `tremolo` | Modulation (`MOD`) | `0–15` (`0x00–0x0F`) | `0..6` = Chorus (`7 - val`); `7..8` = Off (official deadzone); `9..15` = Tremolo (`val - 8`) |
| `+0x05` | `volume` | Preset Volume | `0–127` (`0x00–0x7F`) | Factory = `100` (`0x64`), Live default = `127` (`0x7F`) |
| `+0x06` | `anti_fb` | Anti-FB (`ANTI FB`) | `0–8` (`0x00–0x08`) | `0` = Off, `1..8` = up to 8 automatic real-time notch filters |
| `+0x07` | `reverb` / `delay` | Ambience (`SPACE`) | `0–31` (`0x00–0x1F`) | `0..13` = Reverb (`14 - val`); `14..17` = Off (official deadzone); `18..31` = Delay (`val - 17`) |
| `+0x08` | `compressor` | Compressor (`COMP`) | `0–8` (`0x00–0x08`) | `0` = Off, `1..8` = levels |
| `+0x09` | `ir_cab` | IR-CAB Slot (`IR CAB`) | `0–8` (`0x00–0x08`) | `0` = Bypass (Off), `1..8` = 8 acoustic body IRs |
| `+0x0A..0x0C` | *(constant)* | Internal flags | `01 01 01` | Preserved on 16-byte slot writes |
| `+0x0D..0x0F` | *(padding)* | Reserved | `00 00 00` | Preserved on 16-byte slot writes |

---

## 4. Parameter Map — M-Vave Cube Baby (Guitar) — **PENDING HARDWARE VALIDATION**

- **Profile ID:** `cube-baby-guitar`
- **Provisional Model ID:** `0x01` `[VALIDATE]`

| Group | `paramId` | UI Control | Range | `sysexParamId` `[VALIDATE]` | `ccNumber` `[VALIDATE]` |
| --- | --- | --- | --- | --- | --- |
| Preamp / Drive | `preamp_type` | Preamp / Type | `1–9` | `0x01` | `20` (`0x14`) |
| Preamp / Drive | `gain` | Gain | `0–127` | `0x02` | `21` (`0x15`) |
| Preamp / Drive | `tone` | Tone | `0–127` | `0x03` | `22` (`0x16`) |
| Modulation | `chorus` | Chorus | `0–127` | `0x04` | `23` (`0x17`) |
| Modulation | `phaser` | Phaser | `0–127` | `0x05` | `24` (`0x18`) |
| Modulation | `tremolo` | Tremolo | `0–127` | `0x06` | `25` (`0x19`) |
| Ambience | `delay_time` | Delay Time | `0–127` | `0x07` | `26` (`0x1A`) |
| Ambience | `delay_feedback` | Delay Feedback | `0–127` | `0x08` | `27` (`0x1B`) |
| Ambience | `delay_mix` | Delay Mix | `0–127` | `0x09` | `28` (`0x1C`) |
| Ambience | `reverb` | Reverb | `0–127` | `0x0A` | `29` (`0x1D`) |
| IR-CAB | `ir_cab` | IR-CAB Slot | `0–8` (`0` = Off) | `0x0B` | `30` (`0x1E`) |

---

## 5. Debounce Behavior

While dragging continuous sliders, `createMidiDebouncer(40, 85)` in `src/midi/protocol.ts`:
- Coalesces rapid changes per parameter key (`${profileId}:${paramId}`) with a **40 ms** debounce window.
- Enforces `maxWaitMs = 85 ms` so real-time audio stays responsive while never choking the USB-MIDI port.
- Sends discrete slot selections (`IR-CAB`, `Preamp / Type`) immediately without debounce delay.
- Flushes all pending timers (`flushAll()`) before writing a full slot on preset save.

---

## 6. Hardware Validation Checklist for Cube Baby (Guitar) on Linux Mint

When the electric guitar Cube Baby arrives:

1. **Verify ALSA MIDI enumeration on Linux Mint:**
   ```bash
   amidi -l
   aseqdump -l
   ```
2. **Read the 48-byte preset bank (read-only & safe):**
   - Open the editor in Chrome/Brave, select **Cube Baby (Guitar)**, connect, and click **Read Presets** (`0x23` on `0x05 @ 0x00000000`).
3. **Map every physical knob one-by-one on Slot C:**
   - Set all knobs to minimum in LIVE mode, hold C to save, click **Read Presets** for the baseline.
   - Sweep each knob individually to maximum (and 12 o'clock for split knobs), save to Slot C, and click **Read Presets**.
   - Update `DEVICE_PROTOCOLS['cube-baby-guitar']`, ranges in `src/midi/profiles.ts`, and `0x22` write encoders in `src/midi/protocol.ts` using the exact same verified pattern as the Cube Baby AC.
