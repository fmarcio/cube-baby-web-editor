import type { Locale } from '../i18n/translations';

export type DocId = 'app-guide' | 'cube-baby-ac' | 'midi-monitor';

export interface DocCatalogCard {
  id: DocId;
  icon: 'app-editor' | 'pedal-ac' | 'midi-monitor';
  badge: string;
  meta: string;
  title: string;
  summary: string;
  openLabel: string;
}

export interface DocsHubContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  backToEditorBtn: string;
  allDocsBtn: string;
  sidebarDocsListLabel: string;
  cards: readonly DocCatalogCard[];
}

export const DOCS_HUB_CONTENT: Record<Locale, DocsHubContent> = {
  'pt-BR': {
    eyebrow: 'Central de Documentação',
    title: 'Docs',
    subtitle:
      'Escolha um guia visual abaixo para aprender rápido como usar o editor web, dominar seu pedal ou entender o Monitor MIDI.',
    backToEditorBtn: 'Voltar para o Editor',
    allDocsBtn: 'Todos os Docs',
    sidebarDocsListLabel: 'Documentos',
    cards: [
      {
        id: 'app-guide',
        icon: 'app-editor',
        badge: 'Editor Web',
        meta: '5 seções · Leitura rápida',
        title: 'Manual do App — Cube Baby Editor',
        summary:
          'Como conectar via WebMIDI, ajustar efeitos com precisão, usar a Biblioteca Virtual, fazer backup em JSON e resolver dúvidas comuns.',
        openLabel: 'Abrir manual do app',
      },
      {
        id: 'cube-baby-ac',
        icon: 'pedal-ac',
        badge: 'Pedal Físico · AC',
        meta: '8 seções · Com receitas',
        title: 'Guia Visual — M-Vave Cube Baby AC',
        summary:
          'Manual ilustrado do pedal de violão: conexões traseiras, cadeia de som, efeitos, modos PRESET/LIVE/EDIT, afinador, 8 IRs e timbres prontos.',
        openLabel: 'Abrir guia do pedal',
      },
      {
        id: 'midi-monitor',
        icon: 'midi-monitor',
        badge: 'Diagnóstico · MIDI',
        meta: '5 seções · Sem jargão',
        title: 'Como Funciona o Monitor MIDI',
        summary:
          'Entenda TX, RX, os botões seguros de leitura, como testar offline com Simular TX e o que significam as linhas decodificadas dos presets A, B e C.',
        openLabel: 'Abrir guia do monitor',
      },
    ],
  },
  en: {
    eyebrow: 'Documentation Hub',
    title: 'Docs',
    subtitle:
      'Pick a visual guide below to quickly learn how to use this web editor, master your pedal, or understand the MIDI Monitor.',
    backToEditorBtn: 'Back to Editor',
    allDocsBtn: 'All Docs',
    sidebarDocsListLabel: 'Documents',
    cards: [
      {
        id: 'app-guide',
        icon: 'app-editor',
        badge: 'Web Editor',
        meta: '5 sections · Quick read',
        title: 'App Guide — Cube Baby Editor',
        summary:
          'How to connect via WebMIDI, fine-tune effects, organize presets in the Virtual Library, back up to JSON, and troubleshoot common issues.',
        openLabel: 'Open app guide',
      },
      {
        id: 'cube-baby-ac',
        icon: 'pedal-ac',
        badge: 'Hardware · AC',
        meta: '8 sections · Starter recipes',
        title: 'Visual Guide — M-Vave Cube Baby AC',
        summary:
          'Illustrated manual for the acoustic pedal: rear jacks, signal chain, effects, PRESET/LIVE/EDIT modes, built-in tuner, 8 IRs, and ready-to-play tones.',
        openLabel: 'Open pedal guide',
      },
      {
        id: 'midi-monitor',
        icon: 'midi-monitor',
        badge: 'Diagnostics · MIDI',
        meta: '5 sections · Jargon-free',
        title: 'How the MIDI Monitor Works',
        summary:
          'Understand TX, RX, safe read buttons, offline testing with Simulate TX, and what the decoded preset rows for Slots A, B, and C mean.',
        openLabel: 'Open monitor guide',
      },
    ],
  },
};
