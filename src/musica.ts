const PASSO = 0.24;

const MELODIA = [
  659.25, 783.99, 880, 783.99, 659.25, 0, 523.25, 0,
  587.33, 698.46, 783.99, 698.46, 587.33, 0, 493.88, 0,
  523.25, 659.25, 783.99, 659.25, 1046.5, 0, 880, 783.99,
  659.25, 587.33, 523.25, 0, 523.25, 0, 0, 0,
];

const BAIXO = [
  130.81, 0, 196, 0, 130.81, 0, 196, 0,
  98, 0, 146.83, 0, 98, 0, 146.83, 0,
  174.61, 0, 130.81, 0, 174.61, 0, 130.81, 0,
  130.81, 0, 196, 0, 130.81, 0, 0, 0,
];

export function criarMusica() {
  let ctx: AudioContext | null = null;
  let intervalo: ReturnType<typeof setInterval> | null = null;
  let proximoTempo = 0;
  let passo = 0;
  let ligada = false;

  function tocarNota(freq: number, dur: number, tipo: OscillatorType, volume: number, quando: number) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = freq;
    ganho.gain.setValueAtTime(volume, quando);
    ganho.gain.exponentialRampToValueAtTime(0.001, quando + dur);
    osc.connect(ganho);
    ganho.connect(ctx.destination);
    osc.start(quando);
    osc.stop(quando + dur);
  }

  function agendar() {
    if (!ctx) return;
    while (proximoTempo < ctx.currentTime + 0.4) {
      const m = MELODIA[passo % MELODIA.length];
      if (m > 0) tocarNota(m, PASSO * 0.9, "triangle", 0.06, proximoTempo);
      const b = BAIXO[passo % BAIXO.length];
      if (b > 0) tocarNota(b, PASSO * 1.8, "square", 0.025, proximoTempo);
      proximoTempo += PASSO;
      passo += 1;
    }
  }

  function ligar() {
    if (!ctx) ctx = new AudioContext();
    void ctx.resume();
    proximoTempo = ctx.currentTime + 0.1;
    passo = 0;
    agendar();
    intervalo = setInterval(agendar, 150);
    ligada = true;
  }

  function desligar() {
    if (intervalo) clearInterval(intervalo);
    intervalo = null;
    if (ctx) void ctx.suspend();
    ligada = false;
  }

  return {
    alternar(): boolean {
      if (ligada) desligar();
      else ligar();
      return ligada;
    },
    parar() {
      if (ligada) desligar();
      if (ctx) void ctx.close();
      ctx = null;
    },
  };
}
