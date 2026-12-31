# Protocolo MIDI — M-Vave Cube Baby AC & Cube Baby (Guitarra)

> **Idioma / Language:** Português (BR) | [English (`protocol.en.md`)](./protocol.en.md)

Este documento descreve o mapa atual de comandos implementado em `src/midi/protocol.ts` para os pedais **M-Vave Cube Baby AC (Violão)** e **M-Vave Cube Baby (Guitarra)** via **WebMIDI API (`sysex: true`)**.

> **Status do protocolo:**
> - **M-Vave Cube Baby AC (Violão):** **VERIFICADO E VALIDADO EM HARDWARE REAL** (leitura `0x23`, escrita ao vivo `0x22`, faixas reais e testes sonoros concluídos).
> - **M-Vave Cube Baby (Guitarra):** **PENDENTE** — aguardando chegada do pedal físico para mapeamento dos bytes reais. Consulte também `PROJECT_NOTES.md` para o backup dos slots originais do Cube Baby AC.

---

## 1. Visão Geral do Enquadramento (Framing)

O arquivo `src/midi/protocol.ts` suporta dois modos de transporte para facilitar os testes reais (alternáveis também no painel **Monitor MIDI**):

1. **Modo `sysex` (padrão):** usa mensagens System Exclusive (`0xF0 ... 0xF7`), que permitem identificação do modelo, edição de parâmetros e gravação de presets.
2. **Modo `cc` (alternativo/fallback):** usa mensagens MIDI padrão Control Change (`0xB0`) para parâmetros e Program Change (`0xC0`) para seleção de preset `A / B / C`.

### 1.1 Protocolo Real M-Vave / Sinco (Leitura e Sondagem — já ativo em `protocol.ts`)

Os pedais da família **M-Vave / Cuvave / Sinco** (Cube Baby, Cube Baby AC, IR Box) usam um protocolo **Request-Response** sobre USB-MIDI SysEx — o pedal **não** envia pacotes espontâneos quando você gira os knobs físicos; ele responde quando recebe um frame válido no formato:

```text
Frame bruto (8-bit):
  offset  0    1    2    3..5          6 .. 6+len-1   6+len
          00   59   cmd  len (u24 LE)  body           cs

  cs = (~sum(body)) & 0xFF
```

Antes do envio via MIDI, o frame bruto passa por **empacotamento 8→7 bits (LSB-first)** com 1 byte final de flush (`n + floor(n / 7) + 1` bytes) e é envolvido por `F0 ... F7`. Como `00 59` empacotado resulta em `00 32`, todo SysEx válido M-Vave começa com **`F0 00 32 ... F7`**.

| Comando Real M-Vave | Opcode | Frame Bruto | Pacote SysEx (Wire) |
| --- | --- | --- | --- |
| **Identify / NameVersion** (`buildIdentifyMessage`) | `0x11` | `00 59 11 00 00 00 FF` | `F0 00 32 45 00 00 00 40 7F 00 F7` |
| **Read Presets A/B/C** (`buildReadPresetBankMessage`) | `0x23` | `00 59 23 08 00 00 05 00 00 00 00 30 00 00 CA` | Empacotado via `buildMwaveSysExFrame` (`0x05 @ 0x00000000`, 48B) |
| **Write Parameter (1B)** (`buildParameterMessage` AC) | `0x22` | `00 59 22 09 00 00 05 <ADDR u32 LE> 01 00 00 <VAL> <CS>` | Empacotado via `buildMwaveSysExFrame` (`0x05 @ slot*16 + offset`) |
| **Write Slot Completo (16B)** (`buildSavePresetMessage` AC) | `0x22` | `00 59 22 18 00 00 05 <SLOT_BASE u32 LE> 10 00 00 <16B> <CS>` | Empacotado via `buildMwaveSysExFrame` (`0x05 @ slot*16`, 16B) |

### 1.2 Estrutura do Frame SysEx Provisório (Cube Baby Guitarra — aguardando captura real)

