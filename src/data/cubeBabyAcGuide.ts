import type { Locale } from '../i18n/translations';
import type { PresetValues } from '../midi/presetTypes';

export interface GuideSectionLink {
  id: string;
  label: string;
}

export interface GuideStepCard {
  number: string;
  title: string;
  body: string;
}

export interface GuideJackItem {
  num: string;
  name: string;
  summary: string;
}

export interface GuideEffectCard {
  name: string;
  knob: string;
  tag: string;
  plainExplanation: string;
  tip: string;
}

export interface GuideModeCard {
  name: string;
  badge: string;
  shortcut: string;
  whenToUse: string;
  bullets: string[];
}

export interface GuideShortcutItem {
  combo: string;
  action: string;
  detail: string;
}

export interface GuideIrItem {
  slot: number;
  knobSlot: number;
  name: string;
  character: string;
}

export interface GuideRecipe {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  values: PresetValues;
}

export interface CubeBabyAcGuideContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  highlights: string[];
  sections: GuideSectionLink[];
  quickStartTitle: string;
  quickStartSubtitle: string;
  quickStartSteps: GuideStepCard[];
  rearPanelTitle: string;
  rearPanelSubtitle: string;
  rearPanelJacks: GuideJackItem[];
  signalChainTitle: string;
  signalChainSubtitle: string;
  signalChainNote: string;
  chainLabels: {
    input: string;
    tuner: string;
    eq: string;
    comp: string;
    antiFb: string;
    mod: string;
    space: string;
    ir: string;
    output: string;
  };
  effectsTitle: string;
  effectsSubtitle: string;
  splitKnobsTitle: string;
  splitKnobsSubtitle: string;
  modDiagram: {
    title: string;
    leftLabel: string;
    leftRange: string;
    centerLabel: string;
    centerRange: string;
    rightLabel: string;
    rightRange: string;
    caption: string;
  };
  spaceDiagram: {
    title: string;
    leftLabel: string;
    leftRange: string;
    centerLabel: string;
    centerRange: string;
    rightLabel: string;
    rightRange: string;
    caption: string;
  };
  effectsCards: GuideEffectCard[];
  modesTitle: string;
  modesSubtitle: string;
  modes: GuideModeCard[];
  shortcutsTitle: string;
  shortcuts: GuideShortcutItem[];
  tunerTitle: string;
  tunerSubtitle: string;
  tunerHoldHint: string;
  tunerLeftExplain: string;
  tunerRightExplain: string;
  tunerLow: string;
  tunerOk: string;
  tunerHigh: string;
  irsTitle: string;
  irsSubtitle: string;
  irsTableHeaders: {
    appSlot: string;
    knobPos: string;
    factoryIr: string;
    note: string;
  };
  irsNote: string;
  factoryIrs: GuideIrItem[];
  recipesTitle: string;
  recipesSubtitle: string;
  loadRecipeBtn: string;
  recipes: GuideRecipe[];
  specsTitle: string;
  specs: Array<{ label: string; value: string }>;
  batteryTipsTitle: string;
  batteryTips: string[];
  backToEditorBtn: string;
}

