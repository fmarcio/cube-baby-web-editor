import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isWebMidiSupported,
  requestBrowserMidiAccess,
  type WebMidiAccess,
  type WebMidiInput,
  type WebMidiMessageEvent,
  type WebMidiOutput,
  type WebMidiPort,
  type WebMidiPortConnectionState,
  type WebMidiPortState,
} from './webMidiTypes';

export interface MidiPortInfo {
  id: string;
  name: string;
  manufacturer: string;
  type: 'input' | 'output';
  state: WebMidiPortState;
  connection: WebMidiPortConnectionState;
}

export interface MidiRxEvent {
  data: Uint8Array;
  portId: string;
  portName: string;
  timestamp: number;
}

export type MidiConnectionStatus =
  | 'unsupported'
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

export type MidiErrorCode =
  | 'unsupported'
  | 'permission_denied'
  | 'no_ports'
  | 'port_disconnected'
  | 'unknown';

export interface MidiErrorState {
  code: MidiErrorCode;
  detail?: string;
}

export interface UseWebMidiOptions {
  onMessage?: (event: MidiRxEvent) => void;
}

export interface UseWebMidiResult {
  isSupported: boolean;
  sysexEnabled: boolean;
  status: MidiConnectionStatus;
  error: MidiErrorState | null;
  inputs: MidiPortInfo[];
  outputs: MidiPortInfo[];
  selectedOutputId: string;
  selectedInputId: string;
  connectedOutput: MidiPortInfo | null;
  connectedInput: MidiPortInfo | null;
  selectOutputPort: (outputId: string) => void;
  selectInputPort: (inputId: string) => void;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  refreshPorts: () => Promise<void>;
  sendMessage: (bytes: Uint8Array | readonly number[]) => boolean;
}

const PREFERRED_PORT_PATTERN = /(cube|m-?vave|cuvave|sinco|tank|usb midi|usb2\.0 device midi)/i;

function toPortInfo(port: WebMidiPort): MidiPortInfo {
  const fallbackName =
    port.type === 'output' ? `MIDI Output (${port.id})` : `MIDI Input (${port.id})`;
  return {
    id: port.id,
    name: (port.name ?? '').trim() || fallbackName,
    manufacturer: (port.manufacturer ?? '').trim(),
    type: port.type,
    state: port.state,
    connection: port.connection,
  };
}

function pickPreferredPortId(ports: readonly MidiPortInfo[]): string {
  const preferred = ports.find(
    (port) =>
      PREFERRED_PORT_PATTERN.test(port.name) ||
      PREFERRED_PORT_PATTERN.test(port.manufacturer),
  );
  return preferred?.id ?? ports[0]?.id ?? '';
}

function findMatchingInputId(
  output: MidiPortInfo | undefined,
  inputs: readonly MidiPortInfo[],
): string {
  if (!output) {
    return inputs[0]?.id ?? '';
  }

  const normalizedOutput = output.name.toLowerCase();
  const exactMatch = inputs.find(
    (input) => input.name.toLowerCase() === normalizedOutput,
  );
  if (exactMatch) {
    return exactMatch.id;
  }

  const partialMatch = inputs.find(
    (input) =>
      input.name.toLowerCase().includes(normalizedOutput) ||
      normalizedOutput.includes(input.name.toLowerCase()),
  );
  if (partialMatch) {
    return partialMatch.id;
  }

  return inputs[0]?.id ?? '';
}

function classifyMidiError(err: unknown): MidiErrorState {
  if (err instanceof Error) {
    if (err.name === 'SecurityError' || err.name === 'NotAllowedError') {
      return { code: 'permission_denied', detail: err.message };
    }
    return { code: 'unknown', detail: err.message };
  }
  return { code: 'unknown' };
}