```text
F0  7D  4D  56  <MODEL_ID>  <OPCODE>  [PAYLOAD...]  [CHECKSUM?]  F7
│   └───┬────┘  └────┬───┘  └───┬──┘  └────┬─────┘  └────┬────┘  │
│       │            │          │          │             │       └─ Fim SysEx (0xF7)
│       │            │          │          │             └───────── Opcional (SYSEX_USE_CHECKSUM = false) [VALIDAR]
│       │            │          │          └─────────────────────── Bytes de dados (7-bit: 0x00..0x7F)
│       │            │          └────────────────────────────────── Código da operação [VALIDAR]
│       │            └───────────────────────────────────────────── Identificador do modelo [VALIDAR]
│       └────────────────────────────────────────────────────────── Cabeçalho provisório fabricante ('MV') [VALIDAR]
└────────────────────────────────────────────────────────────────── Início SysEx (0xF0)
```

| Constante em `src/midi/protocol.ts` | Valor Atual | Status | Descrição |
| --- | --- | --- | --- |
| `DEFAULT_MIDI_CHANNEL` | `0` (Canal MIDI 1) | `[VALIDAR]` | Canal usado nos modos CC (`0xB0 \| ch`) e PC (`0xC0 \| ch`). |
| `SYSEX_MANUFACTURER_HEADER` | `7D 4D 56` | `[VALIDAR]` | Header provisório (`0x7D` não-comercial + ASCII `M` `V`). |
| `SYSEX_USE_CHECKSUM` | `false` | `[VALIDAR]` | Se `true`, anexa checksum 7-bit (`sum & 0x7F`) antes do `0xF7`. |
| `DEVICE_PROTOCOLS['cube-baby-guitar'].modelId` | `0x01` | `[VALIDAR]` | Byte identificador do Cube Baby (Guitarra). |
| `DEVICE_PROTOCOLS['cube-baby-ac'].modelId` | `0x02` | `[VALIDAR]` | Byte identificador do Cube Baby AC (Violão). |
| `DEFAULT_MIDI_DEBOUNCE_MS` | `40` ms | Confirmado (UX) | Debounce por parâmetro ao arrastar sliders (com `maxWait = 85ms`). |

---

## 2. Opcodes de Sistema e Presets (`PROTOCOL_OPCODES`)

| Comando | Função em `protocol.ts` | Opcode `[VALIDAR]` | Pacote SysEx (Exemplo) | Modo `cc` (Fallback) |
| --- | --- | --- | --- | --- |
| Identificar / Ping | `buildIdentifyMessage(profileId)` | `0x01` | `F0 7D 4D 56 <MODEL> 01 00 F7` | — (sempre SysEx) |
| Solicitar Estado | `buildRequestStateMessage(profileId, slot?)` | `0x02` | `F0 7D 4D 56 <MODEL> 02 <SLOT\|7F> F7` | — (sempre SysEx) |
| Alterar Parâmetro | `buildParameterMessage(profileId, paramId, val)` | `0x10` | `F0 7D 4D 56 <MODEL> 10 <PARAM_ID> <VAL> F7` | `B0 <CC> <VAL>` |
| Selecionar Preset | `buildSelectPresetMessage(profileId, slot)` | `0x20` | `F0 7D 4D 56 <MODEL> 20 <SLOT> F7` | `C0 <SLOT>` |
| Salvar no Preset | `buildSavePresetMessage(profileId, slot)` | `0x21` | `F0 7D 4D 56 <MODEL> 21 <SLOT> F7` | — (sempre SysEx) |

### Slots Físicos de Hardware (`HARDWARE_SLOT_BYTES`)

| Slot na UI | Byte `<SLOT>` `[VALIDAR]` | Exemplo Select (SysEx AC) | Exemplo Select (PC) | Exemplo Save (SysEx AC) |
| --- | --- | --- | --- | --- |
| `A` | `0x00` | `F0 7D 4D 56 02 20 00 F7` | `C0 00` | `F0 7D 4D 56 02 21 00 F7` |
| `B` | `0x01` | `F0 7D 4D 56 02 20 01 F7` | `C0 01` | `F0 7D 4D 56 02 21 01 F7` |
| `C` | `0x02` | `F0 7D 4D 56 02 20 02 F7` | `C0 02` | `F0 7D 4D 56 02 21 02 F7` |

---

## 3. Mapa de Parâmetros — M-Vave Cube Baby AC (Violão) — **VERIFICADO EM HARDWARE REAL**

