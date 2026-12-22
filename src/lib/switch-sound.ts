export type SwitchMechanism = 'linear' | 'tactile' | 'clicky';

export type SwitchSoundProfileId =
  | 'silent-linear'
  | 'thocky-linear'
  | 'creamy-linear'
  | 'clacky-linear'
  | 'tactile-bump'
  | 'clicky-jacket'
  | 'clicky-bar';

export type HousingModifierId = 'standard' | 'foam' | 'aluminum';

export interface SwitchAcousticParams {
  /** Master volume multiplier for this switch profile (0.15 ~ 1.4) */
  gain: number;
  /** Primary bottom-out cavity resonance frequency in Hz */
  bodyFreq: number;
  /** Pitch drop ratio during cavity resonance (e.g. 0.55 means bodyFreq -> bodyFreq * 0.55) */
  bodyDrop: number;
  /** Resonance filter Q (higher = more marbly/poppy focus) */
  bodyQ: number;
  /** Bottom-out decay time in ms */
  decayMs: number;
  /** High-frequency attack filter center/cutoff in Hz */
  attackFreq: number;
  /** Attack crispness / noise transient gain (0 ~ 1.5) */
  attackGain: number;
  /** Low-end desk/housing thump gain (0 ~ 1.2) */
  subGain: number;
  /** Low-pass ceiling for dampening (Hz); lower = more muted/silent */
  dampCutoff: number;
  /** Pre-bottom-out bump or click intensity (0 = none) */
  actuationGain: number;
  /** Pre-bottom-out bump/click center frequency (Hz) */
  actuationFreq: number;
  /** Delay between actuation click/bump and bottom-out in ms */
  actuationLeadMs: number;
  /** Upstroke tap volume relative to downstroke (0.1 ~ 0.9) */
  upstrokeRatio: number;
  /** Upstroke pitch multiplier relative to bodyFreq */
  upstrokePitchMul: number;
  /** Whether a crisp click occurs on upstroke as well (click-bar switches) */
  upstrokeClick: boolean;
}

export interface SwitchSoundProfile {
  id: SwitchSoundProfileId;
  name: string;
  shortName: string;
  englishTag: string;
  mechanism: SwitchMechanism;
  mechanismLabel: string;
  soundKeyword: string;
  summary: string;
  soundCharacter: string;
  examples: string[];
  /** 1 (very quiet) to 5 (very loud) */
  volumeLevel: number;
  /** 1 (deep low thock) to 5 (bright high clack/click) */
  pitchLevel: number;
  /** 1 (smooth linear) to 5 (sharp double click) */
  feedbackLevel: number;
  accentClass: string;
  /** Optional external audio URL (e.g., Cloudinary) to override synthesis */
  audioUrl?: string;
  params: SwitchAcousticParams;
}

export const HOUSING_MODIFIERS: Record<
  HousingModifierId,
  {
    label: string;
    desc: string;
    bodyFreqMul: number;
    attackFreqMul: number;
    bodyQMul: number;
    subMul: number;
    decayMul: number;
    dampMul: number;
  }
> = {
  standard: {
    label: '표준 하우징',
    desc: '스위치 본연의 음색 밸런스',
    bodyFreqMul: 1.0,
    attackFreqMul: 1.0,
    bodyQMul: 1.0,
    subMul: 1.0,
    decayMul: 1.0,
    dampMul: 1.0,
  },
  foam: {
    label: '폼떡 (PE폼)',
    desc: '저중음이 둥글고 보글거리게 강조',
    bodyFreqMul: 0.86,
    attackFreqMul: 0.78,
    bodyQMul: 1.28,
    subMul: 1.25,
    decayMul: 1.08,
    dampMul: 0.8,
  },
  aluminum: {
    label: '풀알루미늄',
    desc: '어택이 단단하고 또렷한 고음 공명',
    bodyFreqMul: 1.18,
    attackFreqMul: 1.24,
    bodyQMul: 1.12,
    subMul: 0.82,
    decayMul: 0.9,
    dampMul: 1.25,
  },
};

