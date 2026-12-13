import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { criarMusica } from "./musica";

/* ============================== DADOS ============================== */

type Raridade = "comum" | "raro" | "epico" | "lendario";

type Criatura = {
  id: string;
  nome: string;
  emoji: string;
  elemento: "fogo" | "agua" | "planta" | "raio" | "sombra" | "luz" | "gelo" | "terra";
  raridade: Raridade;
  cor: string;
  peso: number; // chance de aparecer
  captura: number; // chance base de captura
  poder: number;
};

const RARIDADE_META: Record<Raridade, { label: string; cor: string; anel: string; brilho: string }> = {
  comum: { label: "Comum", cor: "text-slate-200", anel: "ring-slate-400/60", brilho: "from-slate-500/30" },
  raro: { label: "Raro", cor: "text-sky-300", anel: "ring-sky-400/70", brilho: "from-sky-500/30" },
  epico: { label: "Épico", cor: "text-fuchsia-300", anel: "ring-fuchsia-400/70", brilho: "from-fuchsia-500/30" },
  lendario: { label: "Lendário", cor: "text-amber-300", anel: "ring-amber-400/80", brilho: "from-amber-500/40" },
};

const CRIATURAS: Criatura[] = [
  { id: "flamiguito", nome: "Flamiguito", emoji: "🦎", elemento: "fogo", raridade: "comum", cor: "from-orange-500 to-red-600", peso: 22, captura: 0.8, poder: 3 },
  { id: "bolhinho", nome: "Bolhinho", emoji: "🐠", elemento: "agua", raridade: "comum", cor: "from-cyan-500 to-blue-600", peso: 22, captura: 0.8, poder: 3 },
  { id: "folhito", nome: "Folhito", emoji: "🌱", elemento: "planta", raridade: "comum", cor: "from-lime-500 to-green-600", peso: 22, captura: 0.8, poder: 3 },
  { id: "spark", nome: "Sparkinho", emoji: "⚡", elemento: "raio", raridade: "comum", cor: "from-yellow-400 to-amber-500", peso: 18, captura: 0.7, poder: 4 },
  { id: "cascotelo", nome: "Cascotelo", emoji: "🐢", elemento: "agua", raridade: "raro", cor: "from-teal-500 to-cyan-700", peso: 8, captura: 0.5, poder: 7 },
  { id: "vulpetra", nome: "Vulpetra", emoji: "🦊", elemento: "fogo", raridade: "raro", cor: "from-rose-500 to-orange-600", peso: 6, captura: 0.45, poder: 9 },
  { id: "florbela", nome: "Florbela", emoji: "🌸", elemento: "planta", raridade: "raro", cor: "from-pink-400 to-emerald-600", peso: 6, captura: 0.45, poder: 8 },
  { id: "umbragato", nome: "Umbragato", emoji: "🐈‍⬛", elemento: "sombra", raridade: "epico", cor: "from-violet-600 to-slate-900", peso: 3, captura: 0.3, poder: 15 },
  { id: "dragodourado", nome: "Dragodourado", emoji: "🐲", elemento: "raio", raridade: "epico", cor: "from-amber-400 to-yellow-600", peso: 2, captura: 0.25, poder: 18 },
  { id: "fenixreal", nome: "Fênix Real", emoji: "🔥", elemento: "fogo", raridade: "lendario", cor: "from-orange-300 via-red-500 to-amber-300", peso: 0.8, captura: 0.12, poder: 30 },
  { id: "leviata", nome: "Leviatãzinho", emoji: "🐙", elemento: "agua", raridade: "lendario", cor: "from-indigo-400 via-blue-600 to-cyan-300", peso: 0.6, captura: 0.1, poder: 32 },
  { id: "esquilinho", nome: "Esquilinho", emoji: "🐿️", elemento: "raio", raridade: "comum", cor: "from-amber-300 to-orange-500", peso: 18, captura: 0.75, poder: 3 },
  { id: "cogumelin", nome: "Cogumelin", emoji: "🍄", elemento: "planta", raridade: "comum", cor: "from-red-400 to-amber-600", peso: 18, captura: 0.75, poder: 4 },
  { id: "corujato", nome: "Corujato", emoji: "🦉", elemento: "sombra", raridade: "raro", cor: "from-slate-500 to-violet-800", peso: 5, captura: 0.45, poder: 9 },
  { id: "borboelina", nome: "Borboelina", emoji: "🦋", elemento: "planta", raridade: "raro", cor: "from-sky-300 to-fuchsia-400", peso: 5, captura: 0.45, poder: 8 },
  { id: "rexinho", nome: "Rexinho", emoji: "🦖", elemento: "fogo", raridade: "epico", cor: "from-lime-500 to-emerald-800", peso: 1.8, captura: 0.22, poder: 20 },
  { id: "unicornia", nome: "Unicornia", emoji: "🦄", elemento: "luz", raridade: "lendario", cor: "from-pink-300 via-fuchsia-400 to-sky-300", peso: 0.5, captura: 0.08, poder: 40 },
  { id: "abelinha", nome: "Abelinha", emoji: "🐝", elemento: "planta", raridade: "comum", cor: "from-yellow-300 to-amber-500", peso: 18, captura: 0.78, poder: 3 },
  { id: "gelinho", nome: "Gelinho", emoji: "🐧", elemento: "gelo", raridade: "comum", cor: "from-sky-200 to-blue-500", peso: 18, captura: 0.75, poder: 4 },
  { id: "espinhudo", nome: "Espinhudo", emoji: "🦔", elemento: "terra", raridade: "comum", cor: "from-amber-500 to-stone-700", peso: 16, captura: 0.75, poder: 4 },
  { id: "lentilha", nome: "Lentilha", emoji: "🐌", elemento: "terra", raridade: "comum", cor: "from-lime-300 to-amber-700", peso: 16, captura: 0.8, poder: 2 },
  { id: "morcegato", nome: "Morcegato", emoji: "🦇", elemento: "sombra", raridade: "comum", cor: "from-slate-600 to-purple-900", peso: 14, captura: 0.7, poder: 4 },
  { id: "infladinho", nome: "Infladinho", emoji: "🐡", elemento: "agua", raridade: "comum", cor: "from-orange-300 to-yellow-500", peso: 14, captura: 0.72, poder: 3 },
  { id: "nuvelino", nome: "Nuvelino", emoji: "🐑", elemento: "luz", raridade: "comum", cor: "from-white to-sky-200", peso: 14, captura: 0.7, poder: 4 },
  { id: "lupolunar", nome: "Lupolunar", emoji: "🐺", elemento: "sombra", raridade: "raro", cor: "from-indigo-500 to-slate-900", peso: 3.5, captura: 0.4, poder: 10 },
  { id: "tubarito", nome: "Tubarito", emoji: "🦈", elemento: "agua", raridade: "raro", cor: "from-slate-400 to-blue-800", peso: 3.5, captura: 0.4, poder: 11 },
  { id: "ursopolar", nome: "Ursopolar", emoji: "🐻‍❄️", elemento: "gelo", raridade: "raro", cor: "from-cyan-200 to-indigo-500", peso: 3.5, captura: 0.42, poder: 10 },
  { id: "pennaco", nome: "Pennaço", emoji: "🦅", elemento: "raio", raridade: "raro", cor: "from-amber-400 to-yellow-700", peso: 3, captura: 0.38, poder: 11 },
  { id: "peconhito", nome: "Peçonhito", emoji: "🦂", elemento: "sombra", raridade: "epico", cor: "from-orange-700 to-slate-900", peso: 1.2, captura: 0.2, poder: 21 },
  { id: "mamutel", nome: "Mamutel", emoji: "🦣", elemento: "terra", raridade: "epico", cor: "from-stone-400 to-amber-800", peso: 1.2, captura: 0.2, poder: 22 },
  { id: "glacius", nome: "Glacius", emoji: "🧊", elemento: "gelo", raridade: "epico", cor: "from-cyan-300 to-blue-700", peso: 1.2, captura: 0.2, poder: 21 },
  { id: "irisfina", nome: "Irisfina", emoji: "🌈", elemento: "luz", raridade: "lendario", cor: "from-rose-300 via-yellow-300 to-emerald-300", peso: 0.4, captura: 0.07, poder: 35 },
];

