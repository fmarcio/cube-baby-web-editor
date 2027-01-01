import type { Locale } from '../i18n/translations';
import type { GuideSectionLink } from './cubeBabyAcGuide';

export interface MonitorDirectionItem {
  badge: string;
  tone: 'tx' | 'rx' | 'sim';
  title: string;
  summary: string;
}

export interface MonitorButtonCard {
  name: string;
  tag: string;
  body: string;
  tip: string;
}

export interface MonitorUseCaseItem {
  title: string;
  detail: string;
}

export interface MidiMonitorGuideContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  highlights: string[];
  sections: GuideSectionLink[];
  whatTitle: string;
  whatSubtitle: string;
  flowLabels: {
    app: string;
    txArrow: string;
    pedal: string;
    rxArrow: string;
  };
  directions: MonitorDirectionItem[];
  whatCallout: string;
  anatomyTitle: string;
  anatomySubtitle: string;
  anatomySvg: {
    timeLabel: string;
    dirLabel: string;
    summaryLabel: string;
    summaryExample: string;
    ackExample: string;
    hexHint: string;
    goldenRule: string;
  };
  buttonsTitle: string;
  buttonsSubtitle: string;
  buttons: MonitorButtonCard[];
  memoryTitle: string;
  memorySubtitle: string;
  memorySlotNote: string;
  memoryFields: Array<{ offset: string; label: string; range: string }>;
  whenTitle: string;
  whenSubtitle: string;
  whenCases: MonitorUseCaseItem[];
  allDocsBtn: string;
  backToEditorBtn: string;
}