export const SWITCH_SOUND_PROFILES: SwitchSoundProfile[] = [
  {
    id: 'silent-linear',
    name: '저소음 리니어',
    shortName: '저소음',
    englishTag: 'Silent Linear',
    mechanism: 'linear',
    mechanismLabel: '리니어 (무걸림)',
    soundKeyword: '서걱 · 극저소음',
    summary: '실리콘 댐퍼 또는 탄성 슬릿으로 바닥·상부 타격음을 억제한 사무실 생존형',
    soundCharacter: '고주파 충격음이 거의 없고, 낮고 포근하게 눌리는 정숙한 댐퍼 소리',
    examples: ['오테무 저소음 피치 V3', '하이무 저소음 바다소금', '체리 MX2A 저소음 적축'],
    volumeLevel: 1,
    pitchLevel: 2,
    feedbackLevel: 1,
    accentClass: 'emerald',
    params: {
      gain: 0.34,
      bodyFreq: 310,
      bodyDrop: 0.62,
      bodyQ: 1.1,
      decayMs: 24,
      attackFreq: 780,
      attackGain: 0.22,
      subGain: 0.32,
      dampCutoff: 1150,
      actuationGain: 0,
      actuationFreq: 1000,
      actuationLeadMs: 0,
      upstrokeRatio: 0.42,
      upstrokePitchMul: 1.18,
      upstrokeClick: false,
    },
  },
  {
    id: 'thocky-linear',
    name: '로우피치 · 톡키 리니어',
    shortName: '보글 · 로우',
    englishTag: 'Thocky / Deep',
    mechanism: 'linear',
    mechanismLabel: '리니어 (무걸림)',
    soundKeyword: '묵직 · 로우톤',
    summary: '나일론 하우징·깊은 울림이 만들어내는 차분하고 묵직한 중저음 타건음',
    soundCharacter: '자극적인 고음 없이 바닥 울림이 두툼하게 깔리는 따뜻한 초콜릿·돌소리',
    examples: ['게이트론 오일킹', 'Keygeek Y3', 'LEOBOG 경해축'],
    volumeLevel: 3,
    pitchLevel: 1,
    feedbackLevel: 1,
    accentClass: 'indigo',
    params: {
      gain: 0.88,
      bodyFreq: 420,
      bodyDrop: 0.52,
      bodyQ: 2.3,
      decayMs: 42,
      attackFreq: 1350,
      attackGain: 0.55,
      subGain: 0.95,
      dampCutoff: 2400,
      actuationGain: 0,
      actuationFreq: 1000,
      actuationLeadMs: 0,
      upstrokeRatio: 0.48,
      upstrokePitchMul: 1.24,
      upstrokeClick: false,
    },
  },
  {
    id: 'creamy-linear',
    name: '크리미 · 마블리 리니어',
    shortName: '크리미 · 보글',
    englishTag: 'Creamy / Marbly',
    mechanism: 'linear',
    mechanismLabel: '리니어 (무걸림)',
    soundKeyword: '조약돌 · 보글보글',
    summary: '공장 윤활과 PE 폼 조합에서 두드러지는 동글동글하고 부드러운 중음역 팝',
    soundCharacter: '날카롭지 않으면서도 중음대가 또렷하게 튀어 오르는 조약돌·비눗방울 느낌',
    examples: ['카일 코코아축', 'Akko V3 크림 옐로우 Pro', 'LEOBOG 세이야축', 'KTT 강백축'],
    volumeLevel: 3,
    pitchLevel: 3,
    feedbackLevel: 1,
    accentClass: 'amber',
    params: {
      gain: 0.86,
      bodyFreq: 860,
      bodyDrop: 0.58,
      bodyQ: 3.4,
      decayMs: 36,
      attackFreq: 2150,
      attackGain: 0.68,
      subGain: 0.58,
      dampCutoff: 3800,
      actuationGain: 0,
      actuationFreq: 1200,
      actuationLeadMs: 0,
      upstrokeRatio: 0.54,
      upstrokePitchMul: 1.28,
      upstrokeClick: false,
    },
  },
  {
    id: 'clacky-linear',
    name: '하이피치 · 클래키 롱폴',
    shortName: '도각 · 하이',
    englishTag: 'Clacky / Long-pole',
    mechanism: 'linear',
    mechanismLabel: '리니어 (롱폴)',
    soundKeyword: '도각 · 경쾌함',
    summary: '길어진 중심 기둥(3.3～3.6mm)이 바닥을 빠르고 단단하게 때리는 청량한 타건음',
    soundCharacter: '잔향이 짧고 어택이 선명해 마작패나 빗방울이 부딪치는 듯한 또렷한 하이톤',
    examples: ['HMX 바이올렛축', 'HMX 치즈축', '체리 MX 블랙 하이퍼글라이드'],
    volumeLevel: 4,
    pitchLevel: 4,
    feedbackLevel: 2,
    accentClass: 'cyan',
    params: {
      gain: 0.92,
      bodyFreq: 1580,
      bodyDrop: 0.66,
      bodyQ: 2.8,
      decayMs: 26,
      attackFreq: 3500,
      attackGain: 1.05,
      subGain: 0.34,
      dampCutoff: 6800,
      actuationGain: 0,
      actuationFreq: 1600,
      actuationLeadMs: 0,
      upstrokeRatio: 0.62,
      upstrokePitchMul: 1.32,
      upstrokeClick: false,
    },
  },
  {
    id: 'tactile-bump',
    name: '택타일 (넌클릭)',
    shortName: '택타일',
    englishTag: 'Tactile Bump',
    mechanism: 'tactile',
    mechanismLabel: '택타일 (걸림감)',
    soundKeyword: '도독 · 쫀득한 걸림',
    summary: '딸깍이는 클릭 부품 없이 접점 부위의 둥근 언덕을 넘으며 손끝 구분감을 전달',
    soundCharacter: '바닥을 치기 직전 톡 걸리는 작은 팝 음과 묵직한 바닥음이 2박자로 이어짐',
    examples: ['체리 MX 갈축', 'Akko V3 크림 블루 Pro', 'Boba U4T', '홀리 판다'],
    volumeLevel: 3,
    pitchLevel: 3,
    feedbackLevel: 3,
    accentClass: 'orange',
    params: {
      gain: 0.9,
      bodyFreq: 690,
      bodyDrop: 0.56,
      bodyQ: 2.5,
      decayMs: 36,
      attackFreq: 2050,
      attackGain: 0.72,
      subGain: 0.66,
      dampCutoff: 4200,
      actuationGain: 0.55,
      actuationFreq: 1380,
      actuationLeadMs: 17,
      upstrokeRatio: 0.58,
      upstrokePitchMul: 1.3,
      upstrokeClick: false,
    },
  },
  {
    id: 'clicky-jacket',
    name: '클릭 · 클릭 재킷 (정통 청축)',
    shortName: '청축 (재킷)',
    englishTag: 'Click Jacket',
    mechanism: 'clicky',
    mechanismLabel: '클릭 (1회 찰칵)',
    soundKeyword: '찰칵 · 카랑카랑',
    summary: '스템 하단 플라스틱 슬라이더(클릭 재킷)가 내려칠 때 부딪히며 내는 전통 청축 사운드',
    soundCharacter: '누를 때 4kHz 대역의 날카로운 찰칵 소리가 터지고 다소 거친 플라스틱 울림이 뒤따름',
    examples: ['체리 MX 청축', '오테무 청축', '게이트론 청축'],
    volumeLevel: 5,
    pitchLevel: 5,
    feedbackLevel: 4,
    accentClass: 'sky',
    params: {
      gain: 0.96,
      bodyFreq: 1180,
      bodyDrop: 0.62,
      bodyQ: 2.1,
      decayMs: 32,
      attackFreq: 3100,
      attackGain: 0.88,
      subGain: 0.42,
      dampCutoff: 8800,
      actuationGain: 1.12,
      actuationFreq: 4350,
      actuationLeadMs: 14,
      upstrokeRatio: 0.56,
      upstrokePitchMul: 1.35,
      upstrokeClick: false,
    },
  },
  {
    id: 'clicky-bar',
    name: '클릭 · 클릭바 (이중 찰칵)',
    shortName: '클릭바',
    englishTag: 'Click Bar',
    mechanism: 'clicky',
    mechanismLabel: '클릭 (왕복 2회 찰칵)',
    soundKeyword: '딸깍-딸깍 · 볼펜 노크',
    summary: '내부 금속 와이어(클릭바)를 튕겨 누를 때와 뗄 때 모두 깔끔한 금속성 클릭을 발생',
    soundCharacter: '청축보다 더 맑고 날렵한 볼펜 딸깍 소리가 다운스트로크와 업스트로크에 두 번 울림',
    examples: ['카일 박스 백축 V2', '카일 박스 제이드', '카일 박스 네이비'],
    volumeLevel: 5,
    pitchLevel: 5,
    feedbackLevel: 5,
    accentClass: 'rose',
    params: {
      gain: 0.98,
      bodyFreq: 1320,
      bodyDrop: 0.64,
      bodyQ: 2.5,
      decayMs: 28,
      attackFreq: 3600,
      attackGain: 0.9,
      subGain: 0.44,
      dampCutoff: 9600,
      actuationGain: 1.25,
      actuationFreq: 5250,
      actuationLeadMs: 12,
      upstrokeRatio: 0.66,
      upstrokePitchMul: 1.38,
      upstrokeClick: true,
    },
  },
];