type Forma = { nome: string; emoji: string };

const EVOLUCOES: Record<string, Forma[]> = {
  flamiguito: [{ nome: "Flamigato", emoji: "🐆" }, { nome: "Flamitano", emoji: "🐉" }],
  bolhinho: [{ nome: "Bolhalhão", emoji: "🐟" }, { nome: "Tsunamik", emoji: "🐳" }],
  folhito: [{ nome: "Folhão", emoji: "🌿" }, { nome: "Selvatik", emoji: "🌳" }],
  spark: [{ nome: "Sparkão", emoji: "🌩️" }, { nome: "Trovzik", emoji: "💥" }],
  esquilinho: [{ nome: "Esquilastro", emoji: "🐿️" }, { nome: "Esquilorde", emoji: "🐿️" }],
  cogumelin: [{ nome: "Cogumbão", emoji: "🍄" }, { nome: "Cogumaxo", emoji: "🍄" }],
  abelinha: [{ nome: "Abelhana", emoji: "🐝" }, { nome: "Rainha Bel", emoji: "🐝" }],
  gelinho: [{ nome: "Gelão", emoji: "🐧" }, { nome: "Pinguimperador", emoji: "🐧" }],
  espinhudo: [{ nome: "Porcospino", emoji: "🦔" }, { nome: "Espinhark", emoji: "🦔" }],
  lentilha: [{ nome: "Lenturbo", emoji: "🐌" }, { nome: "Lentorbol", emoji: "🐌" }],
  morcegato: [{ nome: "Morcegão", emoji: "🦇" }, { nome: "Morcegosso", emoji: "🦇" }],
  infladinho: [{ nome: "Infladão", emoji: "🐡" }, { nome: "Esferón", emoji: "🐡" }],
  nuvelino: [{ nome: "Nuvelão", emoji: "☁️" }, { nome: "Stratoluz", emoji: "☁️" }],
  cascotelo: [{ nome: "Cascotelão", emoji: "🐢" }, { nome: "Tartarugo", emoji: "🐢" }],
  vulpetra: [{ nome: "Vulpetron", emoji: "🦊" }, { nome: "Vulpestral", emoji: "🦊" }],
  florbela: [{ nome: "Florbelezza", emoji: "🌺" }, { nome: "Florbelastra", emoji: "🌼" }],
  corujato: [{ nome: "Corujaço", emoji: "🦉" }, { nome: "Corujion", emoji: "🦉" }],
  borboelina: [{ nome: "Borboelona", emoji: "🦋" }, { nome: "Borboefina", emoji: "🦋" }],
  tubarito: [{ nome: "Tubarilho", emoji: "🦈" }, { nome: "Tubarreal", emoji: "🦈" }],
  lupolunar: [{ nome: "Lupolua", emoji: "🐺" }, { nome: "Luplunário", emoji: "🐺" }],
  ursopolar: [{ nome: "Ursopolaro", emoji: "🐻‍❄️" }, { nome: "Ursogelo", emoji: "🐻‍❄️" }],
  pennaco: [{ nome: "Pennaré", emoji: "🦅" }, { nome: "Pennaxil", emoji: "🦅" }],
  umbragato: [{ nome: "Umbragatão", emoji: "🐈‍⬛" }, { nome: "Umbralex", emoji: "🐈‍⬛" }],
  peconhito: [{ nome: "Peçonhoto", emoji: "🦂" }, { nome: "Peçonhantor", emoji: "🦂" }],
  rexinho: [{ nome: "Rexão", emoji: "🦖" }, { nome: "Rexotirano", emoji: "🦖" }],
  mamutel: [{ nome: "Mamutão", emoji: "🦣" }, { nome: "Mamutitan", emoji: "🦣" }],
  glacius: [{ nome: "Glaciar", emoji: "🧊" }, { nome: "Glacimax", emoji: "🧊" }],
  dragodourado: [{ nome: "Dragoriano", emoji: "🐲" }, { nome: "Dragotron", emoji: "🐲" }],
  fenixreal: [{ nome: "Fênix Solar", emoji: "🔥" }, { nome: "Fênix Eterna", emoji: "🕊️" }],
  leviata: [{ nome: "Leviatão", emoji: "🐙" }, { nome: "Leviatã Absoluto", emoji: "🐙" }],
  unicornia: [{ nome: "Alicornia", emoji: "🦄" }, { nome: "Unicornia Celeste", emoji: "🦄" }],
  irisfina: [{ nome: "Irisfina Dourada", emoji: "🌈" }, { nome: "Irisfina Eterna", emoji: "🌈" }],
};

