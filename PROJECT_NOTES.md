# Notas do Projeto — Cube Baby Editor

> **Idioma / Language:** Português (BR) | [English (`PROJECT_NOTES.en.md`)](./PROJECT_NOTES.en.md)

## Status de Mapeamento de Hardware

### 1. M-Vave Cube Baby AC (Violão) — CONCLUÍDO E VALIDADO
- Protocolo USB-MIDI SysEx M-Vave/Sinco (`00 59 ...` empacotado 8→7 bits em `F0 00 32 ... F7`) validado no hardware real via porta `USB2.0 Device MIDI 1`.
- Leitura (`0x23`) e escrita ao vivo (`0x22`) em `reg=0x05 @ 0x00000000..0x0000002F` (3 slots × 16 bytes) confirmadas com alteração sonora imediata no violão e retorno `M-Vave ACK (OK, CS OK)`.
- Controles validados em áudio real e alinhados ao manual oficial (incluindo zonas mortas exatas `MOD` `7–8 = Off` e `SPACE` `14–17 = Off` e os 8 nomes oficiais dos IRs de fábrica): `Volume (0–127)`, `Compressor (0–8)`, `EQ Low/Mid/High (0–127)`, `Anti-FB (0–8)`, `Chorus (0–7)` / `Tremolo (0–7)`, `Reverb (0–14)` / `Delay (0–14)`, `Time / Cauda (0–127)` e `IR-CAB (0–8)`.

### 2. M-Vave Cube Baby (Guitarra) — PENDENTE
- **Status:** aguardando chegada do pedal físico de guitarra para realizar o mesmo procedimento de leitura (`0x23`) e mapeamento exato dos offsets e faixas de cada controle (`Preamp/Type`, `Gain`, `Tone`, `Chorus/Phaser/Tremolo`, `Delay Time/Feedback/Mix`, `Reverb`, `IR-CAB`).
- Os comandos de escrita do perfil `cube-baby-guitar` em `src/midi/protocol.ts` permanecem no formato provisório até a validação com o hardware real.

---

## Backup Preservado — Slots Originais do Cube Baby AC (Fábrica / Pré-testes)

Capturados via `0x23` (`reg=0x05 @ 0x00000000`, 48 bytes, `CS OK`) antes de qualquer escrita:

| Slot | Endereço | Bytes Originais (16 bytes) | Resumo Decodificado (Zonas Oficiais do Manual) |
| --- | --- | --- | --- |
| **A** | `0x05 @ 0x00000000` | `09 04 32 50 07 64 04 0D 00 01 01 01 01 00 00 00` | High=9, Mid=4, Low=50, Time=80, MOD=Off, Vol=100, Anti-FB=4, Reverb=1, Comp=0, IR=1 (`Mart 45 Piezo 3C`) |
| **B** | `0x05 @ 0x00000010` | `08 06 60 00 05 64 04 0E 00 02 01 01 01 00 00 00` | High=8, Mid=6, Low=96, Time=0, Chorus=2, Vol=100, Anti-FB=4, SPACE=Off, Comp=0, IR=2 (`Acoustic2-Impulse`) |
| **C** | `0x05 @ 0x00000020` | `1D 18 3F 00 07 64 04 0F 00 00 01 01 01 00 00 00` | High=29, Mid=24, Low=63, Time=0, MOD=Off, Vol=100, Anti-FB=4, SPACE=Off, Comp=0, IR=OFF |

> **Não descartar:** manter especialmente o backup do **Slot C original** para restauração futura quando o usuário desejar.

---

## Pendências / Histórico de Decisões

1. **Mapeamento do Cube Baby (Guitarra) — PENDENTE:** aguardando chegada do hardware físico.
2. **Biblioteca Virtual de Presets (`localStorage` + Exportar/Importar JSON) — CONCLUÍDO:** implementado em `src/midi/presetStorage.ts` e `src/components/LocalPresetLibrary.tsx` (aplicando direto no slot físico ativo com backup/restore em `.json`).
3. **Sincronização bidirecional de Slot Ativo (`A/B/C`) e Modo Físico (`PRESET / LIVE`) — DESCARTADO POR SEGURANÇA:** descartado para não arriscar escritas `0x22` fora do intervalo validado (`0x05 @ 0x00000000..0x2F`). O próprio manual oficial (pág. 12) confirma que mesmo no CubeSuite o usuário seleciona o mesmo slot no pedal e no software.
4. **Guia Visual do Manual Cube Baby AC (`Docs`) — CONCLUÍDO:** implementado em sidebar lateral recolhível (`src/components/AppSidebar.tsx`, `src/components/ManualDocsView.tsx`, `src/data/cubeBabyAcGuide.ts`) em PT-BR e EN.
