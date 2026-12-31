# Cube Baby Web Editor

Local, browser-based WebMIDI editor for the **M-Vave Cube Baby AC (Acoustic)** and **M-Vave Cube Baby (Guitar)** multi-effects pedals — built with Vite, React, and TypeScript.

Run it locally in **Chrome** or **Brave** with zero backend, zero native drivers, and real-time USB-MIDI SysEx control.

![Cube Baby Web Editor UI Overview](docs/assets/demo.gif)

---

## Why Use This Editor?

- **Runs locally in the browser** — no desktop installer needed; connects directly over USB via the W3C WebMIDI API (`sysex: true`).
- **Real-time tone editing (Cube Baby AC)** — moving sliders, `−`/`+` steppers, or IR slots updates the active hardware slot live with instant audio feedback.
- **Clarity over split knobs** — `MOD` (`Chorus` ↔ `Tremolo`) and `SPACE` (`Reverb` ↔ `Delay`) are presented as mutually exclusive mode selectors with an intensity slider and A/B level memory, matching the pedal's actual hardware architecture.
- **Unlimited Virtual Preset Library** — save as many tones as you want in browser `localStorage`, apply any preset to hardware slot `A`, `B`, or `C` in one click, and back up or share collections via **JSON export/import**.
- **Built-in Visual Docs (PT-BR & EN)** — collapsible sidebar includes a quick-start App Guide and a beginner-friendly Cube Baby AC visual manual with 3 one-click starter tone recipes.
- **Real-time Hex MIDI Monitor** — inspect TX/RX SysEx packets, run read-only memory queries, or explore offline with **Simulate TX**.

---

## Supported Hardware

| Pedal | Status | Notes |
| --- | --- | --- |
| **M-Vave Cube Baby AC (Acoustic)** | Hardware-verified | Full real-time SysEx read (`0x23`) and write (`0x22`), exact official `MOD`/`SPACE` deadzones, all 8 factory IR labels. |
| **M-Vave Cube Baby (Guitar)** | UI ready · mapping pending | Dynamic profile and controls ready; real hardware SysEx offsets will be mapped once tested on a physical unit. |

> **Note on third-party `.wav` IRs:** JSON presets store parameter values and the selected IR slot index (`0–8`), not `.wav` audio files. Uploading custom `.wav` Impulse Responses to slots `1–8` is planned on the future roadmap (currently handled via M-Vave's official CubeSuite).

---

## Quick Start

### Prerequisites
- **Node.js 20+**
- **Chrome** or **Brave** (Firefox/Safari do not enable WebMIDI SysEx by default)
- Data-capable USB cable connected to your pedal

### Run Locally

```bash
git clone git@github.com:fmarcio/cube-baby-web-editor.git
cd cube-baby-web-editor
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`), then:
1. Click **Connect** in the top bar and allow browser MIDI/SysEx access.
2. Put your pedal in **PRESET** mode and match the active slot (`A`, `B`, or `C`) on both the pedal and the app.
3. Tweak controls live, save to hardware slots, or organize unlimited tones in the **Library** sidebar tab.

*(No pedal plugged in? Open the **MIDI Monitor** on the right and enable **Simulate TX** to test the interface and inspect generated SysEx bytes offline.)*

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm test` | Run Jest + React Testing Library unit tests |
| `npm run typecheck` | Run strict TypeScript type-checking (`tsc -b --noEmit`) |
| `npm run build` | Type-check and build the production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Technical Documentation & Notes

- **MIDI Protocol:** [English (`protocol.en.md`)](./protocol.en.md) · [Português (`protocol.md`)](./protocol.md)
- **Project Notes & Roadmap:** [English (`PROJECT_NOTES.en.md`)](./PROJECT_NOTES.en.md) · [Português (`PROJECT_NOTES.md`)](./PROJECT_NOTES.md)
- **License:** [MIT](./LICENSE)
