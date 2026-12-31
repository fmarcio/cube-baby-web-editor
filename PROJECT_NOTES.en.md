# Project Notes — Cube Baby Editor

> **Language / Idioma:** English | [Português (BR) (`PROJECT_NOTES.md`)](./PROJECT_NOTES.md)

## Hardware Mapping Status

### 1. M-Vave Cube Baby AC (Acoustic) — COMPLETED & VALIDATED
- Real M-Vave/Sinco USB-MIDI SysEx protocol (`00 59 ...` packed 8→7 bits inside `F0 00 32 ... F7`) validated on physical hardware over port `USB2.0 Device MIDI 1`.
- Read (`0x23`) and live write (`0x22`) on `reg=0x05 @ 0x00000000..0x0000002F` (3 slots × 16 bytes) confirmed with instant real-time audio updates on acoustic guitar and `M-Vave ACK (OK, CS OK)` replies.
- All controls audio-verified and aligned to the official manual (including exact deadzones `MOD` `7–8 = Off`, `SPACE` `14–17 = Off`, and the 8 official factory IR names): `Volume (0–127)`, `Compressor (0–8)`, `EQ Low/Mid/High (0–127)`, `Anti-FB (0–8)`, `Chorus (0–7)` / `Tremolo (0–7)`, `Reverb (0–14)` / `Delay (0–14)`, `Time / Decay (0–127)`, and `IR-CAB (0–8)`.

### 2. M-Vave Cube Baby (Guitar) — PENDING
- **Status:** waiting for physical guitar pedal arrival to run the same `0x23` memory read and knob-by-knob offset/range mapping (`Preamp/Type`, `Gain`, `Tone`, `Chorus/Phaser/Tremolo`, `Delay Time/Feedback/Mix`, `Reverb`, `IR-CAB`).
- Write commands for the `cube-baby-guitar` profile in `src/midi/protocol.ts` remain in provisional format until validated against real hardware.

---

## Preserved Backup — Original Cube Baby AC Slots (Factory / Pre-Testing)

Captured via `0x23` (`reg=0x05 @ 0x00000000`, 48 bytes, `CS OK`) before any writes:

| Slot | Address | Original Bytes (16 bytes) | Decoded Summary (Official Manual Ranges) |
| --- | --- | --- | --- |
| **A** | `0x05 @ 0x00000000` | `09 04 32 50 07 64 04 0D 00 01 01 01 01 00 00 00` | High=9, Mid=4, Low=50, Time=80, MOD=Off, Vol=100, Anti-FB=4, Reverb=1, Comp=0, IR=1 (`Mart 45 Piezo 3C`) |
| **B** | `0x05 @ 0x00000010` | `08 06 60 00 05 64 04 0E 00 02 01 01 01 00 00 00` | High=8, Mid=6, Low=96, Time=0, Chorus=2, Vol=100, Anti-FB=4, SPACE=Off, Comp=0, IR=2 (`Acoustic2-Impulse`) |
| **C** | `0x05 @ 0x00000020` | `1D 18 3F 00 07 64 04 0F 00 00 01 01 01 00 00 00` | High=29, Mid=24, Low=63, Time=0, MOD=Off, Vol=100, Anti-FB=4, SPACE=Off, Comp=0, IR=OFF |

> **Do not discard:** preserve especially the **original Slot C** backup for future restoration whenever requested.

---

## Pending Work / Decision Log

1. **Cube Baby (Guitar) Hardware Mapping — PENDING:** waiting for physical unit arrival.
2. **Virtual Preset Library (`localStorage` + JSON Export/Import) — COMPLETED:** implemented as a dedicated sidebar section (`Library`), backed by `src/midi/presetStorage.ts` and `src/components/LocalPresetLibrary.tsx`, with `.json` backup/restore (stores parameter values and IR slot index `0–8`, not `.wav` audio files).
3. **Two-Way Active Slot (`A/B/C`) & Hardware Mode (`PRESET / LIVE`) Sync — DISCARDED FOR SAFETY:** discarded to avoid writing via `0x22` outside the validated `0x05 @ 0x00000000..0x2F` block. The official manual (page 12) also confirms that even CubeSuite requires selecting the same slot manually on the pedal and in the app.
4. **Documentation Hub (`Docs`) — COMPLETED:** integrated into a collapsible left sidebar (`src/components/AppSidebar.tsx`, `src/components/DocsHubView.tsx`, `src/components/AppGuideView.tsx`, `src/components/ManualDocsView.tsx`) with visual guides for both the app and the pedal in PT-BR and EN.
5. **Unified Exclusive Module Controls (`MOD` & `SPACE`) — COMPLETED:** implemented in `src/components/SplitEffectControl.tsx` with exclusive mode selector (`Off / effect`) + intensity slider and A/B level memory.

---

## Future Roadmap

1. **Real M-Vave Cube Baby (Guitar) Hardware Mapping:** capture memory (`0x23`) and calibrate parameter offsets/ranges on the physical guitar pedal once available.
2. **Third-Party Impulse Response (`.wav`) Import into IR Slots 1–8:**
   - **Current state:** the Virtual Library saves/imports preset parameters and IR slot index (`0–8`) in `.json` only; uploading `.wav` IR files to hardware currently uses the official CubeSuite desktop software.
   - **Safety prerequisite:** perform read-only (`0x23`) discovery and full backup of all 8 factory IRs from Flash before implementing any Flash erase (`0x21`), multi-block write (`0x22`), or in-browser 48 kHz / 24-bit mono PCM resampling.