export const CUBE_BABY_AC_GUIDE: Record<Locale, CubeBabyAcGuideContent> = {
  'pt-BR': {
    heroEyebrow: 'Guia Visual para Iniciantes',
    heroTitle: 'M-Vave Cube Baby AC — Sem Complicação',
    heroSubtitle:
      'Tudo o que você precisa saber do manual oficial traduzido para linguagem direta: como ligar, o que cada efeito faz no som do violão, como afinar e 3 timbres prontos para testar agora.',
    highlights: [
      'Até 6h de bateria interna',
      '3 Presets salvos (A, B, C)',
      '8 IRs de corpo de violão',
      'Afinador + Bluetooth + Interface USB',
    ],
    sections: [
      { id: 'doc-start', label: 'Primeiros Passos' },
      { id: 'doc-panel', label: 'Conexões' },
      { id: 'doc-chain', label: 'Cadeia de Som' },
      { id: 'doc-effects', label: 'Efeitos & Knobs' },
      { id: 'doc-modes', label: 'Modos & Atalhos' },
      { id: 'doc-tuner', label: 'Afinador' },
      { id: 'doc-irs', label: 'IRs & Receitas' },
      { id: 'doc-specs', label: 'Bateria & Ficha' },
    ],
    quickStartTitle: 'Comece em 3 minutos',
    quickStartSubtitle:
      'O jeito mais fácil e sem latência de usar o pedal junto com este editor web.',
    quickStartSteps: [
      {
        number: '1',
        title: 'Ligue violão e fone (ou amp)',
        body: 'Conecte o cabo do violão na entrada IN (direita/traseira) e coloque um fone de ouvido na saída de fone (P2) ou ligue a saída OUT no amplificador.',
      },
      {
        number: '2',
        title: 'Ligue o pedal (já nasce em PRESET)',
        body: 'Ao ligar a chave Power, o pedal inicia no modo PRESET. Pise em A, B ou C para escolher o slot que deseja ouvir — recomendamos usar o Slot C para experimentar.',
      },
      {
        number: '3',
        title: 'Conecte o cabo USB no PC',
        body: 'Use um cabo USB de dados, clique em "Conectar" no topo do app e o editor lê automaticamente seus 3 presets (A, B e C) do pedal.',
      },
      {
        number: '4',
        title: 'Deixe Pedal e App no mesmo Slot',
        body: 'Se o LED C estiver aceso no pedal, clique em Preset C no app. A partir daí, cada slider que você mexer já muda o som do violão em tempo real!',
      },
    ],
    rearPanelTitle: 'Conexões do Painel Traseiro',
    rearPanelSubtitle:
      'Mapa simplificado das 6 portas e chaves na parte de trás do pedal.',
    rearPanelJacks: [
      {
        num: '1',
        name: 'IN (P10 Mono)',
        summary: 'Onde entra o cabo P10 vindo do seu violão eletroacústico.',
      },
      {
        num: '2',
        name: 'Power (Liga/Desliga)',
        summary: 'Chave física para ligar ou desligar o pedal.',
      },
      {
        num: '3',
        name: 'USB (Dados + Carga)',
        summary:
          'Carrega a bateria, funciona como placa de som no PC e conecta neste editor WebMIDI.',
      },
      {
        num: '4',
        name: 'Saída Celular (REC)',
        summary:
          'Porta dedicada para o cabo de gravação incluso gravar direto no smartphone.',
      },
      {
        num: '5',
        name: 'Fone de Ouvido (P2)',
        summary:
          'Melhor forma de estudar e ajustar timbres em silêncio com zero atraso.',
      },
      {
        num: '6',
        name: 'OUT (P10 Mono)',
        summary: 'Saída principal para amplificador, caixa ativa ou mesa de som.',
      },
    ],
    signalChainTitle: 'O Caminho do Som Dentro do Pedal',
    signalChainSubtitle:
      'O som do violão passa por 7 etapas em sequência fixa até chegar ao seu fone ou caixa:',
    signalChainNote:
      'Dica de iniciante: primeiro o pedal limpa e equilibra o som cru do violão (EQ, Compressor e Anti-FB), depois adiciona movimento e espaço (MOD, Reverb/Delay) e por último aplica o IR-CAB para dar ressonância natural de madeira.',
    chainLabels: {
      input: 'Violão (IN)',
      tuner: 'Afinador',
      eq: 'EQ 3 Bandas',
      comp: 'Compressor',
      antiFb: 'Anti-FB',
      mod: 'Chorus / Tremolo',
      space: 'Reverb / Delay',
      ir: 'IR-CAB',
      output: 'OUT / Fone / USB',
    },
    effectsTitle: 'O que cada efeito faz (sem termos difíceis)',
    effectsSubtitle:
      'Use esta cola para treinar o ouvido enquanto testa um slider de cada vez no Editor.',
    splitKnobsTitle: 'Atenção aos 2 Knobs Divididos (MOD e SPACE)',
    splitKnobsSubtitle:
      'No pedal físico, MOD e SPACE controlam dois efeitos opostos — no meio (12h) ambos ficam desligados! No nosso Editor, cada bloco traz um seletor direto (Desligado / efeito) + 1 slider de intensidade.',
    modDiagram: {
      title: 'Knob MOD (Modulação)',
      leftLabel: 'CHORUS',
      leftRange: 'Esquerda (0–6)',
      centerLabel: 'DESLIGADO',
      centerRange: '12h (7–8)',
      rightLabel: 'TREMOLO',
      rightRange: 'Direita (9–15)',
      caption: 'Quanto mais longe do centro, mais intenso fica o efeito escolhido.',
    },
    spaceDiagram: {
      title: 'Knob SPACE + TIME (Ambiência)',
      leftLabel: 'REVERB',
      leftRange: 'Esquerda (0–13)',
      centerLabel: 'DESLIGADO',
      centerRange: '12h (14–17)',
      rightLabel: 'DELAY',
      rightRange: 'Direita (18–31)',
      caption:
        'O knob TIME ajusta o ritmo/repetições do Delay ou a duração da cauda do Reverb.',
    },
    effectsCards: [
      {
        name: 'EQ (Low / Mid / High)',
        knob: 'BASS · MID · TREB',
        tag: 'Equilíbrio',
        plainExplanation:
          'Controla graves (peso/corpo), médios (presença/voz do violão) e agudos (brilho das cordas).',
        tip: 'Se o violão soar "encaixotado", reduza um pouco o EQ Mid. Se faltar brilho, suba leve o EQ High.',
      },
      {
        name: 'Compressor',
        knob: 'COMP (0–8)',
        tag: 'Dinâmica',
        plainExplanation:
          'Aproxima notas tocadas fraco e forte, deixando dedilhados mais uniformes e com mais sustentação.',
        tip: 'Use entre 1 e 3 para dedilhados mais regulares; em 0 fica totalmente natural e aberto.',
      },
      {
        name: 'Anti-FB (Supressor de Microfonia)',
        knob: 'ANTI FB (0–8)',
        tag: 'Palco / Caixa',
        plainExplanation:
          'Caça e reduz automaticamente aqueles apitos/uivos irritantes quando o violão toca alto perto de caixas (até 8 filtros notch em tempo real).',
        tip: 'Em fone de ouvido quase não muda o som; ao tocar em caixa ou amp, deixe entre 3 e 5.',
      },
      {
        name: 'Chorus',
        knob: 'MOD esquerda (0–7)',
        tag: 'Modulação',
        plainExplanation:
          'Duplica levemente o som com uma micro-oscilação, deixando o violão mais aberto e encorpado — parecido com um violão de 12 cordas.',
        tip: 'Valores 1–2 dão um brilho bonito e sutil; valores 5–7 criam efeito ondulado bem marcado.',
      },
      {
        name: 'Tremolo',
        knob: 'MOD direita (0–7)',
        tag: 'Modulação',
        plainExplanation:
          'Faz o volume do som pulsar ritmicamente para cima e para baixo (efeito clássico vintage/folk).',
        tip: 'Não pode ficar ligado junto com o Chorus porque ambos compartilham o bloco MOD.',
      },
      {
        name: 'Reverb',
        knob: 'SPACE esquerda (0–14)',
        tag: 'Espaço',
        plainExplanation:
          'Simula o som do violão em um ambiente real (sala pequena, estúdio ou igreja), criando uma cauda contínua atrás das notas.',
        tip: 'Para tocar no dia a dia, valores entre 1 e 4 deixam o violão vivo sem embolar os acordes.',
      },
      {
        name: 'Delay + Time / Cauda',
        knob: 'SPACE direita (0–14) + TIME',
        tag: 'Eco',
        plainExplanation:
          'Repete claramente as notas tocadas como um eco. O controle Time / Cauda ajusta a velocidade e duração dessas repetições.',
        tip: 'Reverb e Delay compartilham o bloco SPACE — ative um de cada vez.',
      },
      {
        name: 'IR-CAB (Simulação de Corpo)',
        knob: 'IR CAB (OFF + 1 a 8)',
        tag: 'Realismo',
        plainExplanation:
          'Transforma o som "duro/plástico" típico do captador piezo em um timbre mais natural de violão microfonado em estúdio.',
        tip: 'É um dos efeitos mais importantes do pedal! Teste os 8 slots com tudo mais zerado para escolher seu favorito.',
      },
    ],
    modesTitle: 'Os 3 Modos do Pedal Físico',
    modesSubtitle:
      'No começo esses 3 modos costumam confundir — veja a diferença simples entre cada um:',
    modes: [
      {
        name: 'Modo PRESET',
        badge: 'Padrão ao ligar',
        shortcut: 'Já inicia nele (ou toque B+C / A+B para voltar)',
        whenToUse: 'Melhor modo para tocar e para usar junto com este Editor Web.',
        bullets: [
          'Pisar em A, B ou C troca entre seus 3 timbres salvos.',
          'Se todos os 3 LEDs estiverem apagados, o pedal está em Bypass (som puro sem efeitos).',
          'Os knobs de efeito ficam travados (só o VOLUME responde), evitando bagunçar o timbre sem querer.',
        ],
      },
      {
        name: 'Modo LIVE',
        badge: 'Ao Vivo',
        shortcut: 'Toque rápido B + C juntos',
        whenToUse: 'Para criar um timbre do zero girando os botões físicos do pedal.',
        bullets: [
          'O que você vê na posição física dos knobs é exatamente o que você ouve.',
          'Os footswitches ligam/desligam blocos: A = IR-CAB · B = SPACE/MOD · C = FB/EQ.',
          'LED do knob aceso = ligado · apagado = desligado. Segurar A, B ou C por 2s salva nesse slot.',
        ],
      },
      {
        name: 'Modo EDIT',
        badge: 'Ajuste Fino',
        shortcut: 'Toque rápido A + B juntos',
        whenToUse: 'Para ajustar um preset salvo no pedal físico sem perder a referência anterior.',
        bullets: [
          'Mantém os valores do preset que você estava ouvindo antes de entrar em EDIT.',
          'LED piscando no knob = efeito ligado, mas o valor salvo difere da posição física do botão.',
          'Ao girar o knob piscando, ele assume a posição física e o LED fica fixo. Segure A/B/C por 2s para salvar.',
        ],
      },
    ],
    shortcutsTitle: 'Cola Rápida dos Footswitches (A, B e C)',
    shortcuts: [
      {
        combo: 'Toque A, B ou C',
        action: 'Troca Preset (ou Liga/Desliga bloco)',
        detail: 'Em PRESET escolhe A/B/C. Em LIVE/EDIT liga/desliga A (IR), B (SPACE/MOD) e C (FB/EQ).',
      },
      {
        combo: 'Toque B + C',
        action: 'Alterna LIVE ↔ PRESET',
        detail: 'Entra ou sai do modo LIVE.',
      },
      {
        combo: 'Toque A + B',
        action: 'Alterna EDIT ↔ PRESET',
        detail: 'Entra ou sai do modo EDIT mantendo o timbre atual.',
      },
      {
        combo: 'Segurar B + C (2s)',
        action: 'Ativa o Afinador (TUNER)',
        detail: 'Pise em qualquer botão para sair do afinador.',
      },
      {
        combo: 'Segurar A + B (2s)',
        action: 'Liga / Desliga Bluetooth (BT)',
        detail: 'LED azul piscando = pronto para parear · LED azul fixo = conectado para tocar bases do celular.',
      },
      {
        combo: 'Segurar A, B ou C (2s)',
        action: 'Salva no Slot (em LIVE / EDIT)',
        detail: 'O LED pisca rápido várias vezes confirmando que o timbre foi salvo.',
      },
    ],
    tunerTitle: 'Como Ler o Afinador Embutido (TUNER)',
    tunerSubtitle:
      'O Cube Baby AC não tem tela — ele usa as luzes dos próprios 9 knobs como afinador visual:',
    tunerHoldHint: 'Segure B + C por 2 segundos para ativar',
    tunerLeftExplain:
      'Os 6 knobs da esquerda (IR CAB até COMP) acendem indicando qual corda você tocou: E (6ª), A (5ª), D (4ª), G (3ª), B (2ª) e E (1ª).',
    tunerRightExplain:
      'Os 3 knobs da direita (BASS, MID, TREB) mostram se a corda está baixa, afinada ou alta:',
    tunerLow: '▶ Baixa (aperte)',
    tunerOk: '■ Afinada!',
    tunerHigh: '◀ Alta (afrouxe)',
    irsTitle: 'Os 8 IRs de Fábrica do Cube Baby AC',
    irsSubtitle:
      'Cada slot de IR simula um violão/microfonação diferente. Você também pode substituir qualquer um deles por arquivos .wav usando o CubeSuite.',
    irsTableHeaders: {
      appSlot: 'No Editor',
      knobPos: 'Posição no Knob',
      factoryIr: 'IR de Fábrica (Manual)',
      note: 'Perfil / Indicação',
    },
    irsNote:
      'Atenção: no knob físico do pedal a posição 1 é OFF (desligado) e as posições 2 a 9 correspondem aos slots IR 1 a IR 8 exibidos neste Editor.',
    factoryIrs: [
      { slot: 0, knobSlot: 1, name: 'OFF (IR Desligado)', character: 'Som direto do captador do violão (Bypass).' },
      { slot: 1, knobSlot: 2, name: 'Mart 45 Piezo 3C', character: 'Clássico violão folk encorpado; usado no Preset A de fábrica.' },
      { slot: 2, knobSlot: 3, name: 'Acoustic2-Impulse', character: 'Timbre acústico brilhante e aberto; usado no Preset B de fábrica.' },
      { slot: 3, knobSlot: 4, name: 'Wurlitzer 1', character: 'Ressonância quente com médio característico.' },
      { slot: 4, knobSlot: 5, name: 'Mart 45 Soundhole 5c', character: 'Corpo cheio focado na boca do violão (mais grave/calor).' },
      { slot: 5, knobSlot: 6, name: 'Soldano 2inch cap-dc', character: 'Ataque firme e definido para batidas mais fortes.' },
      { slot: 6, knobSlot: 7, name: 'On Axis grille', character: 'Microfonação direta, mais brilho e clareza nas cordas.' },
      { slot: 7, knobSlot: 8, name: 'Taylor 314ce-Soundelux', character: 'Timbre moderno, equilibrado e excelente para dedilhados.' },
      { slot: 8, knobSlot: 9, name: 'Pro Jr floor', character: 'Ambiência mais aberta, ótima para bases suaves.' },
    ],
    recipesTitle: '3 Timbres Prontos para Testar Agora',
    recipesSubtitle:
      'Clique em qualquer receita para carregar os controles direto no Editor e ouvir no seu violão (recomendamos estar no Slot C).',
    loadRecipeBtn: 'Carregar no Editor',
    recipes: [
      {
        id: 'recipe-factory-a',
        title: 'Preset A de Fábrica (Natural + Reverb)',
        subtitle: 'IR 1 (Mart 45) · Reverb 1 · Anti-FB 4',
        description:
          'O ponto de partida oficial do manual: violão natural e equilibrado com um toque leve de reverb para tocar acordes e base.',
        values: {
          volume: 100,
          compressor: 0,
          eq_low: 50,
          eq_mid: 4,
          eq_high: 9,
          anti_fb: 4,
          chorus: 0,
          tremolo: 0,
          reverb: 1,
          delay: 0,
          space_time: 80,
          ir_cab: 1,
        },
      },
      {
        id: 'recipe-factory-b',
        title: 'Preset B de Fábrica (Brilhante + Chorus)',
        subtitle: 'IR 2 (Acoustic2) · Chorus 2 · Graves cheios',
        description:
          'Violão mais aberto e encorpado com chorus sutil estilo 12 cordas — ótimo para dedilhados e pop/folk.',
        values: {
          volume: 100,
          compressor: 0,
          eq_low: 96,
          eq_mid: 6,
          eq_high: 8,
          anti_fb: 4,
          chorus: 2,
          tremolo: 0,
          reverb: 0,
          delay: 0,
          space_time: 0,
          ir_cab: 2,
        },
      },
      {
        id: 'recipe-fingerstyle',
        title: 'Dedilhado Quente (Taylor IR + Comp + Reverb)',
        subtitle: 'IR 7 (Taylor 314ce) · Comp 2 · Reverb 4',
        description:
          'Receita amigável para estudo e fingerstyle: compressão leve para nivelar as notas e reverb aconchegante.',
        values: {
          volume: 100,
          compressor: 2,
          eq_low: 62,
          eq_mid: 52,
          eq_high: 74,
          anti_fb: 3,
          chorus: 0,
          tremolo: 0,
          reverb: 4,
          delay: 0,
          space_time: 72,
          ir_cab: 7,
        },
      },
    ],
    specsTitle: 'Ficha Técnica Rápida',
    specs: [
      { label: 'Entrada / Saída', value: 'P10 (1/4") MONO/TS + Fone P2 + USB + Celular' },
      { label: 'Qualidade de Áudio', value: '48 kHz / 24-bit' },
      { label: 'Bateria Interna', value: '3.7V · 780 mAh (modelo 603040)' },
      { label: 'Autonomia / Carga', value: 'Até 6h de uso · ~2h de carga (5V / 2A ou power bank)' },
      { label: 'Dimensões e Peso', value: '161 × 57 × 17,5 mm · 260 g' },
    ],
    batteryTipsTitle: 'Boas Práticas e Dicas Úteis',
    batteryTips: [
      'Use carregador 5V/2A ou power bank (nunca fontes de pedal 9V/12V na porta USB).',
      'Com Bluetooth ligado (segurar A+B por 2s), você pode tocar backing tracks do celular direto no fone ligado ao pedal.',
      'Ao sair do modo EDIT físico para o modo PRESET, o manual recomenda checar a posição do knob VOLUME para evitar saltos de volume.',
      'Use a Biblioteca Virtual deste editor + Exportar JSON para guardar quantos timbres quiser com backup no seu PC.',
    ],
    backToEditorBtn: 'Voltar para o Editor',
  },
  en: {
    heroEyebrow: 'Beginner-Friendly Visual Guide',
    heroTitle: 'M-Vave Cube Baby AC — Made Simple',
    heroSubtitle:
      'Everything from the official user manual distilled into plain language: how to connect, what each effect sounds like on acoustic guitar, how to tune, and 3 starter tones ready to try.',
    highlights: [
      'Up to 6h built-in battery',
      '3 saved Presets (A, B, C)',
      '8 Acoustic Body IR slots',
      'Tuner + Bluetooth + USB Audio',
    ],
    sections: [
      { id: 'doc-start', label: 'Quick Start' },
      { id: 'doc-panel', label: 'Connections' },
      { id: 'doc-chain', label: 'Signal Chain' },
      { id: 'doc-effects', label: 'Effects & Knobs' },
      { id: 'doc-modes', label: 'Modes & Shortcuts' },
      { id: 'doc-tuner', label: 'Tuner' },
      { id: 'doc-irs', label: 'Factory IRs & Recipes' },
      { id: 'doc-specs', label: 'Battery & Specs' },
    ],
    quickStartTitle: 'Get Started in 3 Minutes',
    quickStartSubtitle:
      'The easiest zero-latency way to play and tweak tones using this web editor.',
    quickStartSteps: [
      {
        number: '1',
        title: 'Plug in guitar & headphones (or amp)',
        body: 'Connect your acoustic guitar to IN, and plug headphones into the earphone jack (or connect OUT to your acoustic amp/PA).',
      },
      {
        number: '2',
        title: 'Power on (starts in PRESET mode)',
        body: 'The pedal boots into PRESET mode automatically. Tap A, B, or C to pick a slot — we suggest using Slot C as your sandbox.',
      },
      {
        number: '3',
        title: 'Connect USB to your computer',
        body: 'Use a data-capable USB cable and click "Connect" in the top bar. The editor immediately syncs your 3 hardware presets (A, B, C).',
      },
      {
        number: '4',
        title: 'Match Pedal & App Slot',
        body: 'When LED C is lit on the pedal, select Preset C in the app. Every slider move changes your acoustic guitar tone in real time!',
      },
    ],
    rearPanelTitle: 'Rear Panel Connections',
    rearPanelSubtitle: 'Quick map of the 6 jacks and switches along the back of the pedal.',
    rearPanelJacks: [
      {
        num: '1',
        name: 'IN (1/4" Mono)',
        summary: 'Standard instrument cable input from your acoustic guitar.',
      },
      {
        num: '2',
        name: 'Power Switch',
        summary: 'Turns the pedal on or off.',
      },
      {
        num: '3',
        name: 'USB (Data + Charging)',
        summary: 'Charges battery, acts as a USB audio interface, and connects to this WebMIDI editor.',
      },
      {
        num: '4',
        name: 'Mobile Recording Jack',
        summary: 'Dedicated audio output for direct smartphone recording with the included cable.',
      },
      {
        num: '5',
        name: 'Earphone Output',
        summary: 'Zero-latency silent monitoring — ideal while editing tones.',
      },
      {
        num: '6',
        name: 'OUT (1/4" Mono)',
        summary: 'Main output to an acoustic amplifier, powered speaker, or mixer.',
      },
    ],
    signalChainTitle: 'How Sound Flows Through the Pedal',
    signalChainSubtitle:
      'Your guitar signal passes through 7 stages in fixed order before reaching your ears:',
    signalChainNote:
      'Beginner tip: the pedal first cleans and balances your raw pickup signal (EQ, Comp, Anti-FB), then adds motion and space (MOD, Reverb/Delay), and finishes with IR-CAB for natural acoustic body resonance.',
    chainLabels: {
      input: 'Guitar (IN)',
      tuner: 'Tuner',
      eq: '3-Band EQ',
      comp: 'Compressor',
      antiFb: 'Anti-FB',
      mod: 'Chorus / Tremolo',
      space: 'Reverb / Delay',
      ir: 'IR-CAB',
      output: 'OUT / Phones / USB',
    },
    effectsTitle: 'What Each Effect Does (No Jargon)',
    effectsSubtitle:
      'Use this cheat sheet to train your ears while trying one slider at a time.',
    splitKnobsTitle: 'Understanding the 2 Split Knobs (MOD & SPACE)',
    splitKnobsSubtitle:
      'On the hardware, MOD and SPACE each host two effects on opposite halves — 12 o’clock turns both OFF. In this Editor, each block uses a direct mode selector (Off / effect) + 1 intensity slider.',
    modDiagram: {
      title: 'MOD Knob (Modulation)',
      leftLabel: 'CHORUS',
      leftRange: 'Left (0–6)',
      centerLabel: 'OFF',
      centerRange: '12 o’clock (7–8)',
      rightLabel: 'TREMOLO',
      rightRange: 'Right (9–15)',
      caption: 'Turning further away from center increases the selected modulation.',
    },
    spaceDiagram: {
      title: 'SPACE + TIME Knob (Ambience)',
      leftLabel: 'REVERB',
      leftRange: 'Left (0–13)',
      centerLabel: 'OFF',
      centerRange: '12 o’clock (14–17)',
      rightLabel: 'DELAY',
      rightRange: 'Right (18–31)',
      caption: 'The TIME knob adjusts Delay echo speed/repeats or Reverb tail length.',
    },
    effectsCards: [
      {
        name: 'EQ (Low / Mid / High)',
        knob: 'BASS · MID · TREB',
        tag: 'Tone Balance',
        plainExplanation:
          'Shapes low-end warmth (Low), body/presence (Mid), and string sparkle (High).',
        tip: 'If the pickup sounds boxy, cut EQ Mid slightly; add a touch of EQ High for extra shimmer.',
      },
      {
        name: 'Compressor',
        knob: 'COMP (0–8)',
        tag: 'Dynamics',
        plainExplanation:
          'Evens out loud and soft notes so fingerpicking sounds smoother and sustains longer.',
        tip: 'Try 1–3 for balanced fingerstyle; leave at 0 for maximum natural dynamics.',
      },
      {
        name: 'Anti-FB (Anti-Feedback)',
        knob: 'ANTI FB (0–8)',
        tag: 'Live / Amp',
        plainExplanation:
          'Automatically detects and notches out acoustic howling/feedback near loud speakers (up to 8 real-time notch filters).',
        tip: 'Subtle on headphones; keep around 3–5 when playing loud through an amp or PA.',
      },
      {
        name: 'Chorus',
        knob: 'MOD left (0–7)',
        tag: 'Modulation',
        plainExplanation:
          'Doubles your guitar with a gentle pitch shimmer, making a 6-string feel lush like a 12-string.',
        tip: 'Settings 1–2 add subtle width; 5–7 produce a bold vintage shimmer.',
      },
      {
        name: 'Tremolo',
        knob: 'MOD right (0–7)',
        tag: 'Modulation',
        plainExplanation:
          'Pulses your volume smoothly up and down in rhythm for a classic vintage/folk vibe.',
        tip: 'Cannot run simultaneously with Chorus because both share the MOD block.',
      },
      {
        name: 'Reverb',
        knob: 'SPACE left (0–14)',
        tag: 'Ambience',
        plainExplanation:
          'Places your guitar inside a natural room, studio, or hall by adding a smooth trailing aura behind notes.',
        tip: 'Values 1–4 sound natural and open for everyday playing; 10–14 give huge cathedral ambience.',
      },
      {
        name: 'Delay + Time / Decay',
        knob: 'SPACE right (0–14) + TIME',
        tag: 'Echo',
        plainExplanation:
          'Repeats distinct echoes of what you play. Time / Decay sets the repeat speed and length.',
        tip: 'Reverb and Delay share the SPACE block — enable one at a time.',
      },
      {
        name: 'IR-CAB (Body Simulation)',
        knob: 'IR CAB (OFF + 1 to 8)',
        tag: 'Realism',
        plainExplanation:
          'Transforms harsh piezo quack into the warm, woody resonance of a mic’d acoustic guitar.',
        tip: 'One of the biggest tone upgrades on this pedal! Audition all 8 slots dry to pick your favorite.',
      },
    ],
    modesTitle: 'The 3 Hardware Modes',
    modesSubtitle:
      'These 3 modes often confuse beginners at first — here is the simple difference:',
    modes: [
      {
        name: 'PRESET Mode',
        badge: 'Default on boot',
        shortcut: 'Active on startup (or tap B+C / A+B to return)',
        whenToUse: 'Best mode for playing songs and for editing live with this Web Editor.',
        bullets: [
          'Tap A, B, or C to switch between your 3 saved tones.',
          'When all 3 footswitch LEDs are off, the pedal is in Bypass.',
          'Effect knobs are locked (only VOLUME works), preventing accidental bumps.',
        ],
      },
      {
        name: 'LIVE Mode',
        badge: 'Hands-on',
        shortcut: 'Quick tap B + C together',
        whenToUse: 'Build a tone from scratch using the physical knobs directly.',
        bullets: [
          'What you see on the physical knobs is what you hear.',
          'Footswitches toggle blocks: A = IR-CAB · B = SPACE/MOD · C = FB/EQ.',
          'Knob LED lit = on · off = off. Hold A, B, or C for 2s to save to that slot.',
        ],
      },
      {
        name: 'EDIT Mode',
        badge: 'Fine Tuning',
        shortcut: 'Quick tap A + B together',
        whenToUse: 'Tweak a saved preset physically without losing its current sound.',
        bullets: [
          'Keeps the settings of the preset you were playing before entering EDIT.',
          'Blinking knob LED = effect is ON, but saved value differs from the physical knob.',
          'Turn a blinking knob to overwrite it (LED turns solid). Hold A/B/C for 2s to save.',
        ],
      },
    ],
    shortcutsTitle: 'Footswitch Cheat Sheet (A, B & C)',
    shortcuts: [
      {
        combo: 'Tap A, B or C',
        action: 'Switch Preset (or Toggle block)',
        detail: 'In PRESET selects A/B/C. In LIVE/EDIT toggles A (IR), B (SPACE/MOD), C (FB/EQ).',
      },
      {
        combo: 'Tap B + C',
        action: 'Toggle LIVE ↔ PRESET',
        detail: 'Enter or exit LIVE mode.',
      },
      {
        combo: 'Tap A + B',
        action: 'Toggle EDIT ↔ PRESET',
        detail: 'Enter or exit EDIT mode keeping the current patch.',
      },
      {
        combo: 'Hold B + C (2s)',
        action: 'Open Built-in Tuner',
        detail: 'Tap any footswitch to exit the tuner.',
      },
      {
        combo: 'Hold A + B (2s)',
        action: 'Toggle Bluetooth (BT)',
        detail: 'Blinking blue LED = pairing · solid blue LED = connected for backing tracks.',
      },
      {
        combo: 'Hold A, B or C (2s)',
        action: 'Save to Slot (in LIVE / EDIT)',
        detail: 'The footswitch LED flashes rapidly to confirm saving.',
      },
    ],
    tunerTitle: 'Reading the Built-In Tuner',
    tunerSubtitle:
      'There is no screen — the 9 knob LEDs act as your string & pitch display:',
    tunerHoldHint: 'Press & hold B + C for 2 seconds to enter TUNER',
    tunerLeftExplain:
      'The 6 left knobs (IR CAB through COMP) light up to show which string you plucked: E (6th), A (5th), D (4th), G (3rd), B (2nd), and E (1st).',
    tunerRightExplain:
      'The 3 right knobs (BASS, MID, TREB) tell you whether to tighten or loosen the string:',
    tunerLow: '▶ Flat (tune up)',
    tunerOk: '■ In tune!',
    tunerHigh: '◀ Sharp (tune down)',
    irsTitle: 'The 8 Factory Acoustic IRs',
    irsSubtitle:
      'Each slot emulates a different mic’d acoustic body character. You can overwrite them with custom .wav IRs via CubeSuite.',
    irsTableHeaders: {
      appSlot: 'In Editor',
      knobPos: 'Knob Position',
      factoryIr: 'Factory IR (Manual)',
      note: 'Character / Use',
    },
    irsNote:
      'Note: on the physical knob, position 1 is OFF (bypass) and positions 2–9 correspond to IR 1–IR 8 in this Editor.',
    factoryIrs: [
      { slot: 0, knobSlot: 1, name: 'OFF (IR Bypass)', character: 'Raw pickup signal with no body simulation.' },
      { slot: 1, knobSlot: 2, name: 'Mart 45 Piezo 3C', character: 'Classic warm dreadnought feel; factory Preset A.' },
      { slot: 2, knobSlot: 3, name: 'Acoustic2-Impulse', character: 'Open, bright acoustic tone; factory Preset B.' },
      { slot: 3, knobSlot: 4, name: 'Wurlitzer 1', character: 'Warm midrange resonance with vintage color.' },
      { slot: 4, knobSlot: 5, name: 'Mart 45 Soundhole 5c', character: 'Full-bodied soundhole warmth and low end.' },
      { slot: 5, knobSlot: 6, name: 'Soldano 2inch cap-dc', character: 'Punchy attack great for energetic strumming.' },
      { slot: 6, knobSlot: 7, name: 'On Axis grille', character: 'Direct, crisp top-end articulation.' },
      { slot: 7, knobSlot: 8, name: 'Taylor 314ce-Soundelux', character: 'Modern, balanced tone ideal for fingerstyle.' },
      { slot: 8, knobSlot: 9, name: 'Pro Jr floor', character: 'Open room vibe suited for mellow rhythm.' },
    ],
    recipesTitle: '3 Starter Tone Recipes',
    recipesSubtitle:
      'Click any recipe to load it straight into the Editor and audition it live (we suggest selecting Slot C first).',
    loadRecipeBtn: 'Load in Editor',
    recipes: [
      {
        id: 'recipe-factory-a',
        title: 'Factory Preset A (Natural + Reverb)',
        subtitle: 'IR 1 (Mart 45) · Reverb 1 · Anti-FB 4',
        description:
          'The official baseline tone from the manual: balanced natural acoustic sound with subtle room reverb.',
        values: {
          volume: 100,
          compressor: 0,
          eq_low: 50,
          eq_mid: 4,
          eq_high: 9,
          anti_fb: 4,
          chorus: 0,
          tremolo: 0,
          reverb: 1,
          delay: 0,
          space_time: 80,
          ir_cab: 1,
        },
      },
      {
        id: 'recipe-factory-b',
        title: 'Factory Preset B (Lush + Chorus)',
        subtitle: 'IR 2 (Acoustic2) · Chorus 2 · Full Bass',
        description:
          'Open, fuller acoustic tone with gentle 12-string-like chorus — great for arpeggios and pop/folk.',
        values: {
          volume: 100,
          compressor: 0,
          eq_low: 96,
          eq_mid: 6,
          eq_high: 8,
          anti_fb: 4,
          chorus: 2,
          tremolo: 0,
          reverb: 0,
          delay: 0,
          space_time: 0,
          ir_cab: 2,
        },
      },
      {
        id: 'recipe-fingerstyle',
        title: 'Warm Fingerstyle (Taylor IR + Comp + Reverb)',
        subtitle: 'IR 7 (Taylor 314ce) · Comp 2 · Reverb 4',
        description:
          'Beginner-friendly fingerstyle recipe: gentle compression for even notes and cozy studio reverb.',
        values: {
          volume: 100,
          compressor: 2,
          eq_low: 62,
          eq_mid: 52,
          eq_high: 74,
          anti_fb: 3,
          chorus: 0,
          tremolo: 0,
          reverb: 4,
          delay: 0,
          space_time: 72,
          ir_cab: 7,
        },
      },
    ],
    specsTitle: 'Quick Technical Specs',
    specs: [
      { label: 'Inputs / Outputs', value: '1/4" MONO/TS In & Out + Earphone + USB + Phone REC' },
      { label: 'Audio Resolution', value: '48 kHz / 24-bit' },
      { label: 'Built-in Battery', value: '3.7V · 780 mAh (type 603040)' },
      { label: 'Playtime / Charge', value: 'Up to 6h playtime · ~2h charge (5V / 2A or power bank)' },
      { label: 'Size & Weight', value: '161 × 57 × 17.5 mm · 260 g' },
    ],
    batteryTipsTitle: 'Helpful Tips & Care',
    batteryTips: [
      'Charge only with a standard 5V/2A USB adapter or power bank.',
      'Hold A+B for 2s to enable Bluetooth and stream backing tracks from your phone into your headphones.',
      'When exiting hardware EDIT mode back to PRESET, check the VOLUME knob position to avoid sudden level jumps.',
      'Use this editor’s Virtual Library + Export JSON to keep unlimited backups safely on your computer.',
    ],
    backToEditorBtn: 'Back to Editor',
  },
};
