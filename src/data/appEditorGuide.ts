import type { Locale } from '../i18n/translations';
import type { GuideSectionLink, GuideStepCard } from './cubeBabyAcGuide';

export interface AppLayoutArea {
  num: string;
  name: string;
  summary: string;
}

export interface AppControlTipCard {
  title: string;
  tag: string;
  body: string;
  tip: string;
}

export interface AppPresetCompareCard {
  title: string;
  badge: string;
  whenToUse: string;
  bullets: string[];
}

export interface AppTroubleshootItem {
  symptom: string;
  fix: string;
}

export interface AppEditorGuideContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  highlights: string[];
  sections: GuideSectionLink[];
  connectTitle: string;
  connectSubtitle: string;
  connectSteps: GuideStepCard[];
  layoutTitle: string;
  layoutSubtitle: string;
  layoutSvgLabels: {
    topBar: string;
    sidebar: string;
    presets: string;
    controls: string;
    midiLog: string;
  };
  layoutAreas: AppLayoutArea[];
  controlsTitle: string;
  controlsSubtitle: string;
  controlsCards: AppControlTipCard[];
  presetsTitle: string;
  presetsSubtitle: string;
  presetsCompare: AppPresetCompareCard[];
  backupCallout: string;
  troubleshootTitle: string;
  troubleshootSubtitle: string;
  troubleshootItems: AppTroubleshootItem[];
  allDocsBtn: string;
  backToEditorBtn: string;
}