export function useWebMidi(options: UseWebMidiOptions = {}): UseWebMidiResult {
  const supported = isWebMidiSupported();

  const [sysexEnabled, setSysexEnabled] = useState(false);
  const [status, setStatus] = useState<MidiConnectionStatus>(
    supported ? 'disconnected' : 'unsupported',
  );
  const [error, setError] = useState<MidiErrorState | null>(
    supported ? null : { code: 'unsupported' },
  );

  const [inputs, setInputs] = useState<MidiPortInfo[]>([]);
  const [outputs, setOutputs] = useState<MidiPortInfo[]>([]);
  const [selectedOutputId, setSelectedOutputId] = useState('');
  const [selectedInputId, setSelectedInputId] = useState('');
  const [connectedOutput, setConnectedOutput] = useState<MidiPortInfo | null>(null);
  const [connectedInput, setConnectedInput] = useState<MidiPortInfo | null>(null);

  const midiAccessRef = useRef<WebMidiAccess | null>(null);
  const activeOutputRef = useRef<WebMidiOutput | null>(null);
  const activeInputRef = useRef<WebMidiInput | null>(null);
  const onMessageRef = useRef<UseWebMidiOptions['onMessage']>(options.onMessage);

  useEffect(() => {
    onMessageRef.current = options.onMessage;
  }, [options.onMessage]);

  const detachActivePorts = useCallback(() => {
    if (activeInputRef.current) {
      activeInputRef.current.onmidimessage = null;
      void activeInputRef.current.close().catch(() => {});
      activeInputRef.current = null;
    }

    if (activeOutputRef.current) {
      void activeOutputRef.current.close().catch(() => {});
      activeOutputRef.current = null;
    }

    setConnectedInput(null);
    setConnectedOutput(null);
  }, []);

  const syncPortLists = useCallback(
    (access: WebMidiAccess) => {
      const nextInputs = Array.from(access.inputs.values())
        .filter((port) => port.state === 'connected')
        .map(toPortInfo);
      const nextOutputs = Array.from(access.outputs.values())
        .filter((port) => port.state === 'connected')
        .map(toPortInfo);

      setInputs(nextInputs);
      setOutputs(nextOutputs);

      setSelectedOutputId((prevOutputId) => {
        const stillExists = nextOutputs.some((port) => port.id === prevOutputId);
        const nextOutputId = stillExists
          ? prevOutputId
          : pickPreferredPortId(nextOutputs);

        setSelectedInputId((prevInputId) => {
          if (nextInputs.some((port) => port.id === prevInputId)) {
            return prevInputId;
          }
          const matchedOutput = nextOutputs.find((port) => port.id === nextOutputId);
          return findMatchingInputId(matchedOutput, nextInputs);
        });

        return nextOutputId;
      });

      const currentOutput = activeOutputRef.current;
      const currentInput = activeInputRef.current;
      const outputRemoved =
        Boolean(currentOutput) &&
        !nextOutputs.some((port) => port.id === currentOutput?.id);
      const inputRemoved =
        Boolean(currentInput) &&
        !nextInputs.some((port) => port.id === currentInput?.id);

      if (outputRemoved || (!currentOutput && inputRemoved)) {
        detachActivePorts();
        setStatus('disconnected');
        setError({ code: 'port_disconnected' });
      } else if (inputRemoved && activeInputRef.current) {
        activeInputRef.current.onmidimessage = null;
        activeInputRef.current = null;
        setConnectedInput(null);
      }
    },
    [detachActivePorts],
  );

  const ensureMidiAccess = useCallback(async (): Promise<WebMidiAccess | null> => {
    if (!supported) {
      setStatus('unsupported');
      return null;
    }

    if (midiAccessRef.current) {
      syncPortLists(midiAccessRef.current);
      return midiAccessRef.current;
    }

    try {
      const access = await requestBrowserMidiAccess({ sysex: true });
      midiAccessRef.current = access;
      setSysexEnabled(Boolean(access.sysexEnabled));
      setError(null);

      access.onstatechange = () => {
        syncPortLists(access);
      };

      syncPortLists(access);
      return access;
    } catch (err) {
      setError(classifyMidiError(err));
      setStatus('error');
      return null;
    }
  }, [supported, syncPortLists]);

  useEffect(() => {
    if (!supported) {
      return;
    }

    let cancelled = false;
    void ensureMidiAccess().then((access) => {
      if (cancelled && access) {
        access.onstatechange = null;
      }
    });

    return () => {
      cancelled = true;
      detachActivePorts();
      if (midiAccessRef.current) {
        midiAccessRef.current.onstatechange = null;
      }
    };
  }, [supported, ensureMidiAccess, detachActivePorts]);

  const selectOutputPort = useCallback(
    (outputId: string) => {
      setSelectedOutputId(outputId);
      const outputInfo = outputs.find((port) => port.id === outputId);
      const pairedInputId = findMatchingInputId(outputInfo, inputs);
      if (pairedInputId) {
        setSelectedInputId(pairedInputId);
      }
    },
    [outputs, inputs],
  );

  const selectInputPort = useCallback((inputId: string) => {
    setSelectedInputId(inputId);
  }, []);

  const disconnect = useCallback(() => {
    detachActivePorts();
    setStatus(supported ? 'disconnected' : 'unsupported');
    setError(null);
  }, [detachActivePorts, supported]);

  const connect = useCallback(async (): Promise<boolean> => {
    if (!supported) {
      setStatus('unsupported');
      return false;
    }

    setStatus('connecting');
    setError(null);

    const access = await ensureMidiAccess();
    if (!access) {
      return false;
    }

    detachActivePorts();

    const availableOutputs = Array.from(access.outputs.values()).filter(
      (port) => port.state === 'connected',
    );
    const availableInputs = Array.from(access.inputs.values()).filter(
      (port) => port.state === 'connected',
    );

    const chosenOutput =
      (selectedOutputId ? access.outputs.get(selectedOutputId) : undefined) ??
      availableOutputs[0];

    const chosenInput =
      (selectedInputId ? access.inputs.get(selectedInputId) : undefined) ??
      availableInputs.find(
        (input) =>
          chosenOutput &&
          (input.name ?? '').toLowerCase() === (chosenOutput.name ?? '').toLowerCase(),
      ) ??
      availableInputs[0];

    if (!chosenOutput && !chosenInput) {
      setStatus('disconnected');
      setError({ code: 'no_ports' });
      return false;
    }

    try {
      if (chosenOutput) {
        await chosenOutput.open();
        activeOutputRef.current = chosenOutput;
        const outputInfo = toPortInfo(chosenOutput);
        setConnectedOutput(outputInfo);
        setSelectedOutputId(outputInfo.id);
      }

      if (chosenInput) {
        await chosenInput.open();
        const inputInfo = toPortInfo(chosenInput);
        chosenInput.onmidimessage = (event: WebMidiMessageEvent) => {
          if (!event.data || event.data.length === 0) {
            return;
          }
          onMessageRef.current?.({
            data: new Uint8Array(event.data),
            portId: inputInfo.id,
            portName: inputInfo.name,
            timestamp: Date.now(),
          });
        };
        activeInputRef.current = chosenInput;
        setConnectedInput(inputInfo);
        setSelectedInputId(inputInfo.id);
      }

      setStatus('connected');
      return true;
    } catch (err) {
      detachActivePorts();
      setStatus('error');
      setError(classifyMidiError(err));
      return false;
    }
  }, [supported, ensureMidiAccess, detachActivePorts, selectedOutputId, selectedInputId]);

  const refreshPorts = useCallback(async () => {
    const access = await ensureMidiAccess();
    if (access) {
      syncPortLists(access);
    }
  }, [ensureMidiAccess, syncPortLists]);

  const sendMessage = useCallback((bytes: Uint8Array | readonly number[]): boolean => {
    const output = activeOutputRef.current;
    if (!output) {
      return false;
    }

    try {
      const payload = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      output.send(payload);
      return true;
    } catch (err) {
      setError(classifyMidiError(err));
      return false;
    }
  }, []);

  return {
    isSupported: supported,
    sysexEnabled,
    status,
    error,
    inputs,
    outputs,
    selectedOutputId,
    selectedInputId,
    connectedOutput,
    connectedInput,
    selectOutputPort,
    selectInputPort,
    connect,
    disconnect,
    refreshPorts,
    sendMessage,
  };
}
