import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppGuideView } from './components/AppGuideView';
import { AppSidebar, type AppView } from './components/AppSidebar';
import { DeviceSelector } from './components/DeviceSelector';
import { DocsHubView } from './components/DocsHubView';
import { LocalPresetLibrary } from './components/LocalPresetLibrary';
import { ManualDocsView } from './components/ManualDocsView';
import { MidiLogPanel, type MidiLogEntry } from './components/MidiLogPanel';
import { MidiMonitorGuideView } from './components/MidiMonitorGuideView';
import { ParameterControl } from './components/ParameterControl';
import { PresetBar } from './components/PresetBar';
import { SplitEffectControl } from './components/SplitEffectControl';
import { APP_EDITOR_GUIDE } from './data/appEditorGuide';
import { CUBE_BABY_AC_GUIDE, type GuideRecipe } from './data/cubeBabyAcGuide';
import { DOCS_HUB_CONTENT, type DocId } from './data/docsRegistry';
import { MIDI_MONITOR_GUIDE } from './data/midiMonitorGuide';
import {
  DEFAULT_LOCALE,
  TRANSLATIONS,
  type Locale,
} from './i18n/translations';
import {
  createLocalPreset,
  loadAllLocalPresets,
  MAX_IMPORT_FILE_BYTES,
  mergeImportedPresets,
  parseImportedPresetsJson,
  saveAllLocalPresets,
  serializePresetsToJson,
} from './midi/presetStorage';
import {
  createHardwarePresets,
  type DeviceProfileId,
  type HardwareSlot,
  type LocalPreset,
  type PresetValues,
} from './midi/presetTypes';
import {
  DEVICE_PROFILES,
  formatParameterValue,
  getDefaultParameterValues,
  getParameterDefinition,
} from './midi/profiles';
import {
  buildApplyPresetMessages,
  buildIdentifyMessage,
  buildParameterMessage,
  buildReadDevRegionMessage,
  buildReadLiveRamMessage,
  buildReadPresetBankMessage,
  buildReadPresetExtraMessage,
  buildSavePresetMessage,
  buildSelectPresetMessage,
  bytesToHex,
  createMidiDebouncer,
  DEFAULT_MIDI_DEBOUNCE_MS,
  DEFAULT_PROTOCOL_MODE,
  parseIncomingMidiMessage,
  type ProtocolTransportMode,
} from './midi/protocol';
import { useWebMidi, type MidiRxEvent } from './midi/useWebMidi';

const MAX_MIDI_LOG_ENTRIES = 500;

function formatTimestamp(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

function areValuesEqual(a: PresetValues, b: PresetValues): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  return keysA.every((key) => a[key] === b[key]);
}

function createInitialStateByProfile(): {
  values: Record<DeviceProfileId, PresetValues>;
  presets: Record<DeviceProfileId, LocalPreset[]>;
  activePresetIds: Record<DeviceProfileId, string>;
} {
  const acDefaults = getDefaultParameterValues('cube-baby-ac');
  const gtrDefaults = getDefaultParameterValues('cube-baby-guitar');
  const acPresets = createHardwarePresets('cube-baby-ac', acDefaults);
  const gtrPresets = createHardwarePresets('cube-baby-guitar', gtrDefaults);

  return {
    values: {
      'cube-baby-ac': { ...acDefaults },
      'cube-baby-guitar': { ...gtrDefaults },
    },
    presets: {
      'cube-baby-ac': acPresets,
      'cube-baby-guitar': gtrPresets,
    },
    activePresetIds: {
      'cube-baby-ac': acPresets[0]?.id ?? 'cube-baby-ac:slot-a',
      'cube-baby-guitar': gtrPresets[0]?.id ?? 'cube-baby-guitar:slot-a',
    },
  };
}