const PODER_POR_ESTAGIO = [1, 2.5, 6];

type Predio = {
  id: string;
  nome: string;
  emoji: string;
  custo: number;
  desc: string;
  max: number;
};

const PREDIOS: Predio[] = [
  { id: "abrigo", nome: "Abrigo", emoji: "⛺", custo: 25, desc: "+1 orbe de captura a cada exploração", max: 3 },
  { id: "fonte", nome: "Fonte de Cristais", emoji: "💎", custo: 40, desc: "+1 cristal por segundo", max: 5 },
  { id: "arena", nome: "Arena", emoji: "🏟️", custo: 60, desc: "+8% de chance de captura", max: 3 },
  { id: "escudo", nome: "Escudo da Base", emoji: "🛡️", custo: 45, desc: "Cada escudo bloqueia metade do roubo de cristais", max: 2 },
  { id: "torre", nome: "Torre de Vigia", emoji: "🗼", custo: 90, desc: "+15% de chance de raros", max: 2 },
  { id: "santuario", nome: "Santuário", emoji: "⛩️", custo: 150, desc: "Dobra o poder da sua base", max: 1 },
];

type Vilao = {
  id: string;
  nome: string;
  emoji: string;
  poder: number;
  recompensa: number;
  citacao: string;
};

const VILOES: Vilao[] = [
  { id: "ratinho", nome: "Ratinho Ladrão", emoji: "🐀", poder: 12, recompensa: 40, citacao: "Hehe! Vim roubar os cristais da sua base!" },
  { id: "bruxa", nome: "Bruxa do Cipoal", emoji: "🧙‍♀️", poder: 35, recompensa: 80, citacao: "Ninguém captura criaturinhas no MEU bosque!" },
  { id: "rei", nome: "Rei das Sombras", emoji: "😈", poder: 70, recompensa: 150, citacao: "Sua base e seus guardiões serão meus!" },
];

type Estado = {
  cristais: number;
  orbes: number;
  colecao: Record<string, number>;
  construidos: Record<string, number>;
  exploracoes: number;
  viloisDerrotados: number;
  sequestrada: string | null;
  estagios: Record<string, number>;
  ultimoDia: string;
};