- **Profile ID:** `cube-baby-ac`
- **Memória:** região `0x05`, endereço base `0x00000000`, tamanho total `48` bytes (`3` slots × `16` bytes):
  - **Slot A:** `0x00000000 .. 0x0000000F`
  - **Slot B:** `0x00000010 .. 0x0000001F`
  - **Slot C:** `0x00000020 .. 0x0000002F`

| Offset no Slot | `paramId` | Controle na UI / Knob Físico | Faixa Real | Observação |
| --- | --- | --- | --- | --- |
| `+0x00` | `eq_high` | EQ High (`TREB`) | `0–127` (`0x00–0x7F`) | Verificado no hardware real |
| `+0x01` | `eq_mid` | EQ Mid (`MID`) | `0–127` (`0x00–0x7F`) | Verificado no hardware real |
| `+0x02` | `eq_low` | EQ Low (`BASS`) | `0–127` (`0x00–0x7F`) | Verificado no hardware real |
| `+0x03` | `space_time` | Time / Cauda (`TIME`) | `0–127` (`0x00–0x7F`) | Tempo das repetições do Delay ou duração da cauda do Reverb |
| `+0x04` | `chorus` / `tremolo` | Modulação (`MOD`) | `0–15` (`0x00–0x0F`) | `0..6` = Chorus (`7-val`); `7..8` = Off (zona morta oficial); `9..15` = Tremolo (`val-8`) |
| `+0x05` | `volume` | Volume do Preset | `0–127` (`0x00–0x7F`) | Fábrica = `100` (`0x64`), Live = `127` (`0x7F`) |
| `+0x06` | `anti_fb` | Anti-FB (`ANTI FB`) | `0–8` (`0x00–0x08`) | `0` = Off, `1..8` = até 8 filtros notch automáticos |
| `+0x07` | `reverb` / `delay` | Ambiência (`SPACE`) | `0–31` (`0x00–0x1F`) | `0..13` = Reverb (`14-val`); `14..17` = Off (zona morta oficial); `18..31` = Delay (`val-17`) |
| `+0x08` | `compressor` | Compressor (`COMP`) | `0–8` (`0x00–0x08`) | `0` = Off, `1..8` = níveis |
| `+0x09` | `ir_cab` | Slot IR-CAB (`IR CAB`) | `0–8` (`0x00–0x08`) | `0` = Bypass (Off), `1..8` = IR de corpo |
| `+0x0A..0x0C` | *(constante)* | Flags internas | `01 01 01` | Preservadas na escrita de 16B |
| `+0x0D..0x0F` | *(padding)* | Reservado | `00 00 00` | Preservadas na escrita de 16B |

---

## 4. Mapa de Parâmetros — M-Vave Cube Baby (Guitarra)

- **Profile ID:** `cube-baby-guitar`
- **Model ID provisório:** `0x01` `[VALIDAR]`

| Grupo | `paramId` | Controle na UI | Faixa | `sysexParamId` `[VALIDAR]` | `ccNumber` `[VALIDAR]` | Exemplo SysEx (`val = 64 / 0x40`) |
| --- | --- | --- | --- | --- | --- | --- |
| Pré-amp / Drive | `preamp_type` | Preamp / Type | `1–9` | `0x01` | `20` (`0x14`) | `F0 7D 4D 56 01 10 01 03 F7` *(Preamp 3)* |
| Pré-amp / Drive | `gain` | Gain | `0–127` | `0x02` | `21` (`0x15`) | `F0 7D 4D 56 01 10 02 40 F7` |
| Pré-amp / Drive | `tone` | Tone | `0–127` | `0x03` | `22` (`0x16`) | `F0 7D 4D 56 01 10 03 40 F7` |
| Modulações | `chorus` | Chorus | `0–127` | `0x04` | `23` (`0x17`) | `F0 7D 4D 56 01 10 04 40 F7` |
| Modulações | `phaser` | Phaser | `0–127` | `0x05` | `24` (`0x18`) | `F0 7D 4D 56 01 10 05 40 F7` |
| Modulações | `tremolo` | Tremolo | `0–127` | `0x06` | `25` (`0x19`) | `F0 7D 4D 56 01 10 06 40 F7` |
| Ambiência | `delay_time` | Delay Time | `0–127` | `0x07` | `26` (`0x1A`) | `F0 7D 4D 56 01 10 07 40 F7` |
| Ambiência | `delay_feedback` | Delay Feedback | `0–127` | `0x08` | `27` (`0x1B`) | `F0 7D 4D 56 01 10 08 40 F7` |
| Ambiência | `delay_mix` | Delay Mix | `0–127` | `0x09` | `28` (`0x1C`) | `F0 7D 4D 56 01 10 09 40 F7` |
| Ambiência | `reverb` | Reverb | `0–127` | `0x0A` | `29` (`0x1D`) | `F0 7D 4D 56 01 10 0A 40 F7` |
| IR-CAB | `ir_cab` | Slot IR-CAB | `0–8` (`0` = Off) | `0x0B` | `30` (`0x1E`) | `F0 7D 4D 56 01 10 0B 02 F7` *(IR 2)* |