export const SWITCH_PROFILE_MAP: Record<SwitchSoundProfileId, SwitchSoundProfile> =
  SWITCH_SOUND_PROFILES.reduce(
    (acc, profile) => {
      acc[profile.id] = profile;
      return acc;
    },
    {} as Record<SwitchSoundProfileId, SwitchSoundProfile>
  );

export interface PlayKeyOptions {
  /** Override acoustic parameters (used by live tuner) */
  paramsOverride?: Partial<SwitchAcousticParams>;
  /** Housing modifier preset */
  housing?: HousingModifierId;
  /** Master user volume (0 ~ 1) */
  masterVolume?: number;
  /** Spacebar sounds deeper and slightly louder */
  isSpacebar?: boolean;
  /** Play only downstroke, only upstroke, or complete press+release */
  phase?: 'full' | 'down' | 'up';
  /** Delay before upstroke when phase === 'full' (ms) */
  holdMs?: number;
}

class SwitchSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private externalBuffers = new Map<string, AudioBuffer>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.08, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Pre-generate 0.5s white noise buffer reused across all impacts
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.5);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private jitter(amount: number): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  private resolveParams(
    profileId: SwitchSoundProfileId,
    options: PlayKeyOptions
  ): { profile: SwitchSoundProfile; p: SwitchAcousticParams } {
    const profile = SWITCH_PROFILE_MAP[profileId] || SWITCH_SOUND_PROFILES[0];
    const base = { ...profile.params, ...(options.paramsOverride || {}) };
    const mod = HOUSING_MODIFIERS[options.housing || 'standard'];
    const spaceMul = options.isSpacebar ? 0.74 : 1.0;

    return {
      profile,
      p: {
        ...base,
        gain: base.gain * (options.isSpacebar ? 1.12 : 1.0),
        bodyFreq: Math.max(120, base.bodyFreq * mod.bodyFreqMul * spaceMul),
        attackFreq: Math.max(350, base.attackFreq * mod.attackFreqMul * (options.isSpacebar ? 0.86 : 1.0)),
        bodyQ: Math.max(0.6, base.bodyQ * mod.bodyQMul),
        subGain: base.subGain * mod.subMul * (options.isSpacebar ? 1.3 : 1.0),
        decayMs: base.decayMs * mod.decayMul * (options.isSpacebar ? 1.28 : 1.0),
        dampCutoff: Math.min(14000, Math.max(500, base.dampCutoff * mod.dampMul)),
      },
    };
  }

  private scheduleNoiseBurst(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    durationSec: number,
    peakGain: number,
    filterType: BiquadFilterType,
    freq: number,
    q: number
  ) {
    if (!this.noiseBuffer || peakGain <= 0.001) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.0012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.006, durationSec));

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    // Random offset into pre-generated noise buffer so consecutive hits differ naturally
    const maxOffset = Math.max(0.01, this.noiseBuffer.duration - durationSec - 0.02);
    const offset = Math.random() * maxOffset;
    src.start(startTime, offset, durationSec + 0.01);
  }

  private scheduleToneTransient(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    durationSec: number,
    peakGain: number,
    startFreq: number,
    endFreq: number,
    oscType: OscillatorType = 'triangle'
  ) {
    if (peakGain <= 0.001) return;

    const osc = ctx.createOscillator();
    osc.type = oscType;
    osc.frequency.setValueAtTime(Math.max(40, startFreq), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), startTime + durationSec);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.001);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.006, durationSec));

    osc.connect(env);
    env.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.008);
  }

  private triggerActuation(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    p: SwitchAcousticParams,
    isClicky: boolean,
    isUpstroke = false
  ) {
    if (p.actuationGain <= 0.001) return;

    const pitchJit = this.jitter(0.04);
    const volScale = (isUpstroke ? 0.72 : 1.0) * p.actuationGain * this.jitter(0.06);

    if (isClicky) {
      // Crisp high-frequency metallic/plastic snap
      const clickFreq = p.actuationFreq * (isUpstroke ? 1.08 : 1.0) * pitchJit;
      this.scheduleNoiseBurst(ctx, dest, startTime, 0.008, volScale * 0.85, 'bandpass', clickFreq, 4.2);
      // Tiny sharp transient spike
      this.scheduleToneTransient(
        ctx,
        dest,
        startTime,
        0.007,
        volScale * 0.42,
        clickFreq * 0.92,
        clickFreq * 0.45,
        'triangle'
      );
      if (!isUpstroke && !p.upstrokeClick) {
        // Click-jacket secondary plastic rattle (~3ms later)
        this.scheduleNoiseBurst(
          ctx,
          dest,
          startTime + 0.0032,
          0.009,
          volScale * 0.32,
          'bandpass',
          clickFreq * 0.62,
          2.6
        );
      }
    } else {
      // Tactile leaf bump: rounded mid-frequency pop before bottom-out
      const bumpFreq = p.actuationFreq * pitchJit;
      this.scheduleNoiseBurst(ctx, dest, startTime, 0.014, volScale * 0.46, 'bandpass', bumpFreq, 2.4);
      this.scheduleToneTransient(
        ctx,
        dest,
        startTime,
        0.015,
        volScale * 0.34,
        bumpFreq * 0.55,
        bumpFreq * 0.28,
        'sine'
      );
    }
  }

  private triggerBottomOut(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    p: SwitchAcousticParams
  ) {
    const pitchJit = this.jitter(0.05);
    const velJit = this.jitter(0.08);
    const decaySec = (p.decayMs / 1000) * this.jitter(0.06);

    // 1) Cavity resonance noise formant (gives Thocky / Marbly / Clacky vocal character)
    this.scheduleNoiseBurst(
      ctx,
      dest,
      startTime,
      decaySec * 1.15,
      0.78 * velJit,
      'bandpass',
      p.bodyFreq * pitchJit,
      p.bodyQ
    );

    // 2) Resonant housing body pitch-drop
    this.scheduleToneTransient(
      ctx,
      dest,
      startTime,
      decaySec * 0.92,
      0.48 * velJit,
      p.bodyFreq * 0.72 * pitchJit,
      p.bodyFreq * 0.72 * p.bodyDrop * pitchJit,
      p.bodyFreq > 1100 ? 'triangle' : 'sine'
    );

    // 3) Stem pole impact attack transient
    this.scheduleNoiseBurst(
      ctx,
      dest,
      startTime,
      Math.min(0.016, decaySec * 0.42),
      p.attackGain * 0.68 * velJit,
      'bandpass',
      p.attackFreq * pitchJit,
      1.7
    );

    // 4) Low-end desk / plate sub-thump
    if (p.subGain > 0.01) {
      this.scheduleToneTransient(
        ctx,
        dest,
        startTime,
        Math.max(0.022, decaySec * 0.9),
        p.subGain * 0.52 * velJit,
        165 * pitchJit,
        68 * pitchJit,
        'sine'
      );
    }
  }

  private triggerUpstroke(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    p: SwitchAcousticParams
  ) {
    const pitchJit = this.jitter(0.05);
    const velJit = this.jitter(0.08);
    const upGain = p.upstrokeRatio * velJit;
    const upFreq = p.bodyFreq * p.upstrokePitchMul * pitchJit;
    const upDecay = Math.max(0.012, (p.decayMs / 1000) * 0.58);

    // Top-housing return tap
    this.scheduleNoiseBurst(ctx, dest, startTime, upDecay, upGain * 0.55, 'bandpass', upFreq, Math.max(1.4, p.bodyQ * 0.85));
    this.scheduleToneTransient(
      ctx,
      dest,
      startTime,
      upDecay * 0.8,
      upGain * 0.24,
      upFreq * 0.75,
      upFreq * 0.48,
      'triangle'
    );

    // Click-bar switches click sharply again on key release
    if (p.upstrokeClick) {
      this.triggerActuation(ctx, dest, startTime + 0.002, p, true, true);
    }
  }

  public async playKey(
    profileId: SwitchSoundProfileId,
    options: PlayKeyOptions = {}
  ): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor || !this.masterGain) return;

    const { profile, p } = this.resolveParams(profileId, options);
    const userVol = options.masterVolume ?? 0.85;
    this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1.2, userVol)), ctx.currentTime, 0.008);

    // Optional external audio override (e.g., Cloudinary MP3/WAV if configured later)
    if (profile.audioUrl && options.phase !== 'up') {
      const played = await this.playExternalBuffer(ctx, profile.audioUrl, p.gain);
      if (played) return;
    }

    const now = ctx.currentTime + 0.004;

    // Per-key voice chain with profile gain + dampening lowpass ceiling
    const voiceLowpass = ctx.createBiquadFilter();
    voiceLowpass.type = 'lowpass';
    voiceLowpass.frequency.setValueAtTime(p.dampCutoff, now);
    voiceLowpass.Q.setValueAtTime(0.7, now);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(p.gain, now);

    voiceLowpass.connect(voiceGain);
    voiceGain.connect(this.compressor);

    const phase = options.phase || 'full';
    const isClicky = profile.mechanism === 'clicky';
    const leadSec = p.actuationGain > 0.001 ? p.actuationLeadMs / 1000 : 0;

    if (phase === 'down' || phase === 'full') {
      if (p.actuationGain > 0.001) {
        this.triggerActuation(ctx, voiceLowpass, now, p, isClicky, false);
      }
      this.triggerBottomOut(ctx, voiceLowpass, now + leadSec, p);
    }

    if (phase === 'up') {
      this.triggerUpstroke(ctx, voiceLowpass, now, p);
    } else if (phase === 'full') {
      const holdSec = ((options.holdMs ?? 66) / 1000) * this.jitter(0.12);
      this.triggerUpstroke(ctx, voiceLowpass, now + leadSec + holdSec, p);
    }
  }

  private async playExternalBuffer(
    ctx: AudioContext,
    url: string,
    gainLevel: number
  ): Promise<boolean> {
    if (!this.compressor) return false;
    try {
      let buf = this.externalBuffers.get(url);
      if (!buf) {
        const res = await fetch(url);
        if (!res.ok) return false;
        const arr = await res.arrayBuffer();
        buf = await ctx.decodeAudioData(arr);
        this.externalBuffers.set(url, buf);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.setValueAtTime(this.jitter(0.03), ctx.currentTime);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainLevel, ctx.currentTime);
      src.connect(g);
      g.connect(this.compressor);
      src.start();
      return true;
    } catch {
      return false;
    }
  }
}

export const switchSoundEngine = new SwitchSoundEngine();