const ESTADO_INICIAL: Estado = {
  cristais: 15,
  orbes: 5,
  colecao: {},
  construidos: {},
  exploracoes: 0,
  viloisDerrotados: 0,
  sequestrada: null,
  estagios: {},
  ultimoDia: "",
};

const ORBES_DIARIOS = 10;

/* ============================== HELPERS ============================== */

function carregar(): Estado {
  try {
    const raw = localStorage.getItem("poketina-v1");
    if (raw) return { ...ESTADO_INICIAL, ...JSON.parse(raw) };
  } catch {}
  return ESTADO_INICIAL;
}

function formaDe(c: Criatura, estagio: number) {
  const formas = EVOLUCOES[c.id];
  const forma = estagio > 0 && formas ? formas[estagio - 1] : null;
  return {
    nome: forma?.nome ?? c.nome,
    emoji: forma?.emoji ?? c.emoji,
    poder: Math.round(c.poder * (PODER_POR_ESTAGIO[estagio] ?? 1)),
  };
}

function sortear(bonusRaro: number): Criatura {
  const pesos = CRIATURAS.map((c) =>
    c.raridade === "comum" ? c.peso : c.peso * (1 + bonusRaro),
  );
  const total = pesos.reduce((s, p) => s + p, 0);
  let r = Math.random() * total;
  for (let i = 0; i < CRIATURAS.length; i++) {
    r -= pesos[i];
    if (r <= 0) return CRIATURAS[i];
  }
  return CRIATURAS[0];
}

/* ============================== COMPONENTES ============================== */

function CartaoCriatura({
  c,
  count,
  estagio = 0,
  onEvoluir,
}: {
  c: Criatura;
  count?: number;
  estagio?: number;
  onEvoluir?: () => void;
}) {
  const meta = RARIDADE_META[c.raridade];
  const forma = formaDe(c, estagio);
  const podeEvoluir =
    onEvoluir != null && (count ?? 0) >= 3 && (EVOLUCOES[c.id]?.length ?? 0) > estagio;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.cor} p-3 ring-2 ${meta.anel} shadow-lg`}
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${meta.brilho} to-transparent`} />
      <div className="relative flex flex-col items-center gap-1">
        <motion.span
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className="text-4xl drop-shadow-md"
        >
          {forma.emoji}
        </motion.span>
        <span className="text-sm font-bold text-white drop-shadow">{forma.nome}</span>
        <span className={`text-[10px] font-semibold uppercase tracking-wide ${meta.cor}`}>{meta.label}</span>
        <span className="text-[10px] text-white/85">⚡ Poder {forma.poder}</span>
        {count != null && count > 1 && (
          <span className="absolute right-1 top-1 rounded-full bg-black/40 px-1.5 py-0.5 text-[10px] font-bold text-white">
            x{count}
          </span>
        )}
        {podeEvoluir && onEvoluir && (
          <button
            onClick={onEvoluir}
            className="mt-1 w-full rounded-lg bg-white/30 py-1 text-[10px] font-extrabold text-white shadow active:scale-95"
          >
            ✨ Evoluir (usa 2)
          </button>
        )}
      </div>
    </motion.div>
  );
}