export function App() {
  const initial = useMemo(() => createInitialStateByProfile(), []);

  // Always initialize in Brazilian Portuguese by default
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [activeView, setActiveView] = useState<AppView>('editor');
  const [activeDocId, setActiveDocId] = useState<DocId | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [activeProfileId, setActiveProfileId] =
    useState<DeviceProfileId>('cube-baby-ac');
  const [valuesByProfile, setValuesByProfile] = useState(initial.values);
  const [presetsByProfile, setPresetsByProfile] = useState(initial.presets);
  const [activePresetIdByProfile, setActivePresetIdByProfile] = useState(
    initial.activePresetIds,
  );

  const [protocolMode, setProtocolMode] = useState<ProtocolTransportMode>(
    DEFAULT_PROTOCOL_MODE,
  );
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isLogExpanded, setIsLogExpanded] = useState(false);
  const [filterLogByProfile, setFilterLogByProfile] = useState(true);
  const [simulateOfflineTx, setSimulateOfflineTx] = useState(false);
  const [midiLogs, setMidiLogs] = useState<MidiLogEntry[]>([]);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [localPresets, setLocalPresets] = useState<LocalPreset[]>(() =>
    loadAllLocalPresets(),
  );
  const [activeLocalPresetIdByProfile, setActiveLocalPresetIdByProfile] =
    useState<Record<DeviceProfileId, string | null>>({
      'cube-baby-ac': null,
      'cube-baby-guitar': null,
    });
  const [libraryTargetSlotByProfile, setLibraryTargetSlotByProfile] = useState<
    Record<DeviceProfileId, HardwareSlot>
  >({
    'cube-baby-ac': 'A',
    'cube-baby-guitar': 'A',
  });
  const [libraryNotice, setLibraryNotice] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);

  const t = TRANSLATIONS[locale];

  const logIdRef = useRef(1);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const libraryNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeProfileIdRef = useRef<DeviceProfileId>(activeProfileId);
  const activePresetIdByProfileRef = useRef(activePresetIdByProfile);
  const localeRef = useRef<Locale>(locale);
  const debouncerRef = useRef(createMidiDebouncer(DEFAULT_MIDI_DEBOUNCE_MS));

  useEffect(() => {
    saveAllLocalPresets(localPresets);
  }, [localPresets]);

  useEffect(() => {
    activeProfileIdRef.current = activeProfileId;
  }, [activeProfileId]);

  useEffect(() => {
    activePresetIdByProfileRef.current = activePresetIdByProfile;
  }, [activePresetIdByProfile]);

  useEffect(() => {
    localeRef.current = locale;
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const debouncer = debouncerRef.current;
    return () => {
      debouncer.cancelAll();
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      if (libraryNoticeTimerRef.current) {
        clearTimeout(libraryNoticeTimerRef.current);
      }
    };
  }, []);

  const appendLog = useCallback(
    (entry: Omit<MidiLogEntry, 'id' | 'timestamp'>) => {
      const nextEntry: MidiLogEntry = {
        ...entry,
        id: logIdRef.current++,
        timestamp: formatTimestamp(new Date()),
      };
      setMidiLogs((prev) => [nextEntry, ...prev].slice(0, MAX_MIDI_LOG_ENTRIES));
    },
    [],
  );

  const showSaveFeedback = useCallback((message: string) => {
    setSaveFeedback(message);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setSaveFeedback(null);
    }, 2400);
  }, []);

  const showLibraryNotice = useCallback(
    (kind: 'ok' | 'error', text: string) => {
      setLibraryNotice({ kind, text });
      if (libraryNoticeTimerRef.current) {
        clearTimeout(libraryNoticeTimerRef.current);
      }
      libraryNoticeTimerRef.current = setTimeout(() => {
        setLibraryNotice(null);
      }, 3200);
    },
    [],
  );

  const handleRxMessage = useCallback(
    (event: MidiRxEvent) => {
      const parsed = parseIncomingMidiMessage(event.data);
      appendLog({
        direction: 'RX',
        profileId: parsed.detectedProfileId ?? activeProfileIdRef.current,
        hex: bytesToHex(event.data),
        summary: `${parsed.summary} (${event.portName})`,
        decodedDetail: parsed.decodedDetail,
      });

      if (parsed.syncedAcBank && activeProfileIdRef.current === 'cube-baby-ac') {
        const bank = parsed.syncedAcBank;
        setPresetsByProfile((prev) => ({
          ...prev,
          'cube-baby-ac': prev['cube-baby-ac'].map((preset) => {
            if (!preset.hardwareSlot) {
              return preset;
            }
            return {
              ...preset,
              values: { ...bank[preset.hardwareSlot] },
            };
          }),
        }));

        const currentActiveId = activePresetIdByProfileRef.current['cube-baby-ac'];
        const activeSlot: HardwareSlot = currentActiveId.endsWith('-b')
          ? 'B'
          : currentActiveId.endsWith('-c')
            ? 'C'
            : 'A';

        setValuesByProfile((prev) => ({
          ...prev,
          'cube-baby-ac': { ...bank[activeSlot] },
        }));

        showSaveFeedback(
          TRANSLATIONS[localeRef.current].feedback.syncedFromPedal(activeSlot),
        );
      }
    },
    [appendLog, showSaveFeedback],
  );

  const midi = useWebMidi({ onMessage: handleRxMessage });
  const isConnected = midi.status === 'connected';

  const dispatchMidiBytes = useCallback(
    (profileId: DeviceProfileId, bytes: Uint8Array, summary: string) => {
      if (midi.status === 'connected') {
        const sent = midi.sendMessage(bytes);
        if (sent) {
          appendLog({
            direction: 'TX',
            profileId,
            hex: bytesToHex(bytes),
            summary,
          });
        }
        return sent;
      }

      if (simulateOfflineTx) {
        appendLog({
          direction: 'TX',
          profileId,
          hex: bytesToHex(bytes),
          summary,
          simulated: true,
        });
      }

      return false;
    },
    [midi, simulateOfflineTx, appendLog],
  );

  const activeProfile = DEVICE_PROFILES[activeProfileId];
  const activeProfileCopy = t.profiles[activeProfileId];
  const currentValues = valuesByProfile[activeProfileId];
  const currentPresets = presetsByProfile[activeProfileId];
  const activePresetId = activePresetIdByProfile[activeProfileId];

  const activePreset = useMemo(
    () => currentPresets.find((preset) => preset.id === activePresetId),
    [currentPresets, activePresetId],
  );

  const activeHardwareSlot: HardwareSlot = activePreset?.hardwareSlot ?? 'C';
  const libraryTargetSlot: HardwareSlot =
    libraryTargetSlotByProfile[activeProfileId] ?? activeHardwareSlot;

  const currentLocalPresets = useMemo(
    () =>
      localPresets.filter(
        (preset) => preset.deviceProfileId === activeProfileId,
      ),
    [localPresets, activeProfileId],
  );

  const activeLocalPresetId = activeLocalPresetIdByProfile[activeProfileId];

  const isDirty = useMemo(() => {
    if (!activePreset) {
      return false;
    }
    return !areValuesEqual(currentValues, activePreset.values);
  }, [currentValues, activePreset]);

  const handleChangeProfile = useCallback((nextProfileId: DeviceProfileId) => {
    debouncerRef.current.flushAll();
    setActiveProfileId(nextProfileId);
    setSaveFeedback(null);
  }, []);

  const handleParameterChange = useCallback(
    (
      paramId: string,
      nextValue: number,
      options?: { immediate?: boolean },
    ) => {
      const profileId = activeProfileId;
      const definition = getParameterDefinition(profileId, paramId);
      const currentSlot: HardwareSlot = activePreset?.hardwareSlot ?? 'C';

      const nextProfileValues: PresetValues = {
        ...valuesByProfile[profileId],
        [paramId]: nextValue,
      };

      // On Cube Baby AC, Chorus/Tremolo share MOD (0x04) and Reverb/Delay share SPACE (0x07)
      if (profileId === 'cube-baby-ac') {
        if (paramId === 'chorus' && nextValue > 0) {
          nextProfileValues.tremolo = 0;
        } else if (paramId === 'tremolo' && nextValue > 0) {
          nextProfileValues.chorus = 0;
        } else if (paramId === 'reverb' && nextValue > 0) {
          nextProfileValues.delay = 0;
        } else if (paramId === 'delay' && nextValue > 0) {
          nextProfileValues.reverb = 0;
        }
      }

      setValuesByProfile((prev) => ({
        ...prev,
        [profileId]: nextProfileValues,
      }));

      const label =
        TRANSLATIONS[localeRef.current].profiles[profileId].params[paramId]?.label ??
        definition?.label ??
        paramId;
      const displayValue = definition
        ? formatParameterValue(definition, nextValue)
        : String(nextValue);

      const sendNow = () => {
        const bytes = buildParameterMessage(
          profileId,
          paramId,
          nextValue,
          protocolMode,
          { slot: currentSlot, currentValues: nextProfileValues },
        );
        dispatchMidiBytes(
          profileId,
          bytes,
          `Slot ${currentSlot} · ${label} = ${displayValue}`,
        );
      };

      // Share debounce keys for parameters that write to the same hardware byte
      const hardwareDebounceGroup =
        profileId === 'cube-baby-ac' &&
        (paramId === 'chorus' || paramId === 'tremolo')
          ? 'mod'
          : profileId === 'cube-baby-ac' &&
              (paramId === 'reverb' || paramId === 'delay')
            ? 'space'
            : paramId;
      const debounceKey = `${profileId}:${hardwareDebounceGroup}`;

      if (definition?.kind === 'select' || options?.immediate) {
        debouncerRef.current.cancel(debounceKey);
        sendNow();
      } else {
        debouncerRef.current.schedule(debounceKey, sendNow);
      }
    },
    [activeProfileId, activePreset, valuesByProfile, protocolMode, dispatchMidiBytes],
  );

  const handleSelectPreset = useCallback(
    (preset: LocalPreset) => {
      const profileId = activeProfileId;
      const copy = TRANSLATIONS[localeRef.current];
      debouncerRef.current.cancelAll();

      setActivePresetIdByProfile((prev) => ({
        ...prev,
        [profileId]: preset.id,
      }));
      if (preset.hardwareSlot) {
        const nextSlot = preset.hardwareSlot;
        setLibraryTargetSlotByProfile((prev) => ({
          ...prev,
          [profileId]: nextSlot,
        }));
      }
      setActiveLocalPresetIdByProfile((prev) => ({
        ...prev,
        [profileId]: null,
      }));
      setValuesByProfile((prev) => ({
        ...prev,
        [profileId]: { ...preset.values },
      }));
      setSaveFeedback(null);

      if (preset.hardwareSlot) {
        const bytes = buildSelectPresetMessage(
          profileId,
          preset.hardwareSlot,
          protocolMode,
        );
        dispatchMidiBytes(
          profileId,
          bytes,
          copy.logSummaries.selectPreset(preset.hardwareSlot),
        );
      } else {
        const batch = buildApplyPresetMessages(
          profileId,
          preset.values,
          protocolMode,
        );
        for (const item of batch) {
          dispatchMidiBytes(
            profileId,
            item.bytes,
            copy.logSummaries.applyPreset(preset.name, item.paramId, item.value),
          );
        }
      }
    },
    [activeProfileId, protocolMode, dispatchMidiBytes],
  );

  const handleSavePreset = useCallback(() => {
    const profileId = activeProfileId;
    const copy = TRANSLATIONS[localeRef.current];
    debouncerRef.current.flushAll();

    const snapshot: PresetValues = { ...valuesByProfile[profileId] };
    const targetPreset = presetsByProfile[profileId].find(
      (preset) => preset.id === activePresetIdByProfile[profileId],
    );

    if (!targetPreset) {
      return;
    }

    setPresetsByProfile((prev) => ({
      ...prev,
      [profileId]: prev[profileId].map((preset) =>
        preset.id === targetPreset.id
          ? {
              ...preset,
              values: snapshot,
              updatedAt: new Date().toISOString(),
            }
          : preset,
      ),
    }));

    if (targetPreset.hardwareSlot) {
      const bytes = buildSavePresetMessage(
        profileId,
        targetPreset.hardwareSlot,
        snapshot,
      );
      dispatchMidiBytes(
        profileId,
        bytes,
        copy.logSummaries.saveSlot16B(targetPreset.hardwareSlot),
      );
      showSaveFeedback(
        isConnected
          ? copy.feedback.slotSavedToPedal(targetPreset.hardwareSlot)
          : copy.feedback.slotSavedLocally(targetPreset.hardwareSlot),
      );
    } else {
      showSaveFeedback(copy.feedback.presetUpdated(targetPreset.name));
    }
  }, [
    activeProfileId,
    valuesByProfile,
    presetsByProfile,
    activePresetIdByProfile,
    dispatchMidiBytes,
    showSaveFeedback,
    isConnected,
  ]);

  const handleResetDefaults = useCallback(() => {
    const profileId = activeProfileId;
    const copy = TRANSLATIONS[localeRef.current];
    debouncerRef.current.cancelAll();
    const defaults = getDefaultParameterValues(profileId);
    setValuesByProfile((prev) => ({
      ...prev,
      [profileId]: { ...defaults },
    }));

    if (isConnected || simulateOfflineTx) {
      const currentSlot: HardwareSlot = activePreset?.hardwareSlot ?? 'C';
      const messages = buildApplyPresetMessages(
        profileId,
        defaults,
        protocolMode,
        currentSlot,
      );
      for (const item of messages) {
        dispatchMidiBytes(
          profileId,
          item.bytes,
          copy.logSummaries.resetSlot(currentSlot, item.paramId, item.value),
        );
      }
    }
  }, [
    activeProfileId,
    activePreset,
    isConnected,
    simulateOfflineTx,
    protocolMode,
    dispatchMidiBytes,
  ]);

  const handleSaveNewLocalPreset = useCallback(
    (name: string) => {
      const profileId = activeProfileId;
      const copy = TRANSLATIONS[localeRef.current].localLibrary;
      debouncerRef.current.flushAll();

      const created = createLocalPreset(
        profileId,
        name,
        valuesByProfile[profileId],
      );
      setLocalPresets((prev) => [...prev, created]);
      setActiveLocalPresetIdByProfile((prev) => ({
        ...prev,
        [profileId]: created.id,
      }));
      showLibraryNotice('ok', copy.savedFeedback(created.name));
    },
    [activeProfileId, valuesByProfile, showLibraryNotice],
  );

  const handleSelectLibraryTargetSlot = useCallback(
    (slotPreset: LocalPreset) => {
      if (!slotPreset.hardwareSlot) {
        return;
      }
      const nextSlot = slotPreset.hardwareSlot;
      setLibraryTargetSlotByProfile((prev) => ({
        ...prev,
        [activeProfileId]: nextSlot,
      }));
    },
    [activeProfileId],
  );

  const handleApplyLocalPreset = useCallback(
    (preset: LocalPreset) => {
      const profileId = activeProfileId;
      const copy = TRANSLATIONS[localeRef.current];
      const targetSlot = libraryTargetSlot;
      debouncerRef.current.cancelAll();

      const snapshot: PresetValues = { ...preset.values };
      const targetSlotPreset = presetsByProfile[profileId].find(
        (slotPreset) => slotPreset.hardwareSlot === targetSlot,
      );

      setValuesByProfile((prev) => ({
        ...prev,
        [profileId]: snapshot,
      }));
      if (targetSlotPreset) {
        setActivePresetIdByProfile((prev) => ({
          ...prev,
          [profileId]: targetSlotPreset.id,
        }));
      }
      setActiveLocalPresetIdByProfile((prev) => ({
        ...prev,
        [profileId]: preset.id,
      }));

      let anySent = false;
      const batch = buildApplyPresetMessages(
        profileId,
        snapshot,
        protocolMode,
        targetSlot,
      );
      for (const item of batch) {
        const sent = dispatchMidiBytes(
          profileId,
          item.bytes,
          copy.logSummaries.applyPreset(preset.name, item.paramId, item.value),
        );
        if (sent) {
          anySent = true;
        }
      }

      if (anySent) {
        setPresetsByProfile((prev) => ({
          ...prev,
          [profileId]: prev[profileId].map((slotPreset) =>
            slotPreset.hardwareSlot === targetSlot
              ? {
                  ...slotPreset,
                  values: snapshot,
                  updatedAt: new Date().toISOString(),
                }
              : slotPreset,
          ),
        }));
      }

      showLibraryNotice(
        'ok',
        copy.localLibrary.appliedFeedback(preset.name, targetSlot, isConnected),
      );
    },
    [
      activeProfileId,
      libraryTargetSlot,
      presetsByProfile,
      protocolMode,
      dispatchMidiBytes,
      isConnected,
      showLibraryNotice,
    ],
  );

  const handleUpdateLocalPreset = useCallback(
    (preset: LocalPreset) => {
      const profileId = activeProfileId;
      const copy = TRANSLATIONS[localeRef.current].localLibrary;
      debouncerRef.current.flushAll();

      const snapshot: PresetValues = { ...valuesByProfile[profileId] };
      setLocalPresets((prev) =>
        prev.map((item) =>
          item.id === preset.id
            ? {
                ...item,
                values: snapshot,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      );
      setActiveLocalPresetIdByProfile((prev) => ({
        ...prev,
        [profileId]: preset.id,
      }));
      showLibraryNotice('ok', copy.updatedFeedback(preset.name));
    },
    [activeProfileId, valuesByProfile, showLibraryNotice],
  );

  const handleRenameLocalPreset = useCallback(
    (presetId: string, nextName: string) => {
      const copy = TRANSLATIONS[localeRef.current].localLibrary;
      const trimmed = nextName.trim().slice(0, 60);
      if (!trimmed) {
        return;
      }

      setLocalPresets((prev) =>
        prev.map((item) =>
          item.id === presetId
            ? { ...item, name: trimmed, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
      showLibraryNotice('ok', copy.renamedFeedback(trimmed));
    },
    [showLibraryNotice],
  );

  const handleDeleteLocalPreset = useCallback(
    (preset: LocalPreset) => {
      const profileId = activeProfileId;
      const copy = TRANSLATIONS[localeRef.current].localLibrary;
      setLocalPresets((prev) => prev.filter((item) => item.id !== preset.id));
      setActiveLocalPresetIdByProfile((prev) =>
        prev[profileId] === preset.id ? { ...prev, [profileId]: null } : prev,
      );
      showLibraryNotice('ok', copy.deletedFeedback(preset.name));
    },
    [activeProfileId, showLibraryNotice],
  );

  const handleExportLocalPresets = useCallback(() => {
    const copy = TRANSLATIONS[localeRef.current].localLibrary;
    if (localPresets.length === 0) {
      return;
    }

    const json = serializePresetsToJson(localPresets);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateTag = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cube-baby-presets-${dateTag}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showLibraryNotice('ok', copy.exportedFeedback(localPresets.length));
  }, [localPresets, showLibraryNotice]);

  const handleImportLocalPresetsFile = useCallback(
    (file: File) => {
      const copy = TRANSLATIONS[localeRef.current].localLibrary;
      if (file.size > MAX_IMPORT_FILE_BYTES) {
        showLibraryNotice('error', copy.importErrorTooLarge);
        return;
      }

      void file
        .text()
        .then((text) => {
          const parsed = parseImportedPresetsJson(text);
          const result = mergeImportedPresets(localPresets, parsed.presets);
          setLocalPresets(result.merged);
          showLibraryNotice(
            'ok',
            copy.importedFeedback(result.addedCount, result.updatedCount),
          );
        })
        .catch((err: unknown) => {
          const code = err instanceof Error ? err.message : '';
          if (code === 'FILE_TOO_LARGE' || code === 'TOO_MANY_PRESETS') {
            showLibraryNotice('error', copy.importErrorTooLarge);
          } else {
            showLibraryNotice('error', copy.importErrorInvalid);
          }
        });
    },
    [localPresets, showLibraryNotice],
  );

  const handleLoadGuideRecipe = useCallback(
    (recipe: GuideRecipe) => {
      const copy = TRANSLATIONS[localeRef.current];
      const targetSlot = activeHardwareSlot;
      debouncerRef.current.cancelAll();

      setActiveProfileId('cube-baby-ac');
      setActiveView('editor');

      const snapshot: PresetValues = { ...recipe.values };
      setValuesByProfile((prev) => ({
        ...prev,
        'cube-baby-ac': snapshot,
      }));
      setActiveLocalPresetIdByProfile((prev) => ({
        ...prev,
        'cube-baby-ac': null,
      }));

      let anySent = false;
      const batch = buildApplyPresetMessages(
        'cube-baby-ac',
        snapshot,
        protocolMode,
        targetSlot,
      );
      for (const item of batch) {
        const sent = dispatchMidiBytes(
          'cube-baby-ac',
          item.bytes,
          copy.logSummaries.applyPreset(recipe.title, item.paramId, item.value),
        );
        if (sent) {
          anySent = true;
        }
      }

      if (anySent) {
        setPresetsByProfile((prev) => ({
          ...prev,
          'cube-baby-ac': prev['cube-baby-ac'].map((slotPreset) =>
            slotPreset.hardwareSlot === targetSlot
              ? {
                  ...slotPreset,
                  values: snapshot,
                  updatedAt: new Date().toISOString(),
                }
              : slotPreset,
          ),
        }));
      }

      showSaveFeedback(
        copy.localLibrary.appliedFeedback(recipe.title, targetSlot, isConnected),
      );
    },
    [
      activeHardwareSlot,
      protocolMode,
      dispatchMidiBytes,
      isConnected,
      showSaveFeedback,
    ],
  );

  const handleJumpToDocSection = useCallback((sectionId: string) => {
    setActiveView('docs');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleSendIdentify = useCallback(() => {
    const bytes = buildIdentifyMessage(activeProfileId);
    dispatchMidiBytes(
      activeProfileId,
      bytes,
      `M-Vave Identify 0x11 (${activeProfile.shortName})`,
    );
  }, [activeProfileId, activeProfile.shortName, dispatchMidiBytes]);

  const handleReadPresets = useCallback(() => {
    const bytes = buildReadPresetBankMessage();
    dispatchMidiBytes(
      activeProfileId,
      bytes,
      'M-Vave Read Presets 0x23 (0x05 @ 0x00000000, 48B)',
    );
  }, [activeProfileId, dispatchMidiBytes]);

  const handleReadLiveRam = useCallback(() => {
    const bytes = buildReadLiveRamMessage();
    dispatchMidiBytes(
      activeProfileId,
      bytes,
      'M-Vave Read RAM Live 0x23 (0x05 @ 0x80000000, 48B)',
    );
  }, [activeProfileId, dispatchMidiBytes]);

  const handleProbeExtraRegions = useCallback(() => {
    const devBytes = buildReadDevRegionMessage();
    dispatchMidiBytes(
      activeProfileId,
      devBytes,
      'M-Vave Read DEV 0x23 (0x04 @ 0x00000000, 48B)',
    );
    window.setTimeout(() => {
      const extraBytes = buildReadPresetExtraMessage();
      dispatchMidiBytes(
        activeProfileId,
        extraBytes,
        'M-Vave Read USR+48 0x23 (0x05 @ 0x00000030, 48B)',
      );
    }, 140);
  }, [activeProfileId, dispatchMidiBytes]);

  const handleToggleConnection = useCallback(() => {
    if (isConnected) {
      debouncerRef.current.cancelAll();
      midi.disconnect();
    } else {
      void midi.connect().then((connected) => {
        if (connected && activeProfileIdRef.current === 'cube-baby-ac') {
          window.setTimeout(() => {
            const bytes = buildReadPresetBankMessage();
            const sent = midi.sendMessage(bytes);
            if (sent) {
              appendLog({
                direction: 'TX',
                profileId: 'cube-baby-ac',
                hex: bytesToHex(bytes),
                summary: TRANSLATIONS[localeRef.current].logSummaries.initialSync,
              });
            }
          }, 180);
        }
      });
    }
  }, [isConnected, midi, appendLog]);

  const docsHub = DOCS_HUB_CONTENT[locale];
  const activeDocSections =
    activeDocId === 'app-guide'
      ? APP_EDITOR_GUIDE[locale].sections
      : activeDocId === 'cube-baby-ac'
        ? CUBE_BABY_AC_GUIDE[locale].sections
        : activeDocId === 'midi-monitor'
          ? MIDI_MONITOR_GUIDE[locale].sections
          : [];

  const handleSelectDoc = useCallback((docId: DocId | null) => {
    setActiveView('docs');
    setActiveDocId(docId);
    window.requestAnimationFrame(() => {
      const docsContainer = document.querySelector('.docs-main');
      if (docsContainer) {
        docsContainer.scrollTo({ top: 0, behavior: 'auto' });
      }
    });
  }, []);

  const statusLabel = t.status[midi.status];
  const portOptions = midi.outputs.length > 0 ? midi.outputs : midi.inputs;
  const selectedPortValue =
    midi.outputs.length > 0 ? midi.selectedOutputId : midi.selectedInputId;

  return (
    <div
      className="app-shell"
      data-profile={activeProfile.id}
      data-accent={activeProfile.accent}
    >
      <header className="top-header">
        <div className="top-header__left">
          <div className="brand">
            <span className="brand__dot" aria-hidden="true" />
            <h1 className="brand__title">Cube Baby Editor</h1>
          </div>

          <DeviceSelector
            activeProfileId={activeProfileId}
            translations={t}
            onChange={handleChangeProfile}
          />
        </div>

        <div className="top-header__right">
          <div
            className="lang-switcher"
            role="group"
            aria-label={t.languageAriaLabel}
          >
            <button
              type="button"
              className={`lang-switcher__btn ${locale === 'pt-BR' ? 'is-active' : ''}`}
              aria-pressed={locale === 'pt-BR'}
              onClick={() => setLocale('pt-BR')}
              title="Português (Brasil)"
            >
              PT
            </button>
            <button
              type="button"
              className={`lang-switcher__btn ${locale === 'en' ? 'is-active' : ''}`}
              aria-pressed={locale === 'en'}
              onClick={() => setLocale('en')}
              title="English"
            >
              EN
            </button>
          </div>

          <div className="midi-port-picker">
            <label htmlFor="midi-port-select" className="sr-only">
              {t.midiPortLabel}
            </label>
            <select
              id="midi-port-select"
              className="port-select"
              value={selectedPortValue}
              disabled={!midi.isSupported || isConnected || portOptions.length === 0}
              onChange={(event) => {
                if (midi.outputs.length > 0) {
                  midi.selectOutputPort(event.target.value);
                } else {
                  midi.selectInputPort(event.target.value);
                }
              }}
            >
              {portOptions.length === 0 ? (
                <option value="">{t.noMidiPort}</option>
              ) : (
                portOptions.map((port) => (
                  <option key={port.id} value={port.id}>
                    {port.name}
                    {port.manufacturer ? ` — ${port.manufacturer}` : ''}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              className="btn btn--ghost btn--compact"
              onClick={() => void midi.refreshPorts()}
              disabled={!midi.isSupported}
              title={t.refreshPortsTitle}
            >
              ↻
            </button>
          </div>

          <button
            type="button"
            className={`btn ${isConnected ? 'btn--danger-outline' : 'btn--primary'}`}
            onClick={handleToggleConnection}
            disabled={!midi.isSupported || midi.status === 'connecting'}
          >
            {isConnected ? t.disconnect : t.connect}
          </button>

          <div
            className={`status-indicator status-indicator--${midi.status}`}
            title={
              midi.connectedOutput
                ? `${t.statusTooltip.output}: ${midi.connectedOutput.name}${
                    midi.connectedInput
                      ? ` | ${t.statusTooltip.input}: ${midi.connectedInput.name}`
                      : ''
                  }${midi.sysexEnabled ? ` | ${t.statusTooltip.sysexActive}` : ''}`
                : statusLabel
            }
          >
            <span className="status-indicator__dot" aria-hidden="true" />
            <span>{statusLabel}</span>
            {midi.sysexEnabled && isConnected && (
              <span className="status-indicator__tag">SysEx</span>
            )}
          </div>

          <button
            type="button"
            className={`btn btn--ghost btn--compact ${isLogOpen ? 'is-toggled' : ''}`}
            onClick={() => setIsLogOpen((prev) => !prev)}
            aria-expanded={isLogOpen}
          >
            {t.midiLogBtn}
            <span className="count-chip">{midiLogs.length}</span>
          </button>
        </div>
      </header>

      {midi.error && (
        <div className="alert-banner" role="alert">
          <span>
            {midi.error.code === 'unknown' && midi.error.detail
              ? midi.error.detail
              : t.midiErrors[midi.error.code]}
          </span>
        </div>
      )}

      <div
        className={`workspace-layout ${isSidebarExpanded ? 'has-sidebar-expanded' : ''} ${
          activeView !== 'docs' && isLogOpen ? 'has-log-open' : ''
        } ${activeView !== 'docs' && isLogOpen && isLogExpanded ? 'is-log-expanded' : ''}`}
      >
        <AppSidebar
          activeView={activeView}
          activeDocId={activeDocId}
          isExpanded={isSidebarExpanded}
          localPresetsCount={currentLocalPresets.length}
          docCatalog={docsHub.cards}
          docSections={activeDocSections}
          docsListLabel={docsHub.sidebarDocsListLabel}
          allDocsLabel={docsHub.allDocsBtn}
          copy={t.sidebar}
          onSelectView={setActiveView}
          onSelectDoc={handleSelectDoc}
          onToggleExpanded={() => setIsSidebarExpanded((prev) => !prev)}
          onJumpToSection={handleJumpToDocSection}
        />

        {activeView === 'docs' ? (
          activeDocId === 'app-guide' ? (
            <AppGuideView
              locale={locale}
              onBackToHub={() => handleSelectDoc(null)}
              onBackToEditor={() => setActiveView('editor')}
            />
          ) : activeDocId === 'cube-baby-ac' ? (
            <ManualDocsView
              locale={locale}
              targetHardwareSlot={activeHardwareSlot}
              onLoadRecipe={handleLoadGuideRecipe}
              onBackToHub={() => handleSelectDoc(null)}
              onBackToEditor={() => setActiveView('editor')}
            />
          ) : activeDocId === 'midi-monitor' ? (
            <MidiMonitorGuideView
              locale={locale}
              onBackToHub={() => handleSelectDoc(null)}
              onBackToEditor={() => setActiveView('editor')}
            />
          ) : (
            <DocsHubView
              locale={locale}
              onSelectDoc={(docId) => handleSelectDoc(docId)}
              onBackToEditor={() => setActiveView('editor')}
            />
          )
        ) : (
          <>
            {activeView === 'library' ? (
              <LocalPresetLibrary
                profileId={activeProfileId}
                profileBadge={activeProfile.badge}
                currentValues={currentValues}
                presets={currentLocalPresets}
                totalPresetsCount={localPresets.length}
                activeLocalPresetId={activeLocalPresetId}
                targetHardwareSlot={libraryTargetSlot}
                hardwarePresets={currentPresets}
                modelDisplayName={activeProfileCopy.name}
                copy={t.localLibrary}
                libraryNotice={libraryNotice}
                onSelectTargetSlot={handleSelectLibraryTargetSlot}
                onSaveNew={handleSaveNewLocalPreset}
                onApplyPreset={handleApplyLocalPreset}
                onUpdatePreset={handleUpdateLocalPreset}
                onRenamePreset={handleRenameLocalPreset}
                onDeletePreset={handleDeleteLocalPreset}
                onExportJson={handleExportLocalPresets}
                onImportJsonFile={handleImportLocalPresetsFile}
                onBackToEditor={() => setActiveView('editor')}
              />
            ) : (
            <main className="editor-main">
              <div className="profile-banner">
                <div>
                  <div className="profile-banner__heading">
                    <span className="profile-banner__badge">{activeProfile.badge}</span>
                    <h2 className="profile-banner__title">
                      M-Vave {activeProfileCopy.name}
                    </h2>
                  </div>
                  {activeProfileCopy.subtitle && (
                    <p className="profile-banner__subtitle">
                      {activeProfileCopy.subtitle}
                    </p>
                  )}
                </div>
                <div className="profile-banner__meta">
                  <span>
                    {t.txModeLabel}: {protocolMode === 'sysex' ? 'SysEx' : 'CC / PC'}
                  </span>
                  <span>
                    {t.debounceLabel}: {DEFAULT_MIDI_DEBOUNCE_MS}ms
                  </span>
                </div>
              </div>

              <PresetBar
                presets={currentPresets}
                activePresetId={activePresetId}
                isDirty={isDirty}
                saveFeedback={saveFeedback}
                copy={t.presetBar}
                onSelectPreset={handleSelectPreset}
                onSavePreset={handleSavePreset}
                onResetDefaults={handleResetDefaults}
              />

              <div className="groups-grid">
                {activeProfile.groups.map((group) => {
                  const groupCopy = activeProfileCopy.groups[group.id];
                  const exclusiveModules = group.exclusiveModules ?? [];
                  const exclusiveByLeftParam = new Map(
                    exclusiveModules.map((mod) => [mod.leftParamId, mod]),
                  );
                  const hiddenRightParams = new Set(
                    exclusiveModules.map((mod) => mod.rightParamId),
                  );
                  const controlsById = new Map(
                    group.controls.map((ctrl) => [ctrl.id, ctrl]),
                  );

                  return (
                    <section
                      key={`${activeProfile.id}-${group.id}`}
                      className="control-card"
                    >
                      <header className="control-card__header">
                        <h3 className="control-card__title">
                          {groupCopy?.title ?? group.title}
                        </h3>
                        {(groupCopy?.description ?? group.description) && (
                          <p className="control-card__desc">
                            {groupCopy?.description ?? group.description}
                          </p>
                        )}
                      </header>

                      <div className="control-card__body">
                        {group.controls.map((control) => {
                          if (hiddenRightParams.has(control.id)) {
                            return null;
                          }

                          const splitModule = exclusiveByLeftParam.get(control.id);
                          if (splitModule) {
                            const rightParam = controlsById.get(
                              splitModule.rightParamId,
                            );
                            if (rightParam) {
                              return (
                                <SplitEffectControl
                                  key={`${activeProfile.id}-split-${splitModule.id}`}
                                  module={splitModule}
                                  leftParam={control}
                                  rightParam={rightParam}
                                  leftValue={
                                    currentValues[control.id] ?? control.defaultValue
                                  }
                                  rightValue={
                                    currentValues[rightParam.id] ??
                                    rightParam.defaultValue
                                  }
                                  profileCopy={activeProfileCopy}
                                  parameterCopy={t.parameterControl}
                                  splitCopy={t.splitEffect}
                                  onChange={handleParameterChange}
                                />
                              );
                            }
                          }

                          const isAcSpaceTime =
                            activeProfile.id === 'cube-baby-ac' &&
                            control.id === 'space_time';
                          const acReverbVal = currentValues.reverb ?? 0;
                          const acDelayVal = currentValues.delay ?? 0;
                          const hintOverride = isAcSpaceTime
                            ? acReverbVal > 0
                              ? t.splitEffect.timeHintReverb
                              : acDelayVal > 0
                                ? t.splitEffect.timeHintDelay
                                : t.splitEffect.timeHintInactive
                            : undefined;
                          const dimmed =
                            isAcSpaceTime &&
                            acReverbVal === 0 &&
                            acDelayVal === 0;

                          return (
                            <ParameterControl
                              key={`${activeProfile.id}-${control.id}`}
                              parameter={control}
                              value={currentValues[control.id] ?? control.defaultValue}
                              profileCopy={activeProfileCopy}
                              copy={t.parameterControl}
                              hintOverride={hintOverride}
                              dimmed={dimmed}
                              onChange={handleParameterChange}
                            />
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </main>
            )}

            <MidiLogPanel
              isOpen={isLogOpen}
              isExpanded={isLogExpanded}
              maxEntries={MAX_MIDI_LOG_ENTRIES}
              entries={midiLogs}
              activeProfile={activeProfile}
              filterByActiveProfile={filterLogByProfile}
              protocolMode={protocolMode}
              simulateOfflineTx={simulateOfflineTx}
              isConnected={isConnected}
              copy={t.midiLog}
              onToggleOpen={() => setIsLogOpen((prev) => !prev)}
              onToggleExpanded={() => setIsLogExpanded((prev) => !prev)}
              onToggleFilterByActiveProfile={() =>
                setFilterLogByProfile((prev) => !prev)
              }
              onChangeProtocolMode={setProtocolMode}
              onToggleSimulateOfflineTx={() => setSimulateOfflineTx((prev) => !prev)}
              onSendIdentify={handleSendIdentify}
              onReadPresets={handleReadPresets}
              onReadLiveRam={handleReadLiveRam}
              onProbeExtraRegions={handleProbeExtraRegions}
              onClear={() => setMidiLogs([])}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
