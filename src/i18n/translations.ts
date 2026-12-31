import type { DeviceProfileId, HardwareSlot } from '../midi/presetTypes';
import type { MidiConnectionStatus, MidiErrorCode } from '../midi/useWebMidi';

export type Locale = 'pt-BR' | 'en';

export const DEFAULT_LOCALE: Locale = 'pt-BR';

export interface LocalizedProfileCopy {
  name: string;
  subtitle: string;
  groups: Record<string, { title: string; description: string }>;
  exclusiveModules?: Record<string, { title: string; badge: string }>;
  params: Record<string, { label: string; shortHint?: string }>;
  optionDescriptions?: {
    bypass: string;
    irPrefix: string;
    preampPrefix: string;
  };
}

export interface TranslationDictionary {
  brandSubtitle: string;
  sidebar: {
    ariaLabel: string;
    menuLabel: string;
    expandTitle: string;
    collapseTitle: string;
    editorLabel: string;
    editorTitle: string;
    libraryLabel: string;
    libraryTitle: string;
    docsLabel: string;
    docsTitle: string;
    tocLabel: string;
  };
  languageAriaLabel: string;
  deviceSelectorAriaLabel: string;
  midiPortLabel: string;
  noMidiPort: string;
  refreshPortsTitle: string;
  connect: string;
  disconnect: string;
  status: Record<MidiConnectionStatus, string>;
  midiErrors: Record<MidiErrorCode, string>;
  statusTooltip: {
    output: string;
    input: string;
    sysexActive: string;
  };
  midiLogBtn: string;
  txModeLabel: string;
  debounceLabel: string;
  presetBar: {
    ariaLabel: string;
    hardwareSlotsEyebrow: string;
    presetsListAriaLabel: string;
    loadHardwareSlotTitle: (slot: HardwareSlot) => string;
    loadLocalPresetTitle: (name: string) => string;
    unsavedTitle: string;
    unsavedAria: string;
    resetControls: string;
    resetControlsTitle: string;
    saveToPreset: (slot?: HardwareSlot) => string;
    saveToSlotTitle: (slot: HardwareSlot) => string;
    saveSelectedTitle: string;
  };
  parameterControl: {
    doubleClickResetTitle: (defaultVal: number) => string;
    valueButtonTitle: (formattedVal: string, defaultVal: number) => string;
    decreaseAria: (label: string) => string;
    increaseAria: (label: string) => string;
  };
  splitEffect: {
    offLabel: string;
    modeAriaLabel: (moduleTitle: string) => string;
    intensityLabel: (effectName: string) => string;
    intensityIdleLabel: (moduleName: string) => string;
    selectToEnableHint: (leftName: string, rightName: string) => string;
    timeHintReverb: string;
    timeHintDelay: string;
    timeHintInactive: string;
  };
  midiLog: {
    panelAriaLabel: string;
    title: string;
    expand: string;
    compact: string;
    expandTitle: string;
    compactTitle: string;
    collapseTitle: string;
    filterPrefix: string;
    copy: string;
    copied: string;
    clear: string;
    txFormatAria: string;
    pingId: string;
    pingIdTitle: string;
    readPresets: string;
    readPresetsTitle: string;
    readRam: string;
    readRamTitle: string;
    readExtra: string;
    readExtraTitle: string;
    simulateTx: string;
    simulateTxTitle: string;
    emptyTitle: string;
    emptyConnected: string;
    emptyDisconnected: string;
    rawSysEx: (bytes: number) => string;
    footerCount: (visible: number, max: number) => string;
    footerHint: string;
  };
  feedback: {
    syncedFromPedal: (slot: HardwareSlot) => string;
    slotSavedToPedal: (slot: HardwareSlot) => string;
    slotSavedLocally: (slot: HardwareSlot) => string;
    presetUpdated: (name: string) => string;
  };
  localLibrary: {
    ariaLabel: string;
    title: string;
    subtitle: (modelName: string) => string;
    backToEditor: string;
    targetSlotLabel: string;
    targetSlotHint: (slot: HardwareSlot) => string;
    currentSnapshotLabel: string;
    backupHint: string;
    exportJson: string;
    exportJsonTitle: (totalCount: number) => string;
    importJson: string;
    importJsonTitle: string;
    expandTitle: string;
    collapseTitle: string;
    namePlaceholder: string;
    saveCurrentBtn: string;
    emptyState: (modelName: string) => string;
    applyTitle: (name: string, slot: HardwareSlot) => string;
    updateBtnTitle: string;
    renameBtnTitle: string;
    deleteBtnTitle: string;
    confirmDelete: string;
    confirmSave: string;
    cancel: string;
    appliedFeedback: (name: string, slot: HardwareSlot, connected: boolean) => string;
    savedFeedback: (name: string) => string;
    updatedFeedback: (name: string) => string;
    renamedFeedback: (name: string) => string;
    deletedFeedback: (name: string) => string;
    exportedFeedback: (count: number) => string;
    importedFeedback: (added: number, updated: number) => string;
    importErrorInvalid: string;
  };
  logSummaries: {
    selectPreset: (slot: HardwareSlot) => string;
    applyPreset: (name: string, paramId: string, value: number) => string;
    saveSlot16B: (slot: HardwareSlot) => string;
    resetSlot: (slot: HardwareSlot, paramId: string, value: number) => string;
    initialSync: string;
  };
  profiles: Record<DeviceProfileId, LocalizedProfileCopy>;
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  'pt-BR': {
    brandSubtitle: 'WebMIDI Local',
    sidebar: {
      ariaLabel: 'Navegação principal',
      menuLabel: 'Navegação',
      expandTitle: 'Expandir menu lateral',
      collapseTitle: 'Recolher menu lateral',
      editorLabel: 'Editor',
      editorTitle: 'Editor de controles e presets',
      libraryLabel: 'Biblioteca',
      libraryTitle: 'Biblioteca virtual de presets (localStorage + JSON)',
      docsLabel: 'Docs',
      docsTitle: 'Central de documentação e guias visuais',
      tocLabel: 'Seções do Guia',
    },
    languageAriaLabel: 'Selecionar idioma',
    deviceSelectorAriaLabel: 'Selecionar modelo de pedal M-Vave',
    midiPortLabel: 'Porta MIDI',
    noMidiPort: 'Nenhuma porta MIDI detectada',
    refreshPortsTitle: 'Atualizar lista de portas MIDI USB',
    connect: 'Conectar',
    disconnect: 'Desconectar',
    status: {
      connected: 'Conectado',
      connecting: 'Conectando...',
      disconnected: 'Desconectado',
      unsupported: 'Sem WebMIDI',
      error: 'Erro MIDI',
    },
    midiErrors: {
      unsupported:
        'WebMIDI API não suportada neste navegador. Abra em Chrome ou Brave.',
      permission_denied:
        'Permissão MIDI/SysEx negada pelo navegador. Libere acesso MIDI (SysEx) nas permissões do site.',
      no_ports:
        'Nenhuma porta MIDI encontrada. Conecte o pedal via USB e clique em atualizar.',
      port_disconnected: 'A porta MIDI conectada foi removida fisicamente.',
      unknown: 'Falha desconhecida ao inicializar WebMIDI.',
    },
    statusTooltip: {
      output: 'Saída',
      input: 'Entrada',
      sysexActive: 'SysEx ativo',
    },
    midiLogBtn: 'Log MIDI',
    txModeLabel: 'Modo TX',
    debounceLabel: 'Debounce',
    presetBar: {
      ariaLabel: 'Gerenciamento de presets',
      hardwareSlotsEyebrow: 'Slots Físicos',
      presetsListAriaLabel: 'Presets',
      loadHardwareSlotTitle: (slot) => `Carregar slot físico ${slot} do pedal`,
      loadLocalPresetTitle: (name) => `Carregar preset ${name}`,
      unsavedTitle: 'Alterações não salvas neste slot',
      unsavedAria: 'Modificado',
      resetControls: 'Resetar Controles',
      resetControlsTitle:
        'Restaurar os parâmetros atuais deste modelo para os valores iniciais',
      saveToPreset: (slot) =>
        slot ? `Salvar no Preset ${slot}` : 'Salvar no Preset',
      saveToSlotTitle: (slot) => `Enviar comando para salvar no slot ${slot}`,
      saveSelectedTitle: 'Salvar no preset selecionado',
    },
    parameterControl: {
      doubleClickResetTitle: (defaultVal) =>
        `Duplo clique para restaurar padrão (${defaultVal})`,
      valueButtonTitle: (formattedVal, defaultVal) =>
        `Valor atual: ${formattedVal}. Duplo clique para restaurar (${defaultVal}).`,
      decreaseAria: (label) => `Diminuir ${label}`,
      increaseAria: (label) => `Aumentar ${label}`,
    },
    splitEffect: {
      offLabel: 'Desligado',
      modeAriaLabel: (moduleTitle) => `Selecionar efeito de ${moduleTitle}`,
      intensityLabel: (effectName) => `Intensidade · ${effectName}`,
      intensityIdleLabel: (moduleName) => `Intensidade · ${moduleName}`,
      selectToEnableHint: (leftName, rightName) =>
        `Selecione ${leftName} ou ${rightName} acima para ativar`,
      timeHintReverb: 'Knob TIME — cauda do Reverb (0–127)',
      timeHintDelay: 'Knob TIME — tempo das repetições do Delay (0–127)',
      timeHintInactive: 'Knob TIME — inativo enquanto SPACE está desligado',
    },
    midiLog: {
      panelAriaLabel: 'Log de pacotes MIDI',
      title: 'Monitor MIDI',
      expand: 'Ampliar',
      compact: 'Compactar',
      expandTitle: 'Ampliar largura do monitor',
      compactTitle: 'Voltar largura padrão do monitor',
      collapseTitle: 'Recolher painel de log MIDI',
      filterPrefix: 'Filtrar',
      copy: 'Copiar',
      copied: 'Copiado!',
      clear: 'Limpar',
      txFormatAria: 'Formato TX',
      pingId: 'Ping ID',
      pingIdTitle: 'Enviar comando M-Vave 0x11 (Identify) — somente leitura',
      readPresets: 'Ler Presets',
      readPresetsTitle:
        'Ler 48 bytes dos Presets A/B/C (0x05 @ 0x00000000) — somente leitura',
      readRam: 'Ler RAM',
      readRamTitle:
        'Ler 48 bytes da RAM Live (0x05 @ 0x80000000) — somente leitura',
      readExtra: 'Ler 0x04/+48',
      readExtraTitle: 'Ler região 0x04 (@0x00) e 0x05 (@0x30) — somente leitura',
      simulateTx: 'Simular TX',
      simulateTxTitle:
        'Permite inspecionar os pacotes TX gerados no log mesmo sem pedal conectado',
      emptyTitle: 'Nenhum pacote MIDI registrado.',
      emptyConnected:
        'Mova controles ou use os botões de leitura acima para ver pacotes TX/RX em hexadecimal.',
      emptyDisconnected:
        'Conecte o pedal via USB ou ative "Simular TX" para inspecionar os bytes gerados.',
      rawSysEx: (bytes) => `SysEx bruto (${bytes}B)`,
      footerCount: (visible, max) => `${visible} de até ${max} registros`,
      footerHint: 'Mais recentes no topo · role para ver histórico',
    },
    feedback: {
      syncedFromPedal: (slot) =>
        `Presets A, B e C sincronizados do pedal (Slot ${slot})`,
      slotSavedToPedal: (slot) => `Slot ${slot} gravado no pedal`,
      slotSavedLocally: (slot) => `Estado salvo localmente no Slot ${slot}`,
      presetUpdated: (name) => `Preset "${name}" atualizado`,
    },
    localLibrary: {
      ariaLabel: 'Biblioteca virtual de presets',
      title: 'Biblioteca Virtual',
      subtitle: (modelName) =>
        `Salve quantos timbres quiser para ${modelName}, aplique com 1 clique no slot físico escolhido e faça backup em JSON.`,
      backToEditor: 'Voltar para o Editor',
      targetSlotLabel: 'Aplicar no slot físico:',
      targetSlotHint: (slot) => `Aplica no Slot ${slot}`,
      currentSnapshotLabel: 'Timbre atual no Editor',
      backupHint:
        'Salvo localmente no navegador (localStorage). Presets JSON guardam os parâmetros e o número do slot IR (0–8), não arquivos .wav de IR. Use Exportar JSON para manter backup no PC.',
      exportJson: 'Exportar JSON',
      exportJsonTitle: (totalCount) =>
        `Baixar backup JSON com todos os ${totalCount} presets virtuais`,
      importJson: 'Importar JSON',
      importJsonTitle:
        'Importar presets virtuais de um arquivo .json (mescla sem apagar os existentes)',
      expandTitle: 'Expandir biblioteca virtual',
      collapseTitle: 'Recolher biblioteca virtual',
      namePlaceholder: 'Nome do novo preset (ex: Dedilhado Folk)',
      saveCurrentBtn: '+ Salvar Atual',
      emptyState: (modelName) =>
        `Nenhum preset virtual salvo para ${modelName}. Ajuste os controles e salve acima.`,
      applyTitle: (name, slot) => `Aplicar "${name}" no Slot ${slot}`,
      updateBtnTitle: 'Sobrescrever este preset virtual com os controles atuais',
      renameBtnTitle: 'Renomear preset',
      deleteBtnTitle: 'Excluir preset',
      confirmDelete: 'Confirmar?',
      confirmSave: 'OK',
      cancel: 'Cancelar',
      appliedFeedback: (name, slot, connected) =>
        connected
          ? `"${name}" aplicado no Slot ${slot}`
          : `"${name}" carregado no Slot ${slot} (offline)`,
      savedFeedback: (name) => `Preset "${name}" salvo na biblioteca`,
      updatedFeedback: (name) => `Preset "${name}" atualizado com os controles atuais`,
      renamedFeedback: (name) => `Preset renomeado para "${name}"`,
      deletedFeedback: (name) => `Preset "${name}" removido da biblioteca`,
      exportedFeedback: (count) =>
        `Backup JSON exportado (${count} ${count === 1 ? 'preset' : 'presets'})`,
      importedFeedback: (added, updated) =>
        `Importado: ${added} novo(s)${updated > 0 ? `, ${updated} atualizado(s)` : ''}`,
      importErrorInvalid:
        'Arquivo JSON inválido ou sem presets compatíveis.',
    },
    logSummaries: {
      selectPreset: (slot) => `Selecionar Preset ${slot}`,
      applyPreset: (name, paramId, value) =>
        `Aplicar "${name}" · ${paramId}=${value}`,
      saveSlot16B: (slot) => `Gravar 16B no Preset ${slot}`,
      resetSlot: (slot, paramId, value) =>
        `Reset Slot ${slot} · ${paramId}=${value}`,
      initialSync: 'Sincronização inicial · Read Presets 0x23 (48B)',
    },
    profiles: {
      'cube-baby-ac': {
        name: 'Cube Baby AC (Violão)',
        subtitle:
          'Dinâmica, EQ de 3 bandas, Anti-FB, efeitos acústicos e IR de corpo',
        groups: {
          'dynamics-eq': {
            title: 'Dinâmica / EQ',
            description:
              'Volume do preset, compressão, EQ de 3 bandas e supressão de microfonia',
          },
          effects: {
            title: 'Efeitos',
            description:
              'Escolha 1 efeito ativo por módulo (MOD e SPACE funcionam juntos) e ajuste o tempo/cauda',
          },
          'ir-cab': {
            title: 'Simulação de Corpo (IR-CAB)',
            description:
              'Selecione o slot de Impulse Response de violão (0 = desligado, 1 a 8)',
          },
        },
        exclusiveModules: {
          mod: { title: 'MOD · Modulação', badge: '1 por vez' },
          space: { title: 'SPACE · Ambiência', badge: '1 por vez' },
        },
        params: {
          volume: { label: 'Volume', shortHint: 'Nível do preset (byte 0x05)' },
          compressor: { label: 'Compressor', shortHint: 'Knob COMP (0–8)' },
          eq_low: { label: 'EQ Low', shortHint: 'Knob BASS' },
          eq_mid: { label: 'EQ Mid', shortHint: 'Knob MID' },
          eq_high: { label: 'EQ High', shortHint: 'Knob TREB' },
          anti_fb: { label: 'Anti-FB', shortHint: 'Knob ANTI FB (0–8)' },
          chorus: { label: 'Chorus', shortHint: 'MOD esquerda (0–7)' },
          tremolo: { label: 'Tremolo', shortHint: 'MOD direita (0–7)' },
          reverb: { label: 'Reverb', shortHint: 'SPACE esquerda (0–14)' },
          delay: { label: 'Delay', shortHint: 'SPACE direita (0–14)' },
          space_time: {
            label: 'Time / Cauda',
            shortHint: 'Knob TIME — tempo do Delay / cauda do Reverb (0–127)',
          },
          ir_cab: {
            label: 'Slot IR-CAB',
            shortHint: 'Knob IR CAB (0 = Bypass, 1 a 8)',
          },
        },
        optionDescriptions: {
          bypass: 'Bypass (desligado)',
          irPrefix: 'Corpo IR',
          preampPrefix: 'Preamp',
        },
      },
      'cube-baby-guitar': {
        name: 'Cube Baby (Guitarra)',
        subtitle:
          '9 modelos de preamp, modulações, ambiência completa e IR de caixa',
        groups: {
          'preamp-drive': {
            title: 'Pré-amplificador / Drive',
            description:
              'Escolha o modelo de preamp (1 a 9) e ajuste ganho e tonalidade',
          },
          modulation: {
            title: 'Modulações',
            description:
              'Profundidade / intensidade de Chorus, Phaser e Tremolo',
          },
          ambience: {
            title: 'Ambiência',
            description:
              'Delay com controles independentes de tempo, repetições, mix e Reverb',
          },
          'ir-cab': {
            title: 'Simulação de Caixa (IR-CAB)',
            description:
              'Selecione o slot de Impulse Response de gabinete (0 = desligado, 1 a 8)',
          },
        },
        params: {
          preamp_type: { label: 'Preamp / Type', shortHint: 'Modelos 1 a 9' },
          gain: { label: 'Gain' },
          tone: { label: 'Tone' },
          chorus: { label: 'Chorus' },
          phaser: { label: 'Phaser' },
          tremolo: { label: 'Tremolo' },
          delay_time: { label: 'Delay Time' },
          delay_feedback: { label: 'Delay Feedback' },
          delay_mix: { label: 'Delay Mix' },
          reverb: { label: 'Reverb' },
          ir_cab: {
            label: 'Slot IR-CAB',
            shortHint: '0 = Bypass, 1 a 8 = IR de caixa',
          },
        },
        optionDescriptions: {
          bypass: 'Bypass (desligado)',
          irPrefix: 'Caixa IR',
          preampPrefix: 'Preamp',
        },
      },
    },
  },
  en: {
    brandSubtitle: 'Local WebMIDI',
    sidebar: {
      ariaLabel: 'Main navigation',
      menuLabel: 'Navigation',
      expandTitle: 'Expand sidebar',
      collapseTitle: 'Collapse sidebar',
      editorLabel: 'Editor',
      editorTitle: 'Pedal controls and preset editor',
      libraryLabel: 'Library',
      libraryTitle: 'Virtual preset library (localStorage + JSON)',
      docsLabel: 'Docs',
      docsTitle: 'Documentation hub and visual guides',
      tocLabel: 'Guide Sections',
    },
    languageAriaLabel: 'Select language',
    deviceSelectorAriaLabel: 'Select M-Vave pedal model',
    midiPortLabel: 'MIDI Port',
    noMidiPort: 'No MIDI port detected',
    refreshPortsTitle: 'Refresh USB MIDI port list',
    connect: 'Connect',
    disconnect: 'Disconnect',
    status: {
      connected: 'Connected',
      connecting: 'Connecting...',
      disconnected: 'Disconnected',
      unsupported: 'No WebMIDI',
      error: 'MIDI Error',
    },
    midiErrors: {
      unsupported:
        'WebMIDI API is not supported in this browser. Open in Chrome or Brave.',
      permission_denied:
        'MIDI/SysEx permission was denied by the browser. Allow MIDI (SysEx) access in site permissions.',
      no_ports:
        'No MIDI ports found. Connect the pedal via USB and click refresh.',
      port_disconnected: 'The connected MIDI port was physically disconnected.',
      unknown: 'Unknown failure while initializing WebMIDI.',
    },
    statusTooltip: {
      output: 'Output',
      input: 'Input',
      sysexActive: 'SysEx enabled',
    },
    midiLogBtn: 'MIDI Log',
    txModeLabel: 'TX Mode',
    debounceLabel: 'Debounce',
    presetBar: {
      ariaLabel: 'Preset management',
      hardwareSlotsEyebrow: 'Hardware Slots',
      presetsListAriaLabel: 'Presets',
      loadHardwareSlotTitle: (slot) => `Load hardware slot ${slot} from pedal`,
      loadLocalPresetTitle: (name) => `Load preset ${name}`,
      unsavedTitle: 'Unsaved changes in this slot',
      unsavedAria: 'Modified',
      resetControls: 'Reset Controls',
      resetControlsTitle:
        'Restore current parameters for this model to default values',
      saveToPreset: (slot) => (slot ? `Save to Preset ${slot}` : 'Save Preset'),
      saveToSlotTitle: (slot) => `Send save command to slot ${slot}`,
      saveSelectedTitle: 'Save to selected preset',
    },
    parameterControl: {
      doubleClickResetTitle: (defaultVal) =>
        `Double-click to restore default (${defaultVal})`,
      valueButtonTitle: (formattedVal, defaultVal) =>
        `Current value: ${formattedVal}. Double-click to restore (${defaultVal}).`,
      decreaseAria: (label) => `Decrease ${label}`,
      increaseAria: (label) => `Increase ${label}`,
    },
    splitEffect: {
      offLabel: 'Off',
      modeAriaLabel: (moduleTitle) => `Select effect for ${moduleTitle}`,
      intensityLabel: (effectName) => `Intensity · ${effectName}`,
      intensityIdleLabel: (moduleName) => `Intensity · ${moduleName}`,
      selectToEnableHint: (leftName, rightName) =>
        `Select ${leftName} or ${rightName} above to enable`,
      timeHintReverb: 'TIME knob — Reverb decay tail (0–127)',
      timeHintDelay: 'TIME knob — Delay repeat time (0–127)',
      timeHintInactive: 'TIME knob — inactive while SPACE is off',
    },
    midiLog: {
      panelAriaLabel: 'MIDI packet log',
      title: 'MIDI Monitor',
      expand: 'Expand',
      compact: 'Compact',
      expandTitle: 'Expand monitor width',
      compactTitle: 'Restore default monitor width',
      collapseTitle: 'Collapse MIDI log panel',
      filterPrefix: 'Filter',
      copy: 'Copy',
      copied: 'Copied!',
      clear: 'Clear',
      txFormatAria: 'TX format',
      pingId: 'Ping ID',
      pingIdTitle: 'Send M-Vave 0x11 (Identify) command — read-only',
      readPresets: 'Read Presets',
      readPresetsTitle:
        'Read 48 bytes of Presets A/B/C (0x05 @ 0x00000000) — read-only',
      readRam: 'Read RAM',
      readRamTitle:
        'Read 48 bytes of Live RAM (0x05 @ 0x80000000) — read-only',
      readExtra: 'Read 0x04/+48',
      readExtraTitle: 'Read region 0x04 (@0x00) and 0x05 (@0x30) — read-only',
      simulateTx: 'Simulate TX',
      simulateTxTitle:
        'Inspect generated TX packets in the log even without a connected pedal',
      emptyTitle: 'No MIDI packets recorded.',
      emptyConnected:
        'Move controls or use the read buttons above to inspect TX/RX packets in hex.',
      emptyDisconnected:
        'Connect the pedal over USB or enable "Simulate TX" to inspect generated bytes.',
      rawSysEx: (bytes) => `Raw SysEx (${bytes}B)`,
      footerCount: (visible, max) => `${visible} of up to ${max} entries`,
      footerHint: 'Newest on top · scroll for history',
    },
    feedback: {
      syncedFromPedal: (slot) =>
        `Presets A, B & C synced from pedal (Slot ${slot})`,
      slotSavedToPedal: (slot) => `Slot ${slot} written to pedal`,
      slotSavedLocally: (slot) => `State saved locally in Slot ${slot}`,
      presetUpdated: (name) => `Preset "${name}" updated`,
    },
    localLibrary: {
      ariaLabel: 'Virtual preset library',
      title: 'Virtual Library',
      subtitle: (modelName) =>
        `Save unlimited tones for ${modelName}, apply any preset to the selected hardware slot in 1 click, and back up to JSON.`,
      backToEditor: 'Back to Editor',
      targetSlotLabel: 'Apply to hardware slot:',
      targetSlotHint: (slot) => `Applies to Slot ${slot}`,
      currentSnapshotLabel: 'Current Editor tone',
      backupHint:
        'Stored locally in browser localStorage. JSON presets store parameter values and IR slot index (0–8), not .wav IR audio files. Use Export JSON to keep a PC backup.',
      exportJson: 'Export JSON',
      exportJsonTitle: (totalCount) =>
        `Download JSON backup with all ${totalCount} virtual presets`,
      importJson: 'Import JSON',
      importJsonTitle:
        'Import virtual presets from a .json file (merges without deleting existing presets)',
      expandTitle: 'Expand virtual library',
      collapseTitle: 'Collapse virtual library',
      namePlaceholder: 'New preset name (e.g. Fingerstyle Folk)',
      saveCurrentBtn: '+ Save Current',
      emptyState: (modelName) =>
        `No virtual presets saved for ${modelName}. Tweak the controls and save above.`,
      applyTitle: (name, slot) => `Apply "${name}" to Slot ${slot}`,
      updateBtnTitle: 'Overwrite this virtual preset with current control values',
      renameBtnTitle: 'Rename preset',
      deleteBtnTitle: 'Delete preset',
      confirmDelete: 'Confirm?',
      confirmSave: 'OK',
      cancel: 'Cancel',
      appliedFeedback: (name, slot, connected) =>
        connected
          ? `"${name}" applied to Slot ${slot}`
          : `"${name}" loaded in Slot ${slot} (offline)`,
      savedFeedback: (name) => `Preset "${name}" saved to library`,
      updatedFeedback: (name) => `Preset "${name}" updated with current controls`,
      renamedFeedback: (name) => `Preset renamed to "${name}"`,
      deletedFeedback: (name) => `Preset "${name}" deleted from library`,
      exportedFeedback: (count) =>
        `JSON backup exported (${count} ${count === 1 ? 'preset' : 'presets'})`,
      importedFeedback: (added, updated) =>
        `Imported: ${added} added${updated > 0 ? `, ${updated} updated` : ''}`,
      importErrorInvalid: 'Invalid JSON file or no compatible presets found.',
    },
    logSummaries: {
      selectPreset: (slot) => `Select Preset ${slot}`,
      applyPreset: (name, paramId, value) =>
        `Apply "${name}" · ${paramId}=${value}`,
      saveSlot16B: (slot) => `Write 16B to Preset ${slot}`,
      resetSlot: (slot, paramId, value) =>
        `Reset Slot ${slot} · ${paramId}=${value}`,
      initialSync: 'Initial sync · Read Presets 0x23 (48B)',
    },
    profiles: {
      'cube-baby-ac': {
        name: 'Cube Baby AC (Acoustic)',
        subtitle:
          'Dynamics, 3-band EQ, Anti-FB, acoustic effects, and body IR',
        groups: {
          'dynamics-eq': {
            title: 'Dynamics / EQ',
            description:
              'Preset volume, compression, 3-band EQ, and feedback suppression',
          },
          effects: {
            title: 'Effects',
            description:
              'Choose 1 active effect per module (MOD and SPACE work together) and adjust time/decay',
          },
          'ir-cab': {
            title: 'Acoustic Body Sim (IR-CAB)',
            description:
              'Select the acoustic guitar Impulse Response slot (0 = off, 1 to 8)',
          },
        },
        exclusiveModules: {
          mod: { title: 'MOD · Modulation', badge: '1 at a time' },
          space: { title: 'SPACE · Ambience', badge: '1 at a time' },
        },
        params: {
          volume: { label: 'Volume', shortHint: 'Preset level (byte 0x05)' },
          compressor: { label: 'Compressor', shortHint: 'COMP knob (0–8)' },
          eq_low: { label: 'EQ Low', shortHint: 'BASS knob' },
          eq_mid: { label: 'EQ Mid', shortHint: 'MID knob' },
          eq_high: { label: 'EQ High', shortHint: 'TREB knob' },
          anti_fb: { label: 'Anti-FB', shortHint: 'ANTI FB knob (0–8)' },
          chorus: { label: 'Chorus', shortHint: 'MOD left (0–7)' },
          tremolo: { label: 'Tremolo', shortHint: 'MOD right (0–7)' },
          reverb: { label: 'Reverb', shortHint: 'SPACE left (0–14)' },
          delay: { label: 'Delay', shortHint: 'SPACE right (0–14)' },
          space_time: {
            label: 'Time / Decay',
            shortHint: 'TIME knob — Delay time / Reverb tail (0–127)',
          },
          ir_cab: {
            label: 'IR-CAB Slot',
            shortHint: 'IR CAB knob (0 = Bypass, 1 to 8)',
          },
        },
        optionDescriptions: {
          bypass: 'Bypass (off)',
          irPrefix: 'Body IR',
          preampPrefix: 'Preamp',
        },
      },
      'cube-baby-guitar': {
        name: 'Cube Baby (Guitar)',
        subtitle:
          '9 preamp models, modulation, full ambience, and cabinet IR',
        groups: {
          'preamp-drive': {
            title: 'Preamp / Drive',
            description:
              'Select the preamp model (1 to 9) and adjust gain and tone',
          },
          modulation: {
            title: 'Modulation',
            description: 'Depth / intensity for Chorus, Phaser, and Tremolo',
          },
          ambience: {
            title: 'Ambience',
            description:
              'Delay with independent time, feedback, mix controls and Reverb',
          },
          'ir-cab': {
            title: 'Cabinet Sim (IR-CAB)',
            description:
              'Select the cabinet Impulse Response slot (0 = off, 1 to 8)',
          },
        },
        params: {
          preamp_type: { label: 'Preamp / Type', shortHint: 'Models 1 to 9' },
          gain: { label: 'Gain' },
          tone: { label: 'Tone' },
          chorus: { label: 'Chorus' },
          phaser: { label: 'Phaser' },
          tremolo: { label: 'Tremolo' },
          delay_time: { label: 'Delay Time' },
          delay_feedback: { label: 'Delay Feedback' },
          delay_mix: { label: 'Delay Mix' },
          reverb: { label: 'Reverb' },
          ir_cab: {
            label: 'IR-CAB Slot',
            shortHint: '0 = Bypass, 1 to 8 = Cab IR',
          },
        },
        optionDescriptions: {
          bypass: 'Bypass (off)',
          irPrefix: 'Cab IR',
          preampPrefix: 'Preamp',
        },
      },
    },
  },
};