function CartaoFantasma({ sequestrado }: { sequestrado?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-3 ${sequestrado ? "border-rose-400/60 text-rose-300" : "border-white/15 text-white/25"}`}>
      <span className="text-3xl">{sequestrado ? "😈" : "❓"}</span>
      <span className="text-xs font-semibold">{sequestrado ? "Sequestrado!" : "???"}</span>
    </div>
  );
}

/* ============================== APP ============================== */

export default function Poketina() {
  const [estado, setEstado] = useState<Estado>(carregar);
  const [aba, setAba] = useState<"mundo" | "colecao" | "base">("mundo");
  const [encontro, setEncontro] = useState<Criatura | null>(null);
  const [animOrbe, setAnimOrbe] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [capturado, setCapturado] = useState<Criatura | null>(null);
  const [dexCompleta, setDexCompleta] = useState(false);
  const [vilao, setVilao] = useState<Vilao | null>(null);
  const [musicaLigada, setMusicaLigada] = useState(false);
  const musicaRef = useRef<ReturnType<typeof criarMusica> | null>(null);
  const msgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orbeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const estadoRef = useRef(estado);
  estadoRef.current = estado;

  useEffect(() => {
    try { localStorage.setItem("poketina-v1", JSON.stringify(estado)); } catch {}
  }, [estado]);

  useEffect(() => {
    return () => {
      if (msgTimer.current) clearTimeout(msgTimer.current);
      if (orbeTimer.current) clearTimeout(orbeTimer.current);
      musicaRef.current?.parar();
    };
  }, []);

  // Fonte de cristais
  useEffect(() => {
    const t = setInterval(() => {
      setEstado((e) => ({ ...e, cristais: e.cristais + (e.construidos["fonte"] ?? 0) }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const alternarMusica = () => {
    if (!musicaRef.current) musicaRef.current = criarMusica();
    setMusicaLigada(musicaRef.current.alternar());
  };

  const mostrarMsg = useCallback((texto: string) => {
    setMsg(texto);
    if (msgTimer.current) clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setMsg(null), 2500);
  }, []);

  // Orbes diários: todo novo dia reseta para ORBES_DIARIOS
  const checarNovoDia = useCallback(() => {
    const dia = new Date().toDateString();
    if (estadoRef.current.ultimoDia === dia) return;
    setEstado((e) =>
      e.ultimoDia === dia ? e : { ...e, orbes: ORBES_DIARIOS, ultimoDia: dia },
    );
    mostrarMsg(`☀️ Novo dia! Seus orbes foram recarregados (${ORBES_DIARIOS} 🔮)!`);
  }, [mostrarMsg]);

  useEffect(() => {
    checarNovoDia();
    const t = setInterval(checarNovoDia, 30000);
    const aoVoltar = () => {
      if (document.visibilityState === "visible") checarNovoDia();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [checarNovoDia]);

  const bonusCaptura = (estado.construidos["arena"] ?? 0) * 0.08;
  const bonusRaro = (estado.construidos["torre"] ?? 0) * 0.15;
  const orbesPorAbrigo = estado.construidos["abrigo"] ?? 0;
  const poderBase = useMemo(() => {
    const base = Object.entries(estado.colecao).reduce((s, [id, n]) => {
      const c = CRIATURAS.find((x) => x.id === id);
      if (!c) return s;
      return s + formaDe(c, estado.estagios[id] ?? 0).poder * n;
    }, 0);
    return (estado.construidos["santuario"] ?? 0) > 0 ? base * 2 : base;
  }, [estado.colecao, estado.construidos, estado.estagios]);
  const descobertas = CRIATURAS.filter((c) => estado.colecao[c.id]).length;
  const sequestradaInfo = estado.sequestrada
    ? CRIATURAS.find((c) => c.id === estado.sequestrada) ?? null
    : null;

  const proximoAtaque = 10 - (estado.exploracoes % 10);

  const explorar = () => {
    if (encontro || vilao) return;
    if (estado.orbes < 1) { mostrarMsg("Sem orbes! Construa Abrigos para ganhar mais. ⛺"); return; }
    setEstado((e) => ({ ...e, orbes: e.orbes - 1 + (e.construidos["abrigo"] ?? 0), exploracoes: e.exploracoes + 1 }));
    setAnimOrbe(false);
    if ((estado.exploracoes + 1) % 10 === 0) {
      setEncontro(null);
      setVilao(VILOES[Math.min(estado.viloisDerrotados, VILOES.length - 1)]);
      return;
    }
    setVilao(null);
    setEncontro(sortear(bonusRaro));
  };

  const lancarOrbe = () => {
    if (!encontro || animOrbe) return;
    let chance = encontro.captura + bonusCaptura;
    if (encontro.raridade !== "comum") chance = Math.min(0.9, chance + bonusRaro * (encontro.raridade === "lendario" ? 0.5 : 1));
    chance = Math.min(0.95, chance);
    setAnimOrbe(true);
    orbeTimer.current = setTimeout(() => {
      if (Math.random() < chance) {
        setEstado((e) => ({ ...e, colecao: { ...e.colecao, [encontro.id]: (e.colecao[encontro.id] ?? 0) + 1 } }));
        setCapturado(encontro);
        setEncontro(null);
      } else {
        mostrarMsg(`Ah! ${encontro.nome} escapou do orbe! 😤`);
        setEncontro(null);
      }
      setAnimOrbe(false);
    }, 1400);
  };

  const batalhar = () => {
    if (!vilao || animOrbe) return;
    setAnimOrbe(true);
    orbeTimer.current = setTimeout(() => {
      const meuPoder = Math.max(1, Math.round(poderBase * (0.85 + Math.random() * 0.3)));
      if (meuPoder >= vilao.poder) {
        const ultimo = vilao.id === VILOES[VILOES.length - 1].id;
        const resgatada = sequestradaInfo;
        const base = ultimo
          ? `⚔️ ${vilao.nome} derrotado! A floresta está em paz... por enquanto!`
          : `⚔️ Você derrotou ${vilao.nome}!`;
        setEstado((e) => ({
          ...e,
          cristais: e.cristais + vilao.recompensa,
          viloisDerrotados: e.viloisDerrotados + 1,
          colecao: resgatada ? { ...e.colecao, [resgatada.id]: (e.colecao[resgatada.id] ?? 0) + 1 } : e.colecao,
          sequestrada: null,
        }));
        mostrarMsg(resgatada
          ? `${base} ${resgatada.emoji} ${resgatada.nome} foi resgatado! +${vilao.recompensa} 💎`
          : `${base} +${vilao.recompensa} 💎`);
      } else {
        const fator = 1 - 0.5 * (estado.construidos["escudo"] ?? 0);
        const roubo = Math.floor(estado.cristais * 0.25 * fator);
        let roubada: Criatura | null = null;
        if (!estado.sequestrada) {
          const ids = Object.keys(estado.colecao).filter((id) => (estado.colecao[id] ?? 0) > 0);
          if (ids.length > 0) {
            const sorteado = ids[Math.floor(Math.random() * ids.length)];
            roubada = CRIATURAS.find((c) => c.id === sorteado) ?? null;
          }
        }
        setEstado((e) => {
          const colecao = { ...e.colecao };
          if (roubada) {
            const resto = (colecao[roubada.id] ?? 0) - 1;
            if (resto <= 0) delete colecao[roubada.id];
            else colecao[roubada.id] = resto;
            return { ...e, cristais: e.cristais - roubo, colecao, sequestrada: roubada.id };
          }
          return { ...e, cristais: e.cristais - roubo };
        });
        mostrarMsg(
          roubada
            ? `😈 ${vilao.nome} roubou ${roubo} 💎 e sequestrou ${roubada.emoji} ${roubada.nome}! Vença a revanche para resgatar!`
            : roubo > 0
              ? `${vilao.emoji} ${vilao.nome} roubou ${roubo} 💎! Recrute mais guardiões!`
              : `🛡️ O Escudo da Base bloqueou o roubo! ${vilao.nome} fugiu de mãos vazias!`,
        );
      }
      setVilao(null);
      setAnimOrbe(false);
    }, 1200);
  };

  const fugir = () => { setEncontro(null); setVilao(null); mostrarMsg("Você fugiu da batalha. 🏃"); };

  const evoluir = (id: string) => {
    const c = CRIATURAS.find((x) => x.id === id);
    const formas = EVOLUCOES[id];
    if (!c || !formas) return;
    const estagio = estado.estagios[id] ?? 0;
    if (estagio >= formas.length) return;
    if ((estado.colecao[id] ?? 0) < 3) return;
    const nomeAntigo = formaDe(c, estagio).nome;
    setEstado((e) => ({
      ...e,
      colecao: { ...e.colecao, [id]: (e.colecao[id] ?? 0) - 2 },
      estagios: { ...e.estagios, [id]: estagio + 1 },
    }));
    mostrarMsg(`✨ ${nomeAntigo} evoluiu para ${formas[estagio].nome}!`);
  };

  const acaoPrincipalRef = useRef<() => void>(() => {});
  acaoPrincipalRef.current = () => {
    if (animOrbe) return;
    if (encontro) lancarOrbe();
    else if (vilao) batalhar();
    else explorar();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.tagName === "BUTTON")) return;
      e.preventDefault();
      acaoPrincipalRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const construir = (p: Predio) => {
    const atual = estado.construidos[p.id] ?? 0;
    if (atual >= p.max) { mostrarMsg(`${p.nome} já está no nível máximo!`); return; }
    if (estado.cristais < p.custo) { mostrarMsg("Cristais insuficientes! 💎"); return; }
    setEstado((e) => ({ ...e, cristais: e.cristais - p.custo, construidos: { ...e.construidos, [p.id]: atual + 1 } }));
    mostrarMsg(`${p.emoji} ${p.nome} construído!`);
  };

  const trofeus = [
    { rotulo: "📒 Tinadex", valor: `${descobertas}/${CRIATURAS.length}` },
    { rotulo: "⚡ Poder da Base", valor: String(poderBase) },
    { rotulo: "🧭 Explorações", valor: String(estado.exploracoes) },
    { rotulo: "😈 Vilões", valor: String(estado.viloisDerrotados) },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#1e1b4b,#020617_70%)] pb-24 text-white lg:pb-8">
      <div className="mx-auto flex max-w-md flex-col gap-4 p-4 lg:max-w-6xl">

        {/* Cabeçalho */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="Logo do Pokétina"
              className="h-11 w-11 rounded-xl object-cover ring-2 ring-fuchsia-400/60 shadow-lg"
            />
            <h1 className="bg-gradient-to-r from-amber-300 to-fuchsia-400 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
              🐾 Pokétina
            </h1>
          </div>
          <button
            onClick={alternarMusica}
            aria-label={musicaLigada ? "Desligar música" : "Ligar música"}
            className="rounded-xl bg-white/10 px-3 py-2 text-lg active:scale-95"
          >
            {musicaLigada ? "🔊" : "🔇"}
          </button>
        </header>

        {/* Recursos */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
            <span className="text-lg">💎</span>
            <span className="text-lg font-bold">{estado.cristais}</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
            <span className="text-lg">🔮</span>
            <span className="text-lg font-bold">{estado.orbes} orbes</span>
          </div>
        </div>

        {/* Troféus */}
        <div className="grid grid-cols-4 gap-2 text-center">
          {trofeus.map((t) => (
            <div key={t.rotulo} className="rounded-xl bg-white/5 px-2 py-2">
              <div className="text-sm font-bold">{t.valor}</div>
              <div className="text-[9px] uppercase tracking-wide text-white/50">{t.rotulo}</div>
            </div>
          ))}
        </div>

        {/* Mensagem */}
        <AnimatePresence>
          {msg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-xl bg-amber-400/20 px-4 py-2 text-center text-sm font-semibold text-amber-200"
            >
              {msg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= PAINÉIS ================= */}
        <div className="lg:grid lg:grid-cols-3 lg:items-start lg:gap-6">
          {/* ================= PAINEL MUNDO ================= */}
          <div className={`flex flex-col gap-4 ${aba === "mundo" ? "" : "hidden lg:flex"}`}>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-emerald-900/60 to-slate-950/80 p-6 text-center">
              <div className="absolute -left-6 top-6 h-20 w-20 rounded-full bg-emerald-500/20 blur-2xl" />
              <div className="absolute -right-6 bottom-6 h-24 w-24 rounded-full bg-fuchsia-500/20 blur-2xl" />
              {!encontro && !vilao ? (
                <div className="relative flex flex-col items-center gap-3">
                  <motion.span animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-5xl">🌿</motion.span>
                  <p className="text-sm text-white/70">A floresta está cheia de criaturinhas escondidas...</p>
                </div>
              ) : encontro ? (
                <div className="relative flex flex-col items-center gap-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-white/60">
                    Um {RARIDADE_META[encontro.raridade].label.toLowerCase()} apareceu!
                  </p>
                  <CartaoCriatura c={encontro} />
                  <div className="relative h-8 w-full">
                    <AnimatePresence>
                      {animOrbe && (
                        <motion.div
                          initial={{ x: -140, scale: 0.6, rotate: 0 }}
                          animate={{ x: 0, scale: 1.2, rotate: 720 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.1, ease: "easeInOut" }}
                          className="absolute left-1/2 -ml-4 text-3xl"
                        >
                          🔮
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex w-full gap-2">
                    <button
                      onClick={lancarOrbe}
                      disabled={animOrbe}
                      className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg active:scale-95 disabled:opacity-50"
                    >
                      🔮 Lançar orbe
                    </button>
                    <button
                      onClick={fugir}
                      disabled={animOrbe}
                      className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold active:scale-95 disabled:opacity-50"
                    >
                      Fugir
                    </button>
                  </div>
                </div>
              ) : vilao ? (
                <div className="relative flex flex-col items-center gap-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-rose-300">
                    {sequestradaInfo ? `⚠️ ${vilao.nome} voltou para a revanche!` : `⚠️ ${vilao.nome} atacou sua base!`}
                  </p>
                  <motion.div
                    animate={{ x: [0, -4, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6 }}
                    className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-700 to-slate-900 text-6xl shadow-lg ring-2 ring-rose-400/70"
                  >
                    {vilao.emoji}
                  </motion.div>
                  <p className="text-sm italic text-white/70">“{vilao.citacao}”</p>
                  {sequestradaInfo && (
                    <p className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                      🎁 {sequestradaInfo.emoji} {sequestradaInfo.nome} está sequestrado! Vença para resgatar!
                    </p>
                  )}
                  <p className="text-xs text-white/60">
                    Poder do vilão: <span className="font-bold text-rose-300">⚡ {vilao.poder}</span> · Seu poder:{" "}
                    <span className="font-bold text-amber-300">⚡ {poderBase}</span>
                  </p>
                  <div className="relative h-8 w-full">
                    <AnimatePresence>
                      {animOrbe && (
                        <motion.div
                          initial={{ scale: 0, rotate: 0 }}
                          animate={{ scale: [0.6, 1.4, 1.1], rotate: [0, 180, 360] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.1, ease: "easeInOut" }}
                          className="text-3xl"
                        >
                          ⚔️
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex w-full gap-2">
                    <button
                      onClick={batalhar}
                      disabled={animOrbe}
                      className="flex-1 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 py-3 text-sm font-extrabold text-white shadow-lg active:scale-95 disabled:opacity-50"
                    >
                      ⚔️ Batalhar
                    </button>
                    <button
                      onClick={fugir}
                      disabled={animOrbe}
                      className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold active:scale-95 disabled:opacity-50"
                    >
                      Fugir
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <button
              onClick={explorar}
              disabled={!!encontro || !!vilao}
              className="rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 py-4 text-lg font-extrabold text-slate-950 shadow-xl shadow-emerald-500/25 active:scale-95 disabled:opacity-40"
            >
              🧭 Explorar (1 🔮)
            </button>
            <p className="text-center text-xs text-white/40">
              Abrigos: +{orbesPorAbrigo} orbe por exploração · Arena: +{Math.round(bonusCaptura * 100)}% captura · Torre: +{Math.round(bonusRaro * 100)}% raros · Escudo: -{50 * (estado.construidos["escudo"] ?? 0)}% roubo
              <br />
              {vilao
                ? "⚠️ Um vilão está atacando! Batalhe ou fuja!"
                : `😈 Vilões atacam a cada 10 explorações · Próximo ataque em ${proximoAtaque}`}
              <span className="hidden lg:block">💻 Dica: pressione ESPAÇO para explorar, lançar orbes e batalhar</span>
            </p>
          </div>

          {/* ================= PAINEL TINADEX ================= */}
          <div className={`flex flex-col gap-3 ${aba === "colecao" ? "" : "hidden lg:flex"}`}>
            <button
              onClick={() => setDexCompleta(true)}
              className="rounded-xl bg-white/10 py-2.5 text-sm font-bold text-white shadow active:scale-95"
            >
              🗂️ Ver Tinadex inteira
            </button>
            <div className="grid grid-cols-2 gap-3">
              {CRIATURAS.map((c) =>
                estado.colecao[c.id] ? (
                  <CartaoCriatura
                  key={c.id}
                  c={c}
                  count={estado.colecao[c.id]}
                  estagio={estado.estagios[c.id] ?? 0}
                  onEvoluir={() => evoluir(c.id)}
                />
                ) : (
                  <CartaoFantasma key={c.id} sequestrado={c.id === estado.sequestrada} />
                ),
              )}
            </div>
          </div>

          {/* ================= PAINEL BASE ================= */}
          <div className={`flex flex-col gap-3 ${aba === "base" ? "" : "hidden lg:flex"}`}>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
              <div className="text-3xl">🏰</div>
              <div className="mt-1 text-sm font-bold">Sua base · Poder {poderBase}</div>
              <div className="text-xs text-white/50">{descobertas} guardiões recrutados · {estado.viloisDerrotados} vilões derrotados</div>
            </div>
            {PREDIOS.map((p) => {
              const nivel = estado.construidos[p.id] ?? 0;
              const maxado = nivel >= p.max;
              return (
                <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                  <span className="text-3xl">{p.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{p.nome}</span>
                      <span className="rounded-full bg-white/10 px-2 text-[10px] font-bold">Nv {nivel}/{p.max}</span>
                    </div>
                    <div className="text-[11px] text-white/55">{p.desc}</div>
                  </div>
                  <button
                    onClick={() => construir(p)}
                    disabled={maxado}
                    className="shrink-0 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 px-3 py-2 text-xs font-extrabold text-white shadow active:scale-95 disabled:from-slate-600 disabled:to-slate-600 disabled:opacity-60"
                  >
                    {maxado ? "MÁX" : `💎 ${p.custo}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================= NAVEGAÇÃO ================= */}
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-slate-950/90 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {([
            { id: "mundo", rotulo: "Mundo", icone: "🧭" },
            { id: "colecao", rotulo: "Tinadex", icone: "📒" },
            { id: "base", rotulo: "Base", icone: "🏰" },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setAba(t.id)}
              className={`flex flex-col items-center gap-0.5 py-3 text-xs font-bold transition ${
                aba === t.id ? "text-amber-300" : "text-white/40"
              }`}
            >
              <span className="text-xl">{t.icone}</span>
              {t.rotulo}
            </button>
          ))}
        </div>
      </nav>

      {/* ================= MODAL TINADEX COMPLETA ================= */}
      <AnimatePresence>
        {dexCompleta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setDexCompleta(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 p-4 ring-2 ring-fuchsia-400/50"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-extrabold text-amber-300">
                  📒 Tinadex · {descobertas}/{CRIATURAS.length}
                </span>
                <button
                  onClick={() => setDexCompleta(false)}
                  className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white active:scale-95"
                >
                  Fechar
                </button>
              </div>
              <div className="grid max-h-[70vh] grid-cols-5 gap-2 overflow-y-auto">
                {CRIATURAS.map((c) => {
                  const qtd = estado.colecao[c.id] ?? 0;
                  const sequestrada = estado.sequestrada === c.id;
                  const forma = formaDe(c, estado.estagios[c.id] ?? 0);
                  return (
                    <div
                      key={c.id}
                      title={qtd > 0 ? `${forma.nome}${qtd > 1 ? ` x${qtd}` : ""}` : "???"}
                      className={`flex h-14 items-center justify-center rounded-xl text-2xl ${
                        qtd > 0 ? `bg-gradient-to-br ${c.cor} shadow` : sequestrada ? "bg-rose-900/40" : "bg-white/5"
                      }`}
                    >
                      {sequestrada ? "😈" : qtd > 0 ? forma.emoji : <span className="text-white/20">?</span>}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MODAL CAPTURADO ================= */}
      <AnimatePresence>
        {capturado && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-6"
            onClick={() => setCapturado(null)}
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center ring-2 ring-amber-400/60"
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
                className="text-6xl"
              >
                {capturado.emoji}
              </motion.div>
              <div className="mt-2 text-2xl font-extrabold text-amber-300">Capturado! 🎉</div>
              <div className="mt-1 text-lg font-bold">{capturado.nome}</div>
              <div className={`text-xs font-semibold uppercase tracking-wide ${RARIDADE_META[capturado.raridade].cor}`}>
                {RARIDADE_META[capturado.raridade].label} · ⚡ Poder {capturado.poder}
              </div>
              <button
                onClick={() => setCapturado(null)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-extrabold text-slate-950 active:scale-95"
              >
                Bora!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