export const MIDI_MONITOR_GUIDE: Record<Locale, MidiMonitorGuideContent> = {
  'pt-BR': {
    heroEyebrow: 'Guia Visual · Diagnóstico',
    heroTitle: 'Como Funciona o Monitor MIDI',
    heroSubtitle:
      'Entenda sem mistério o que o app envia e recebe do pedal pela porta USB — útil para conferir se tudo está respondendo, sincronizar presets e mapear novos pedais.',
    highlights: [
      'Começa fechado para manter o Editor limpo',
      'Botões de leitura 100% somente leitura',
      'Modo Simular TX para testar sem pedal',
      'Histórico de até 500 pacotes com Copiar',
    ],
    sections: [
      { id: 'midi-doc-what', label: 'TX e RX na Prática' },
      { id: 'midi-doc-anatomy', label: 'Como Ler um Log' },
      { id: 'midi-doc-buttons', label: 'Botões do Painel' },
      { id: 'midi-doc-memory', label: 'Mapa dos 16 Bytes' },
      { id: 'midi-doc-when', label: 'Quando Usar' },
    ],
    whatTitle: 'O que significam TX, RX e TX·SIM?',
    whatSubtitle:
      'A conversa entre o app e o Cube Baby funciona sempre por pergunta e resposta: o app manda um comando e o pedal devolve a confirmação.',
    flowLabels: {
      app: 'Cube Baby Editor',
      txArrow: 'TX · Envia ajuste ou leitura (USB)',
      pedal: 'Pedal M-Vave',
      rxArrow: 'RX · Confirmação (ACK OK) ou dados',
    },
    directions: [
      {
        badge: 'TX',
        tone: 'tx',
        title: 'Enviado pelo App',
        summary:
          'Aparece em azul sempre que você move um controle, salva um preset ou clica em um botão de leitura.',
      },
      {
        badge: 'RX',
        tone: 'rx',
        title: 'Recebido do Pedal',
        summary:
          'Aparece em verde com a resposta do pedal — normalmente "ACK (OK, CS OK)" ou os 48 bytes dos presets A, B e C.',
      },
      {
        badge: 'TX·SIM',
        tone: 'sim',
        title: 'Simulação Offline',
        summary:
          'Aparece em âmbar quando "Simular TX" está ligado sem pedal conectado: mostra os bytes gerados sem precisar de USB.',
      },
    ],
    whatCallout:
      'Dica: o Monitor MIDI nasce recolhido para deixar o Editor mais amplo. Clique no botão "Log MIDI" no topo sempre que quiser abrir ou fechar o painel ao lado dos controles.',
    anatomyTitle: 'Como ler um registro (sem decorar hexadecimal)',
    anatomySubtitle:
      'Você não precisa entender cada número hex: foque no resumo legível e na confirmação verde do pedal:',
    anatomySvg: {
      timeLabel: 'Horário exato',
      dirLabel: 'Direção + Modelo',
      summaryLabel: 'Resumo legível (o que mudou)',
      summaryExample: 'Slot C · Reverb = 4',
      ackExample: 'M-Vave ACK (OK, CS OK)',
      hexHint: 'Pacote SysEx real enviado (F0 00 32 ... F7)',
      goldenRule: 'Viu TX azul seguido de RX "ACK (OK, CS OK)"? O pedal recebeu e aplicou na hora!',
    },
    buttonsTitle: 'O que cada botão do Monitor faz',
    buttonsSubtitle:
      'Os botões de leitura apenas consultam a memória do pedal — nenhum deles altera seus presets:',
    buttons: [
      {
        name: 'Ler Presets',
        tag: 'Somente leitura',
        body: 'Lê os 48 bytes dos 3 slots (A, B e C) direto do pedal e atualiza os sliders do Editor automaticamente.',
        tip: 'Use sempre que mexer nos knobs físicos do pedal e quiser sincronizar a tela do app.',
      },
      {
        name: 'Simular TX',
        tag: 'Offline',
        body: 'Gera e exibe os pacotes no log mesmo com o pedal desconectado.',
        tip: 'Ótimo para explorar o app ou testar o protocolo sem precisar plugar o cabo USB.',
      },
      {
        name: 'SysEx / CC · PC',
        tag: 'Formato',
        body: 'Alterna entre o protocolo nativo do Cube Baby (SysEx) e mensagens MIDI padrão (Control Change / Program Change).',
        tip: 'Deixe em SysEx para o Cube Baby AC — é o formato real que o pedal entende.',
      },
      {
        name: 'Ping ID · Ler RAM · Ler 0x04/+48',
        tag: 'Diagnóstico',
        body: 'Consultas somente leitura de regiões extras da memória, úteis para investigar firmwares e mapear novos modelos.',
        tip: 'No Cube Baby AC, o Ping ID normalmente não responde — isso é esperado.',
      },
      {
        name: 'Filtrar · Ampliar · Copiar · Limpar',
        tag: 'Organização',
        body: 'Filtra logs pelo pedal ativo, alarga o painel para leitura confortável, copia o histórico completo ou limpa a lista.',
        tip: 'O botão "Copiar" formata o log inteiro pronto para colar em uma análise ou issue.',
      },
    ],
    memoryTitle: 'Entendendo as 3 linhas (+00 A, +10 B, +20 C)',
    memorySubtitle:
      'Quando você clica em "Ler Presets", o pedal devolve 48 bytes divididos em 3 blocos de 16 bytes — um para cada footswitch:',
    memorySlotNote:
      'Os 6 bytes finais (+0A a +0F) são fixos do firmware (01 01 01 00 00 00) e preservados automaticamente pelo app em toda gravação.',
    memoryFields: [
      { offset: '+00', label: 'EQ High', range: '0–127' },
      { offset: '+01', label: 'EQ Mid', range: '0–127' },
      { offset: '+02', label: 'EQ Low', range: '0–127' },
      { offset: '+03', label: 'Time', range: '0–127' },
      { offset: '+04', label: 'MOD', range: '0–15' },
      { offset: '+05', label: 'Volume', range: '0–127' },
      { offset: '+06', label: 'Anti-FB', range: '0–8' },
      { offset: '+07', label: 'SPACE', range: '0–31' },
      { offset: '+08', label: 'Comp', range: '0–8' },
      { offset: '+09', label: 'IR-CAB', range: '0–8' },
    ],
    whenTitle: 'Quando vale abrir o Monitor MIDI?',
    whenSubtitle: 'No dia a dia tocando você pode deixá-lo fechado; abra nestes 4 casos:',
    whenCases: [
      {
        title: 'Conferir se o pedal está respondendo',
        detail: 'Mova qualquer controle e confirme se aparece um RX verde "ACK (OK, CS OK)" logo acima do TX.',
      },
      {
        title: 'Puxar alterações feitas no pedal físico',
        detail: 'Editou um preset girando os knobs físicos? Clique em "Ler Presets" para sincronizar A, B e C na tela.',
      },
      {
        title: 'Testar o app sem o pedal plugado',
        detail: 'Ative "Simular TX" para ver exatamente quais comandos cada controle gera.',
      },
      {
        title: 'Mapear outro modelo (ex.: Cube Baby Guitarra)',
        detail: 'Use "Ler Presets" + "Copiar" para capturar os bytes reais de cada knob e validar novos perfis.',
      },
    ],
    allDocsBtn: 'Todos os Docs',
    backToEditorBtn: 'Voltar para o Editor',
  },
  en: {
    heroEyebrow: 'Visual Guide · Diagnostics',
    heroTitle: 'How the MIDI Monitor Works',
    heroSubtitle:
      'A jargon-free look at what the app sends and receives over USB — handy for verifying pedal responses, syncing slots, and mapping new hardware.',
    highlights: [
      'Starts collapsed to keep the Editor clean',
      '100% read-only inspection buttons',
      'Simulate TX mode for offline testing',
      'Up to 500 log entries with 1-click Copy',
    ],
    sections: [
      { id: 'midi-doc-what', label: 'TX & RX Basics' },
      { id: 'midi-doc-anatomy', label: 'Reading a Log Entry' },
      { id: 'midi-doc-buttons', label: 'Toolbar Buttons' },
      { id: 'midi-doc-memory', label: '16-Byte Preset Map' },
      { id: 'midi-doc-when', label: 'When to Use It' },
    ],
    whatTitle: 'What do TX, RX, and TX·SIM mean?',
    whatSubtitle:
      'Communication with the Cube Baby is always request-response: the app sends a command and the pedal replies with a confirmation.',
    flowLabels: {
      app: 'Cube Baby Editor',
      txArrow: 'TX · Sends tweak or read request (USB)',
      pedal: 'M-Vave Pedal',
      rxArrow: 'RX · Replies with ACK OK or slot data',
    },
    directions: [
      {
        badge: 'TX',
        tone: 'tx',
        title: 'Sent by the App',
        summary:
          'Shown in blue whenever you move a control, save a preset, or click a read button.',
      },
      {
        badge: 'RX',
        tone: 'rx',
        title: 'Received from the Pedal',
        summary:
          'Shown in green with the pedal’s reply — usually "ACK (OK, CS OK)" or the 48-byte A/B/C preset bank.',
      },
      {
        badge: 'TX·SIM',
        tone: 'sim',
        title: 'Offline Simulation',
        summary:
          'Shown in amber when "Simulate TX" is enabled with no pedal connected: lets you inspect outbound bytes offline.',
      },
    ],
    whatCallout:
      'Tip: the MIDI Monitor starts collapsed so the Editor gets full width. Click the "MIDI Log" button in the top bar anytime to open or hide it beside your controls.',
    anatomyTitle: 'How to read an entry (without memorizing hex)',
    anatomySubtitle:
      'You rarely need to read raw hex — just check the plain summary and the green confirmation:',
    anatomySvg: {
      timeLabel: 'Exact timestamp',
      dirLabel: 'Direction + Model',
      summaryLabel: 'Readable summary (what changed)',
      summaryExample: 'Slot C · Reverb = 4',
      ackExample: 'M-Vave ACK (OK, CS OK)',
      hexHint: 'Actual SysEx packet sent (F0 00 32 ... F7)',
      goldenRule: 'Blue TX followed by green RX "ACK (OK, CS OK)" means the pedal applied your change live!',
    },
    buttonsTitle: 'What each Monitor button does',
    buttonsSubtitle:
      'Every read button only inspects memory — none of them overwrite your pedal slots:',
    buttons: [
      {
        name: 'Read Presets',
        tag: 'Read-only',
        body: 'Reads all 48 bytes of Slots A, B, and C from the pedal and immediately updates the Editor sliders.',
        tip: 'Handy whenever you edited knobs physically on the pedal and want the UI to match.',
      },
      {
        name: 'Simulate TX',
        tag: 'Offline',
        body: 'Logs outbound packets even when no pedal is plugged in.',
        tip: 'Great for exploring the app or checking generated MIDI bytes without hardware.',
      },
      {
        name: 'SysEx / CC · PC',
        tag: 'Transport',
        body: 'Switches between the native M-Vave SysEx protocol and standard MIDI Control Change / Program Change messages.',
        tip: 'Keep it on SysEx for Cube Baby AC — that is the native format the pedal speaks.',
      },
      {
        name: 'Ping ID · Read RAM · Read 0x04/+48',
        tag: 'Diagnostics',
        body: 'Read-only queries for extra memory regions used when researching firmware or mapping new pedal models.',
        tip: 'On Cube Baby AC, Ping ID does not reply — this is completely normal.',
      },
      {
        name: 'Filter · Expand · Copy · Clear',
        tag: 'Utilities',
        body: 'Filter entries by active pedal, widen the monitor, copy the full formatted history, or clear the list.',
        tip: '"Copy" exports clean timestamped text ready to share when debugging.',
      },
    ],
    memoryTitle: 'Understanding the 3 rows (+00 A, +10 B, +20 C)',
    memorySubtitle:
      'Clicking "Read Presets" returns 48 bytes split into 3 consecutive 16-byte blocks — one per footswitch:',
    memorySlotNote:
      'The last 6 bytes (+0A to +0F) are firmware constants (01 01 01 00 00 00) automatically preserved by the editor on every write.',
    memoryFields: [
      { offset: '+00', label: 'EQ High', range: '0–127' },
      { offset: '+01', label: 'EQ Mid', range: '0–127' },
      { offset: '+02', label: 'EQ Low', range: '0–127' },
      { offset: '+03', label: 'Time', range: '0–127' },
      { offset: '+04', label: 'MOD', range: '0–15' },
      { offset: '+05', label: 'Volume', range: '0–127' },
      { offset: '+06', label: 'Anti-FB', range: '0–8' },
      { offset: '+07', label: 'SPACE', range: '0–31' },
      { offset: '+08', label: 'Comp', range: '0–8' },
      { offset: '+09', label: 'IR-CAB', range: '0–8' },
    ],
    whenTitle: 'When should you open the MIDI Monitor?',
    whenSubtitle: 'Leave it closed for everyday playing — open it in these 4 moments:',
    whenCases: [
      {
        title: 'Verify the pedal is responding',
        detail: 'Move any control and look for a green RX "ACK (OK, CS OK)" right above the blue TX line.',
      },
      {
        title: 'Pull changes made on physical knobs',
        detail: 'Saved a tone directly on the pedal? Click "Read Presets" to sync A, B, and C into the app.',
      },
      {
        title: 'Try the editor without hardware plugged in',
        detail: 'Enable "Simulate TX" to preview the exact commands each slider sends.',
      },
      {
        title: 'Map another pedal model (e.g. Cube Baby Guitar)',
        detail: 'Use "Read Presets" + "Copy" to capture real byte diffs when calibrating a new device.',
      },
    ],
    allDocsBtn: 'All Docs',
    backToEditorBtn: 'Back to Editor',
  },
};