---

## 5. Comportamento de Debounce

Ao arrastar sliders, a função `createMidiDebouncer(40, 85)` em `src/midi/protocol.ts`:
- Agrupa alterações rápidas do **mesmo parâmetro** (`${profileId}:${paramId}`) com janela de **40 ms**.
- Garante atualização fluida durante arraste contínuo com `maxWaitMs = 85 ms` (evitando engasgos na porta USB-MIDI sem congelar o áudio enquanto o slider se move).
- Seletores discretos (`IR-CAB`, `Preamp / Type`) são enviados imediatamente sem atraso.
- Antes de disparar `Salvar no Preset`, todos os timers pendentes são descarregados (`flushAll()`).

---

## 6. Checklist de Validação com o Hardware Real (Linux Mint)

Quando conectar o **Cube Baby AC** e o **Cube Baby (Guitarra)** via cabo USB de dados:

1. **Confirmar reconhecimento ALSA MIDI no Linux Mint:**
   ```bash
   amidi -l
   aseqdump -l
   ```
   Verifique o nome da porta USB exposta pelo pedal (frequentemente contém `SINCO`, `CUBE`, `M-VAVE` ou `USB MIDI`).

2. **Capturar mensagens enviadas pelo próprio pedal (RX):**
   - Abra o editor no Chrome/Brave em `http://localhost:5173`, conceda permissão de **MIDI + SysEx** e clique em **Conectar**.
   - Acione os footswitches `A / B / C` e gire os knobs físicos no pedal enquanto observa o **Monitor MIDI (`RX`)** (ou rode `amidi -p hw:X,0,0 -d` / `aseqdump -p <client:port>` no terminal).
   - Use o botão **Copiar** no Monitor MIDI para salvar a captura bruta em hexadecimal.

3. **Itens críticos para verificar e ajustar em `src/midi/protocol.ts`:**
   - **Cabeçalho SysEx (`SYSEX_MANUFACTURER_HEADER`):** confirmar os bytes reais logo após `F0` (alguns firmwares M-Vave/Sinco usam cabeçalho próprio de 1 a 4 bytes ou payload sem `modelId` separado).
   - **Checksum (`SYSEX_USE_CHECKSUM` e `compute7BitChecksum`):** verificar se os últimos bytes antes de `F7` mudam conforme a soma/XOR do payload.
   - **Formato de valor (`0–127` vs `0–100` vs 2 nibbles 7-bit):** checar se cada knob vai até `0x7F` (127) ou `0x64` (100) — se for `0–100`, ajuste `max` em `src/midi/profiles.ts` e `src/midi/protocol.ts`.
   - **Indexação de `preamp_type` e `ir_cab`:** validar se `Preamp 1` no pedal é `0x00` (0-indexado) ou `0x01` (1-indexado), e se `IR-CAB Off` é `0x00` ou `0x09`/`0x7F`.
   - **Modo de edição (Live Edit vs Preset Dump):** confirmar se o pedal aceita comandos individuais (`SET_PARAMETER`) em tempo real ou se exige enviar o bloco inteiro de preset (nesse caso, adapte `buildApplyPresetMessages` / `buildSavePresetMessage` em `src/midi/protocol.ts`).
   - **Modulações no Cube Baby Guitarra:** caso o firmware trate Chorus e Phaser no mesmo byte/knob dividido (ex: `0–63` Chorus, `64–127` Phaser), concentre essa conversão dentro de `buildParameterMessage` em `src/midi/protocol.ts` ou ajuste o grupo `modulation` em `src/midi/profiles.ts`.