export const APP_EDITOR_GUIDE: Record<Locale, AppEditorGuideContent> = {
  'pt-BR': {
    heroEyebrow: 'Manual do App · Início Rápido',
    heroTitle: 'Como Usar o Cube Baby Editor',
    heroSubtitle:
      'Um guia direto ao ponto para conectar o pedal no navegador, editar timbres em tempo real e organizar seus presets sem perder nada.',
    highlights: [
      '100% local no navegador (Chrome / Brave)',
      'Edição em tempo real via WebMIDI',
      'Biblioteca Virtual ilimitada + JSON',
      'Interface PT-BR / EN',
    ],
    sections: [
      { id: 'app-doc-connect', label: 'Conectar em 3 Passos' },
      { id: 'app-doc-layout', label: 'Mapa da Tela' },
      { id: 'app-doc-controls', label: 'Controles & Efeitos' },
      { id: 'app-doc-presets', label: 'Slots & Biblioteca' },
      { id: 'app-doc-troubleshoot', label: 'Dúvidas Rápidas' },
    ],
    connectTitle: 'Conecte e toque em 3 passos',
    connectSubtitle:
      'Não precisa instalar drivers: o app fala direto com o pedal pela WebMIDI API.',
    connectSteps: [
      {
        number: '1',
        title: 'Abra no Chrome ou Brave',
        body: 'O app usa WebMIDI com SysEx. Se o navegador pedir permissão de dispositivos MIDI, clique em Permitir.',
      },
      {
        number: '2',
        title: 'Plugue o USB e clique em Conectar',
        body: 'Use um cabo USB de dados, escolha a porta do pedal no topo e clique em "Conectar". No Cube Baby AC, os slots A, B e C sincronizam na hora.',
      },
      {
        number: '3',
        title: 'Alinhe o Slot do pedal e do app',
        body: 'Com o pedal em modo PRESET, deixe o mesmo slot (A, B ou C) selecionado no pedal e na tela. Todo ajuste nos sliders já muda o som ao vivo.',
      },
    ],
    layoutTitle: 'Mapa da Interface',
    layoutSubtitle: 'A tela é dividida em 4 áreas simples — cada uma com um papel claro:',
    layoutSvgLabels: {
      topBar: '1 · Barra Superior (Modelo, PT/EN, Porta USB, Conectar)',
      sidebar: 'Menu',
      presets: '2 · Slots Físicos (A, B, C) e Salvar no Pedal',
      controls: '3 · Controles de Dinâmica, Efeitos e IR-CAB',
      midiLog: '4 · Monitor MIDI',
    },
    layoutAreas: [
      {
        num: '1',
        name: 'Barra Superior e Menu Lateral',
        summary:
          'O topo alterna entre Cube Baby AC e Guitarra, troca idioma (PT/EN) e conecta a porta USB. A barra lateral esquerda navega entre Editor, Biblioteca e Docs.',
      },
      {
        num: '2',
        name: 'Barra de Slots Físicos (A, B, C)',
        summary:
          'Seleciona e grava os 3 slots físicos do pedal, além de permitir restaurar os controles para o padrão.',
      },
      {
        num: '3',
        name: 'Painel de Controles',
        summary:
          'Cards gerados conforme o pedal escolhido: EQ, Compressor, Anti-FB, módulos de efeito e seletor de slots IR-CAB.',
      },
      {
        num: '4',
        name: 'Monitor MIDI (Opcional)',
        summary:
          'Painel recolhível na direita para ver pacotes TX/RX em hexadecimal, fazer leituras manuais do pedal ou testar offline com "Simular TX".',
      },
    ],
    controlsTitle: 'Dicas para ajustar seus timbres',
    controlsSubtitle: 'Pequenos atalhos que deixam a regulagem mais rápida e precisa:',
    controlsCards: [
      {
        title: 'Sliders, botões − / + e duplo clique',
        tag: 'Precisão',
        body: 'Arraste o slider para mudanças rápidas ou clique em − e + para ajustar de 1 em 1 sem errar o ponto.',
        tip: 'Duplo clique no nome ou no valor numérico restaura aquele controle para o padrão.',
      },
      {
        title: 'Módulos exclusivos (MOD e SPACE)',
        tag: 'Cube Baby AC',
        body: 'No Cube Baby AC, escolha Desligado ou 1 efeito por bloco (Chorus ou Tremolo no MOD; Reverb ou Delay no SPACE) e ajuste a intensidade.',
        tip: 'O app lembra o último nível de cada efeito: alterne entre eles com 1 clique para comparar o som!',
      },
      {
        title: 'Seletores de IR-CAB (0 a 8)',
        tag: 'Instantâneo',
        body: 'Os botões OFF e IR 1 a IR 8 enviam o comando sem atraso assim que você clica.',
        tip: 'No Cube Baby AC, o controle Time / Cauda indica automaticamente se está atuando no Reverb, no Delay ou inativo.',
      },
      {
        title: 'Perfis separados (AC e Guitarra)',
        tag: 'Multi-pedal',
        body: 'Os valores do Cube Baby AC e do Cube Baby de Guitarra ficam isolados — trocar de modelo no topo não mistura suas regulagens.',
        tip: 'Obs.: o mapeamento de hardware do modelo de Guitarra ainda está pendente de captura com pedal físico.',
      },
    ],
    presetsTitle: 'Slots Físicos vs. Biblioteca Virtual',
    presetsSubtitle:
      'Entenda onde cada timbre fica salvo para organizar seus sons com tranquilidade:',
    presetsCompare: [
      {
        title: 'Slots Físicos (A, B e C)',
        badge: 'Memória do pedal',
        whenToUse: 'Os 3 timbres que vão com você quando desconectar o pedal do PC.',
        bullets: [
          'Ao editar no Cube Baby AC conectado, cada ajuste já atualiza o slot selecionado em tempo real.',
          'Use "Salvar no Preset A/B/C" para gravar o bloco completo de 16 bytes e confirmar o estado do slot.',
          'A troca de slot físico continua sendo feita pisando nos footswitches A, B ou C do pedal.',
        ],
      },
      {
        title: 'Biblioteca Virtual (Aba Biblioteca)',
        badge: 'Navegador + JSON',
        whenToUse: 'Guarde 10, 20 ou mais timbres diferentes no PC e envie qualquer um para o pedal em 1 clique pela aba Biblioteca na lateral.',
        bullets: [
          'Abra a aba Biblioteca na sidebar, digite um nome e clique em "+ Salvar Atual" para guardar o timbre do Editor.',
          'Escolha o slot físico de destino (A, B ou C) e clique no card de um preset salvo para aplicá-lo na hora.',
          'Use os ícones do card para atualizar (↻), renomear (✎) ou excluir com confirmação (✕).',
        ],
      },
    ],
    backupCallout:
      'Importante sobre backup: a Biblioteca Virtual usa o localStorage do navegador. Se você limpar os dados do site, esses presets somem — por isso, clique em "Exportar JSON" periodicamente para salvar uma cópia no seu computador. O botão "Importar JSON" mescla os arquivos sem apagar o que já existe.',
    troubleshootTitle: 'Solução Rápida de Dúvidas',
    troubleshootSubtitle: 'Se algo não sair como esperado, confira estes 4 pontos:',
    troubleshootItems: [
      {
        symptom: 'Mexe nos sliders mas o som do violão não muda',
        fix: 'Confira se o pedal está em modo PRESET e se o LED físico aceso (A, B ou C) é o mesmo slot selecionado no app.',
      },
      {
        symptom: 'Nenhuma porta MIDI aparece na lista',
        fix: 'Verifique se o pedal está ligado, teste outro cabo USB (cabos só de energia não trafegam dados) e clique no botão ↻.',
      },
      {
        symptom: 'Erro de permissão MIDI / SysEx',
        fix: 'Clique no ícone de configurações/cadeado ao lado do endereço no Chrome ou Brave e libere "Dispositivos MIDI (SysEx)".',
      },
      {
        symptom: 'Quero testar o app sem o pedal plugado',
        fix: 'Abra o Monitor MIDI na direita e marque "Simular TX": você pode mexer nos controles e inspecionar os pacotes sem hardware.',
      },
    ],
    allDocsBtn: 'Todos os Docs',
    backToEditorBtn: 'Voltar para o Editor',
  },
  en: {
    heroEyebrow: 'App Manual · Quick Start',
    heroTitle: 'How to Use Cube Baby Editor',
    heroSubtitle:
      'A straight-to-the-point guide to connecting your pedal in the browser, tweaking tones live, and keeping your presets safely backed up.',
    highlights: [
      '100% local in browser (Chrome / Brave)',
      'Real-time WebMIDI editing',
      'Unlimited Virtual Library + JSON',
      'PT-BR / EN interface',
    ],
    sections: [
      { id: 'app-doc-connect', label: 'Connect in 3 Steps' },
      { id: 'app-doc-layout', label: 'Screen Map' },
      { id: 'app-doc-controls', label: 'Controls & Effects' },
      { id: 'app-doc-presets', label: 'Slots & Library' },
      { id: 'app-doc-troubleshoot', label: 'Quick Troubleshooting' },
    ],
    connectTitle: 'Connect and play in 3 steps',
    connectSubtitle:
      'No drivers required: the app communicates directly with your pedal over the WebMIDI API.',
    connectSteps: [
      {
        number: '1',
        title: 'Open in Chrome or Brave',
        body: 'The editor uses WebMIDI with SysEx enabled. When prompted by the browser, allow MIDI device access.',
      },
      {
        number: '2',
        title: 'Plug in USB and click Connect',
        body: 'Use a data-capable USB cable, pick the pedal port in the top bar, and click "Connect". On Cube Baby AC, slots A, B, and C sync automatically.',
      },
      {
        number: '3',
        title: 'Match Pedal and App Slot',
        body: 'Keep the pedal in PRESET mode on the same slot (A, B, or C) selected in the editor. Every slider move updates your sound immediately.',
      },
    ],
    layoutTitle: 'Interface Map',
    layoutSubtitle: 'The workspace is split into 4 clean areas — each with a single purpose:',
    layoutSvgLabels: {
      topBar: '1 · Top Bar (Model, PT/EN, USB Port, Connect)',
      sidebar: 'Nav',
      presets: '2 · Hardware Slots (A, B, C) & Save to Pedal',
      controls: '3 · Dynamics, Effects, and IR-CAB Controls',
      midiLog: '4 · MIDI Monitor',
    },
    layoutAreas: [
      {
        num: '1',
        name: 'Top Bar & Left Sidebar',
        summary:
          'The top bar switches between Cube Baby AC and Guitar, toggles language (PT/EN), and connects USB. The left sidebar switches between Editor, Library, and Docs.',
      },
      {
        num: '2',
        name: 'Hardware Slot Bar (A, B, C)',
        summary:
          'Selects and writes to the pedal’s 3 hardware slots and resets controls to defaults.',
      },
      {
        num: '3',
        name: 'Control Cards',
        summary:
          'Dynamically rendered for the active model: EQ, Compressor, Anti-FB, effect modules, and IR-CAB slot selectors.',
      },
      {
        num: '4',
        name: 'MIDI Monitor (Optional)',
        summary:
          'Collapsible side panel to inspect raw TX/RX hex packets, trigger manual pedal reads, or test offline with "Simulate TX".',
      },
    ],
    controlsTitle: 'Tips for dialing in tones',
    controlsSubtitle: 'Small quality-of-life features built into every control:',
    controlsCards: [
      {
        title: 'Sliders, − / + steppers & double-click',
        tag: 'Precision',
        body: 'Drag sliders for fast sweeps or tap − and + for exact single-step fine tuning.',
        tip: 'Double-click any parameter label or value badge to reset it to its default value.',
      },
      {
        title: 'Exclusive modules (MOD & SPACE)',
        tag: 'Cube Baby AC',
        body: 'On Cube Baby AC, pick Off or 1 active effect per module (Chorus or Tremolo in MOD; Reverb or Delay in SPACE) and dial its intensity.',
        tip: 'The app remembers your last level for each effect so you can A/B compare sounds in 1 click.',
      },
      {
        title: 'IR-CAB selectors (0 to 8)',
        tag: 'Instant',
        body: 'Clicking OFF or IR 1–8 sends the change immediately with no debounce delay.',
        tip: 'On Cube Baby AC, the Time / Decay hint updates automatically to show whether it affects Reverb, Delay, or is idle.',
      },
      {
        title: 'Isolated profiles (AC & Guitar)',
        tag: 'Multi-pedal',
        body: 'Settings for Cube Baby AC and Cube Baby Guitar stay completely separate when switching models in the header.',
        tip: 'Note: real hardware byte mapping for the Guitar model is still pending physical pedal capture.',
      },
    ],
    presetsTitle: 'Hardware Slots vs. Virtual Library',
    presetsSubtitle: 'Know where each tone lives so you never lose a favorite sound:',
    presetsCompare: [
      {
        title: 'Hardware Slots (A, B & C)',
        badge: 'Pedal memory',
        whenToUse: 'The 3 tones stored inside the pedal when you unplug from the computer.',
        bullets: [
          'While connected to Cube Baby AC, tweaking controls updates the selected slot live.',
          'Click "Save to Preset A/B/C" to write the full 16-byte slot block cleanly.',
          'Hardware slot switching is still performed using the physical A, B, and C footswitches.',
        ],
      },
      {
        title: 'Virtual Library (Library Tab)',
        badge: 'Browser + JSON',
        whenToUse: 'Store as many tones as you want on your PC and load any of them onto the pedal in 1 click from the sidebar Library tab.',
        bullets: [
          'Open the Library tab in the sidebar, type a name, and click "+ Save Current" to snapshot your current Editor tone.',
          'Pick the target hardware slot (A, B, or C) and click any saved card to apply it immediately.',
          'Use the card icons to update (↻), rename (✎), or delete with confirmation (✕).',
        ],
      },
    ],
    backupCallout:
      'Backup tip: the Virtual Library is stored in browser localStorage. Clearing browser site data will erase it — click "Export JSON" regularly to keep a backup file on your computer. "Import JSON" safely merges presets without wiping existing ones.',
    troubleshootTitle: 'Quick Troubleshooting',
    troubleshootSubtitle: 'If something behaves unexpectedly, check these 4 quick fixes:',
    troubleshootItems: [
      {
        symptom: 'Moving sliders does not change the guitar sound',
        fix: 'Make sure the pedal is in PRESET mode and its lit LED (A, B, or C) matches the slot selected in the app.',
      },
      {
        symptom: 'No MIDI port appears in the dropdown',
        fix: 'Check that the pedal is powered on, try a data-capable USB cable (charge-only cables will not work), and click ↻.',
      },
      {
        symptom: 'MIDI / SysEx permission denied',
        fix: 'Click the site settings icon in Chrome or Brave’s address bar and allow MIDI (SysEx) device access.',
      },
      {
        symptom: 'Want to explore without a pedal plugged in',
        fix: 'Open the MIDI Monitor on the right and enable "Simulate TX" to inspect generated packets offline.',
      },
    ],
    allDocsBtn: 'All Docs',
    backToEditorBtn: 'Back to Editor',
  },
};
