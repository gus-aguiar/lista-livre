import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  useContext,
  createContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Moon,
  Sun,
  Search,
  Plus,
  ArrowRight,
  GripVertical,
  X,
  Printer,
  Save,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Check,
  Layers,
  SlidersHorizontal,
  FileText,
  ExternalLink,
  Download,
  Upload,
  Send,
  Sparkles,
  Repeat,
  Trash2,
  WifiOff,
  RotateCw,
} from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toFile, fromFile, fileName } from "./listFile.js";
import { answerKey } from "./answerKey.js";
import { LETRAS, maxVersoes, versoes } from "./versoes.js";
import { limpaPaginas, montaPaginas } from "./paginas.js";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "./style.css";
import { shownTags, tagLabel } from "./tagDisplay.js";
// Tela cheia: botão discreto no cabeçalho. Some quando o app já roda
// instalado (PWA/TWA em fullscreen ou standalone); onde a API não existe
// (iPhone Safari) vira uma dica de "Adicionar à tela inicial".
// A orientação NÃO é travada de propósito: o editor de listas e a folha A4
// servem em pé e deitado (deitado ajuda a ver a folha inteira no celular).
const fsElement = () =>
  document.fullscreenElement || document.webkitFullscreenElement || null;
const fsSupported = () => {
  const el = document.documentElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
};
// Com a tela cheia pedida pelo botão o Chrome também casa
// (display-mode: fullscreen); aí não é app instalado e o botão fica.
const isInstalled = () =>
  (!fsElement() &&
    ["fullscreen", "standalone"].some(
      (m) => window.matchMedia?.(`(display-mode: ${m})`).matches,
    )) ||
  window.navigator.standalone === true;
function FullscreenIcon({ exit }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {exit ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      ) : (
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      )}
    </svg>
  );
}
function useFullscreen() {
  const [full, setFull] = useState(() => !!fsElement());
  const [installed, setInstalled] = useState(isInstalled);
  useEffect(() => {
    const sync = () => {
      setFull(!!fsElement());
      setInstalled(isInstalled());
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    const mqs = ["fullscreen", "standalone"]
      .map((m) => window.matchMedia?.(`(display-mode: ${m})`))
      .filter(Boolean);
    const onMode = () => setInstalled(isInstalled());
    mqs.forEach((q) => q.addEventListener?.("change", onMode));
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
      mqs.forEach((q) => q.removeEventListener?.("change", onMode));
    };
  }, []);
  const toggle = () => {
    const el = document.documentElement;
    if (fsElement())
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(
        document,
      );
    else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
  };
  return { full, installed, supported: fsSupported(), toggle };
}
function FullscreenButton({ fs }) {
  if (fs.installed || !fs.supported) return null;
  const label = fs.full ? "Sair da tela cheia" : "Entrar em tela cheia";
  return (
    <button
      className="theme-toggle fs-toggle"
      onClick={fs.toggle}
      aria-label={label}
      title={label}
    >
      <FullscreenIcon exit={fs.full} />
    </button>
  );
}
function HomeScreenHint({ fs }) {
  const [closed, setClosed] = useState(() => {
    try {
      return localStorage.getItem("lista-livre-dica-tela-inicial") === "1";
    } catch {
      return false;
    }
  });
  if (fs.installed || fs.supported || closed) return null;
  return (
    <p className="home-hint">
      Para usar em tela cheia: Compartilhar › Adicionar à Tela de Início.
      <button
        aria-label="Fechar dica"
        onClick={() => {
          setClosed(true);
          try {
            localStorage.setItem("lista-livre-dica-tela-inicial", "1");
          } catch {}
        }}
      >
        <X size={13} />
      </button>
    </p>
  );
}
// Selos do card e da lista: o professor vê antes de usar a questão.
const isAnnulled = (q) =>
  q.answer?.annulled ||
  (q.qualityWarnings || []).some((w) => /anulada/i.test(w));
function Badges({ q, figure }) {
  const tags = [];
  // No cartão do banco: dá para ver que a questão tem figura sem abrir.
  if (figure && q.hasFigure) tags.push(["figura", "Com figura"]);
  if (q.rights?.restricted) tags.push(["restrita", "Sem licença aberta"]);
  if (isAnnulled(q)) tags.push(["anulada", "Anulada"]);
  else if (!q.rights?.restricted && q.qualityWarnings?.length)
    tags.push(["conferir", "Conferir"]);
  return tags.map(([k, label]) => (
    <span key={k} className={"badge " + k}>
      {label}
    </span>
  ));
}
// Área só aparece quando acrescenta algo ao rótulo da prova.
const areaLabel = (q) => {
  const area = areaName(q.discipline);
  return area &&
    area.toLowerCase() !== String(q.exam?.curso || "").toLowerCase()
    ? area
    : null;
};
const exam = (q) =>
  [
    q.exam?.nome || "ENEM",
    q.year,
    { "ensino-fundamental": "EF", "ensino-medio": "EM" }[q.exam?.nivel],
    q.exam?.curso,
    q.exam?.aplicacao === "reaplicacao-ppl" && "PPL",
  ]
    .filter(Boolean)
    .join(" ");
const sourceNames = {
  "enem-dev": "ENEM (INEP, via ENEM API)",
  "inep-encceja": "ENCCEJA (INEP)",
  "inep-enade": "ENADE (INEP)",
  "inep-revalida": "Revalida (INEP)",
  fuvest: "Fuvest",
  unicamp: "Unicamp",
  "oab-fgv": "OAB (FGV)",
  "poscomp-sbc": "POSCOMP (SBC)",
  "cebraspe-inss": "INSS (Cebraspe)",
  "cebraspe-prf": "PRF (Cebraspe)",
  "cebraspe-tse": "Justiça Eleitoral (Cebraspe)",
  "cebraspe-stj": "STJ (Cebraspe)",
  "cebraspe-tce-mg": "TCE-MG (Cebraspe)",
  "cebraspe-tce-rs": "TCE-RS (Cebraspe)",
  "cebraspe-pf": "PF (Cebraspe)",
  "cebraspe-petrobras": "Petrobras (Cebraspe)",
  "cebraspe-trt10": "TRT-10 (Cebraspe)",
  "cebraspe-tcu": "TCU (Cebraspe)",
  "cebraspe-mec": "MEC (Cebraspe)",
  "cebraspe-mcom": "MCOM (Cebraspe)",
  "cebraspe-tce-rn": "TCE-RN (Cebraspe)",
  "cebraspe-see-pe": "SEE-PE (Cebraspe)",
  "cebraspe-sesau-al": "SESAU-AL (Cebraspe)",
  "cebraspe-seduc-pi": "SEDUC-PI (Cebraspe)",
  "cebraspe-seres-pe": "SERES-PE (Cebraspe)",
  "cebraspe-fub": "FUB (Cebraspe)",
  "cebraspe-seed-se": "SEED-SE (Cebraspe)",
  "cebraspe-seed-pr": "SEED-PR (Cebraspe)",
  "cebraspe-pc-pb": "PC-PB (Cebraspe)",
  "cebraspe-pc-ce": "PC-CE (Cebraspe)",
  "cebraspe-pge-es": "PGE-ES (Cebraspe)",
  "cebraspe-pm-al": "PM-AL (Cebraspe)",
  "cebraspe-cbm-al": "CBM-AL (Cebraspe)",
  "cebraspe-pc-al": "PC-AL (Cebraspe)",
  "cebraspe-pc-df": "PC-DF (Cebraspe)",
  "cebraspe-pm-to": "PM-TO (Cebraspe)",
  "cebraspe-depen": "DEPEN (Cebraspe)",
  "cebraspe-dataprev": "Dataprev (Cebraspe)",
  "cebraspe-serpro": "Serpro (Cebraspe)",
  "cebraspe-seris-al": "SERIS-AL (Cebraspe)",
  "cebraspe-pm-df": "PM-DF (Cebraspe)",
  "cebraspe-icmbio": "ICMBio (Cebraspe)",
  "cebraspe-pc-mg": "PC-MG (Cebraspe)",
  "cebraspe-pc-ro": "PC-RO (Cebraspe)",
  "cebraspe-ibama": "IBAMA (Cebraspe)",
  "cebraspe-banrisul": "Banrisul (Cebraspe)",
  "cebraspe-sefaz-rj": "SEFAZ-RJ (Cebraspe)",
  "cebraspe-sefaz-se": "SEFAZ-SE (Cebraspe)",
  "cebraspe-seduc-recife": "SEDUC-Recife (Cebraspe)",
  "cebraspe-tj-pa": "TJ-PA (Cebraspe)",
  "cebraspe-tj-es": "TJ-ES (Cebraspe)",
  "cebraspe-trf6": "TRF-6 (Cebraspe)",
  "cebraspe-telebras": "Telebras (Cebraspe)",
  "cebraspe-mp-ce": "MP-CE (Cebraspe)",
  "cesgranrio-bb": "Banco do Brasil (Cesgranrio)",
  "cesgranrio-caixa": "Caixa (Cesgranrio)",
  "cesgranrio-transpetro": "Transpetro (Cesgranrio)",
  "cesgranrio-bndes": "BNDES (Cesgranrio)",
  "cesgranrio-cnu": "CNU 2024 (Cesgranrio)",
  "upe-ssa": "UPE (SSA)",
  uem: "UEM",
  ueg: "UEG",
  uel: "UEL",
  udesc: "Udesc",
  "ufjf-pism": "UFJF (PISM)",
  "ufla-pas": "UFLA (PAS)",
  ufrgs: "UFRGS",
};
const names = {
  matematica: "Matemática",
  linguagens: "Linguagens",
  "ciencias-humanas": "Ciências humanas",
  "ciencias-natureza": "Ciências da natureza",
  "formacao-geral": "Formação geral",
  administracao: "Administração",
  "ciencias-contabeis": "Ciências contábeis",
  "ciencias-economicas": "Ciências econômicas",
  design: "Design",
  "design-grafico": "Design gráfico",
  direito: "Direito",
  "gestao-comercial": "Gestão comercial",
  "gestao-financeira": "Gestão financeira",
  "gestao-publica": "Gestão pública",
  "gestao-recursos-humanos": "Gestão de RH",
  jornalismo: "Jornalismo",
  logistica: "Logística",
  marketing: "Marketing",
  "processos-gerenciais": "Processos gerenciais",
  psicologia: "Psicologia",
  "publicidade-e-propaganda": "Publicidade e propaganda",
  "relacoes-internacionais": "Relações internacionais",
  medicina: "Medicina",
  computacao: "Computação",
  "lingua-portuguesa": "Língua portuguesa",
  "etica-no-servico-publico": "Ética no serviço público",
  "direito-constitucional": "Direito constitucional",
  "direito-administrativo": "Direito administrativo",
  informatica: "Informática",
  "raciocinio-logico": "Raciocínio lógico",
  "direito-previdenciario": "Direito previdenciário",
  fisica: "Física",
  geopolitica: "Geopolítica",
  "legislacao-de-transito": "Legislação de trânsito",
  "direito-penal": "Direito penal",
  "execucao-penal": "Execução penal",
  "legislacao-penal-especial": "Legislação penal especial",
  "direitos-humanos": "Direitos humanos",
  "legislacao-institucional": "Legislação institucional",
  sustentabilidade: "Sustentabilidade",
  "direito-penal-e-processual-penal": "Direito penal e processual penal",
  estatistica: "Estatística",
  economia: "Economia",
  "matematica-financeira": "Matemática financeira",
  "legislacao-tributaria": "Legislação tributária",
  contabilidade: "Contabilidade",
  "contabilidade-publica": "Contabilidade pública",
  auditoria: "Auditoria",
  "controle-externo": "Controle externo",
  arquivologia: "Arquivologia",
  biologia: "Biologia",
  quimica: "Química",
  "direito-civil": "Direito civil",
  "direito-processual-civil": "Direito processual civil",
  "direito-do-trabalho": "Direito do trabalho",
  "direito-processual-do-trabalho": "Direito processual do trabalho",
  "direito-empresarial": "Direito empresarial",
  "direito-internacional": "Direito internacional",
  "direito-processual-penal": "Direito processual penal",
  criminologia: "Criminologia",
  "direito-penal-militar": "Direito penal militar",
  "direito-processual-penal-militar": "Direito processual penal militar",
  "realidade-do-df": "Realidade do DF",
  "medicina-legal": "Medicina legal",
  biosseguranca: "Biossegurança",
  "direito-financeiro": "Direito financeiro",
  "direito-tributario": "Direito tributário",
  "legislacao-de-protecao-de-dados":
    "Legislação de segurança da informação e proteção de dados",
  "tecnologia-da-informacao": "Tecnologia da informação",
  "direito-ambiental": "Direito ambiental",
  regulacao: "Regulação",
  "administracao-publica": "Administração pública",
  "meio-ambiente": "Meio ambiente",
  "saude-publica": "Saúde pública",
  enfermagem: "Enfermagem",
  "servico-social": "Serviço social",
  farmacia: "Farmácia",
  fisioterapia: "Fisioterapia",
  nutricao: "Nutrição",
  "analises-clinicas": "Análises clínicas",
  radiologia: "Radiologia",
  "administracao-financeira-e-orcamentaria":
    "Administração financeira e orçamentária",
  "seguranca-institucional": "Segurança institucional",
  "seguranca-do-trabalho": "Segurança do trabalho",
  "conhecimentos-transversais": "Conhecimentos transversais",
  "realidade-brasileira": "Realidade brasileira",
  "infraestrutura-e-engenharia": "Infraestrutura e engenharia",
  "trabalho-e-saude-do-servidor": "Trabalho e saúde do servidor",
  "politicas-sociais": "Políticas sociais",
  "lingua-inglesa": "Língua inglesa",
  "lingua-espanhola": "Língua espanhola",
  "comportamentos-digitais": "Conhecimentos e comportamentos digitais",
  "etica-e-compliance": "Comportamentos éticos e compliance",
  "probabilidade-e-estatistica": "Probabilidade e estatística",
  "lingua-estrangeira": "Língua estrangeira",
  arte: "Arte",
  "educacao-fisica": "Educação física",
  filosofia: "Filosofia",
  sociologia: "Sociologia",
  historia: "História",
  geografia: "Geografia",
  literatura: "Literatura",
  "realidade-de-sergipe": "Realidade de Sergipe",
  "realidade-do-rn": "Realidade do RN",
  "realidade-de-rondonia": "Realidade de Rondônia",
  "realidade-do-tocantins": "Realidade do Tocantins",
  "realidade-do-parana": "Realidade do Paraná",
  "indicadores-educacionais": "Indicadores educacionais",
  "legislacao-e-pedagogia": "Legislação e pedagogia",
  "politicas-publicas": "Políticas públicas",
  "comunicacao-social": "Comunicação social",
  telecomunicacoes: "Telecomunicações",
  "conhecimentos-gerais": "Conhecimentos gerais",
};
// Área sem nome cadastrado: mostra o identificador de forma legível
// ("atendimento-bancario" → "Atendimento bancario") em vez do slug cru.
const areaName = (id) =>
  names[id] ||
  String(id || "")
    .replace(/-/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
// Trecho curto do enunciado, sem marcação, para reconhecer a questão na lista.
const plainText = (markdown) =>
  String(markdown || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<\/?su[bp]>/g, "")
    .replace(/[*_#>`|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
// Enunciado que começa por figura: usa o texto que vier depois; se a questão
// for só figura, diz isso em vez de deixar a linha vazia.
const snippet = (q) => {
  const text = (
    plainText(q.context) || plainText(q.alternativesIntroduction)
  ).slice(0, 90);
  const figure =
    q.hasFigure || (q.files || []).length > 0 || /!\[/.test(q.context || "");
  return text
    ? (figure ? "Com figura · " : "") + text
    : figure
      ? "Questão com figura"
      : "";
};
// Certo/errado (Cebraspe) numera itens, não questões.
const kind = (q) => (q.format === "certo-errado" ? "Item" : "Questão");

// Menu de filtro por faceta (banca, órgão, cargo, assunto). Some quando não
// há opção; mantém a opção escolhida mesmo se a contagem zerar.
// Rótulo visível de cada filtro na folha do celular: diz, em palavra de
// leigo, o que é banca, órgão e cargo.
const CAPTIONS = {
  level: ["Nível de ensino", "as provas não dizem a série"],
  discipline: ["Área ou disciplina"],
  year: ["Ano da prova"],
  source: ["Prova", "ENEM, vestibular ou concurso"],
  banca: ["Banca", "quem elaborou a prova do concurso"],
  orgao: ["Órgão", "para onde era o concurso"],
  cargo: ["Cargo", "vaga disputada no concurso"],
  assunto: ["Assunto"],
};
const Caption = ({ id }) => (
  <span className="filter-label" aria-hidden="true">
    {CAPTIONS[id][0]}
    {CAPTIONS[id][1] && <small> · {CAPTIONS[id][1]}</small>}
  </span>
);
// Dica da caixa "Só fontes abertas": o que é, o que se ganha e o que se perde;
// com a caixa ligada e os totais em mãos, quantas questões ficam e saem.
const ClasseHint = ({ on, ficam, de }) => (
  <p className="classe-hint">
    {on && de > 0 ? (
      <>
        <strong>
          Ficam {ficam.toLocaleString("pt-BR")} de {de.toLocaleString("pt-BR")}{" "}
          questões
        </strong>
        {de > ficam ? `; ${(de - ficam).toLocaleString("pt-BR")} saem. ` : ". "}
      </>
    ) : null}
    Fontes abertas são as provas do INEP (ENEM, ENCCEJA, ENADE e Revalida): pode
    copiar e distribuir sem dúvida de direitos, citando a fonte, que já sai na
    folha. São menos questões.
  </p>
);
function Facet({ id, label, all, value, options = [], format, onChange }) {
  if (!options.length && !value) return null;
  return (
    <>
      <Caption id={id} />
      <select
        id={"filter-" + id}
        name={id}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{all}</option>
        {value && !options.some((o) => o.id === value) && (
          <option value={value}>{format ? format(value) : value}</option>
        )}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {format ? format(o.id) : o.id} ({o.total})
          </option>
        ))}
      </select>
    </>
  );
}

// Listas longas (área, órgão, cargo): em vez do <select> nativo, um botão que
// abre uma folha com campo de busca.
const fold = (text) =>
  String(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function PickerButton({ id, label, all, value, text, onOpen }) {
  return (
    <>
      <Caption id={id} />
      <button
        type="button"
        id={"filter-" + id}
        className={"picker-button " + (value ? "active" : "")}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={onOpen}
      >
        <span>{value ? text(value) : all}</span>
        <ChevronDown size={15} />
      </button>
    </>
  );
}
function PickerSheet({ label, all, value, options, text, onPick, onClose }) {
  const [term, setTerm] = useState("");
  const wanted = fold(term.trim());
  const shown = options.filter((o) => fold(text(o.id)).includes(wanted));
  const option = (id, name, total, group) => (
    <React.Fragment key={id || "all"}>
      {group && <li className="picker-group">{group}</li>}
      <li>
        <button
          role="option"
          aria-selected={id === value}
          onClick={() => onPick(id)}
        >
          <span>{name}</span>
          {total != null && <small>{total.toLocaleString("pt-BR")}</small>}
          {id === value && <Check size={17} />}
        </button>
      </li>
    </React.Fragment>
  );
  return (
    <div className="picker-backdrop" onClick={onClose}>
      <section
        className="picker"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2>{label.replace("Filtrar por ", "Escolher ")}</h2>
          <button
            className="close-picker"
            aria-label="Fechar seletor"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>
        <div className="picker-search">
          <Search size={18} />
          <input
            name="picker-search"
            aria-label={`Buscar em ${all.toLowerCase()}`}
            placeholder={`Buscar entre ${options.length} opções`}
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={!window.matchMedia("(pointer: coarse)").matches}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
        <ul role="listbox" aria-label={label}>
          {!wanted && option("", all)}
          {shown.map((o, i) =>
            option(
              o.id,
              text(o.id),
              o.total,
              !wanted && o.group !== shown[i - 1]?.group && o.group,
            ),
          )}
          {!shown.length && (
            <li className="picker-empty">
              Nada encontrado para “{term.trim()}”.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

// Busca, filtros e página moram na URL: dá para compartilhar o link e o
// "voltar" do navegador desfaz a última mudança.
const URL_KEYS = [
  "q",
  "level",
  "discipline",
  "year",
  "source",
  "banca",
  "orgao",
  "cargo",
  "assunto",
  "figura",
  "classe",
];
function readUrl() {
  const params = new URLSearchParams(location.search);
  const state = Object.fromEntries(
    URL_KEYS.map((k) => [k, params.get(k) || ""]),
  );
  return { ...state, page: Math.max(1, parseInt(params.get("page")) || 1) };
}
function toUrl(state) {
  const params = new URLSearchParams();
  for (const k of URL_KEYS) if (state[k]) params.set(k, state[k]);
  if (state.page > 1) params.set("page", state.page);
  const search = params.toString();
  return location.pathname + (search ? "?" + search : "");
}
const UPDATING =
  "O site está sendo atualizado. Volta sozinho em alguns segundos. Sua lista está guardada.";
// "salva hoje às 14:32", "salva ontem às 18:40", "salva em 4 de dezembro".
function savedWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((day(new Date()) - day(date)) / 86400000);
  const time = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (days === 0) return `salva hoje às ${time}`;
  if (days === 1) return `salva ontem às ${time}`;
  return `salva em ${date.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}`;
}
// "1 questão", "21.661 questões".
const found = (n) =>
  `${n.toLocaleString("pt-BR")} ${n === 1 ? "questão" : "questões"}`;
// Frase do topo da prova montada: conta quantas trazem a palavra do assunto.
function buildNote(list) {
  const ids = (list.suggested || []).filter((id) =>
    list.questionIds.includes(id),
  );
  const why = list.why || {};
  if (!list.subject || !ids.some((id) => why[id])) return "";
  const direct = ids.filter((id) => why[id]?.direct).length;
  const word = `“${list.subject}”`;
  if (direct === ids.length)
    return ids.length === 1
      ? `Ela fala em ${word}.`
      : `As ${ids.length} falam em ${word}.`;
  if (!direct)
    return `Nenhuma questão fala em ${word} com essa palavra. O site trouxe as de palavras parecidas; cada uma diz qual.`;
  const other = ids.length - direct;
  return `${direct} das ${ids.length} falam em ${word}. ${other === 1 ? "1 entrou por palavra parecida e está marcada." : other + " entraram por palavra parecida e estão marcadas."}`;
}
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// Lista mandada por link: ?lista=<códigos separados por ponto>&titulo=<título>.
// O link carrega a lista inteira, então não depende de salvar nem de conta.
function sharedLink(list) {
  const params = new URLSearchParams({
    lista: list.questionIds.join("."),
    titulo: list.title || "",
  });
  return `${location.origin}/?${params}`;
}
// Lê a lista do endereço e já a tira de lá: recarregar não troca a lista de novo.
function takeSharedList() {
  const params = new URLSearchParams(location.search);
  const ids = (params.get("lista") || "").split(".").filter(Boolean);
  if (!ids.length) return null;
  const title = (params.get("titulo") || "").trim();
  params.delete("lista");
  params.delete("titulo");
  const rest = params.toString();
  history.replaceState(
    history.state,
    "",
    location.pathname + (rest ? "?" + rest : ""),
  );
  return { questionIds: [...new Set(ids)].slice(0, 200), title };
}
// "Página N de M" com campo para ir direto a uma página.
function PageJump({ page, pages, disabled, onGo }) {
  const [text, setText] = useState(String(page));
  useEffect(() => setText(String(page)), [page]);
  const go = () => {
    const n = Math.min(pages, Math.max(1, parseInt(text) || page));
    setText(String(n));
    if (n !== page) onGo(n);
  };
  return (
    <form
      className="page-jump"
      onSubmit={(e) => {
        e.preventDefault();
        document.activeElement?.blur();
      }}
    >
      Página
      <input
        name="page"
        aria-label={`Ir para a página (1 a ${pages})`}
        inputMode="numeric"
        enterKeyHint="go"
        autoComplete="off"
        disabled={disabled}
        value={text}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
        onFocus={(e) => e.target.select()}
        onBlur={go}
      />
      de {pages.toLocaleString("pt-BR")}
    </form>
  );
}

// Professor(a) e escola ficam lembrados neste aparelho e já vêm preenchidos na
// próxima lista. A turma não: muda de lista para lista.
function rememberedHeader() {
  try {
    const { teacher = "", school = "" } =
      JSON.parse(localStorage.getItem("lista-livre-header")) || {};
    return { teacher: String(teacher), school: String(school) };
  } catch {
    return { teacher: "", school: "" };
  }
}
// Códigos das provas que o site guardou sozinho neste aparelho.
function autoSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem("lista-livre-auto"));
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}
// Últimas turmas digitadas neste aparelho, para escolher com um toque.
function recentClasses() {
  try {
    const saved = JSON.parse(localStorage.getItem("lista-livre-classes"));
    return Array.isArray(saved) ? saved.map(String).slice(0, 4) : [];
  } catch {
    return [];
  }
}
const empty = () => ({
  title: "Minha lista de exercícios",
  ...rememberedHeader(),
  className: "",
  instructions:
    "Leia as questões com atenção e assinale a alternativa correta.",
  questionIds: [],
});
async function api(path, options) {
  // Leitura que falha por instantes (rede, servidor reiniciando numa
  // atualização: 502/503/504) é repetida sozinha antes de virar erro.
  const reading = !options?.method || options.method === "GET";
  let r;
  for (const wait of reading ? [700, 1800, 0] : [0]) {
    try {
      r = await fetch("/api" + path, options);
    } catch {
      r = null;
    }
    if (r && ![502, 503, 504].includes(r.status)) break;
    if (wait) await new Promise((done) => setTimeout(done, wait));
  }
  if (!r) throw Error("Sem conexão. Verifique a internet e tente de novo.");
  // Servidor reiniciando (atualização do site): quem chama pode esperar.
  if ([502, 503, 504].includes(r.status))
    throw Object.assign(
      Error("O site está demorando para voltar. Tente de novo em instantes."),
      { updating: true },
    );
  if (!r.ok) {
    let message;
    try {
      message = (await r.json()).error;
    } catch {}
    throw Error(message || "Não foi possível concluir. Tente novamente.");
  }
  return r.json();
}
// A ENEM API troca figura perdida por um SVG de erro ("Sorry! This image is
// broken."): não é a figura da questão e nunca vai para o cartão nem para a folha.
const isBrokenFigure = (src) => /\/broken-image\./.test(src || "");
// Figura da questão aberta: avisa quando não carrega e amplia ao toque.
const ZoomContext = createContext(null);
function Figure({ src, alt }) {
  const zoom = useContext(ZoomContext);
  const [failed, setFailed] = useState(isBrokenFigure(src));
  const [attempt, setAttempt] = useState(0);
  if (failed)
    return (
      <span className="figure-missing" role="img" aria-label={alt}>
        Figura indisponível.
        <button
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Tentar de novo
        </button>
      </span>
    );
  const img = (
    <img key={attempt} src={src} alt={alt} onError={() => setFailed(true)} />
  );
  return zoom ? (
    <button
      className="figure-zoom"
      aria-label={`Ampliar: ${alt}`}
      onClick={() => zoom({ src, alt })}
    >
      {img}
    </button>
  ) : (
    img
  );
}
// <sup>…</sup> e <sub>…</sub> do acervo (expoente e índice) viram elemento;
// qualquer outro HTML do texto continua sem efeito.
function remarkSupSub() {
  const walk = (node) => {
    if (!node.children) return;
    const out = [];
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      const tag =
        child.type === "html" && child.value.match(/^<(sup|sub)>$/)?.[1];
      const end = tag
        ? node.children.findIndex(
            (c, j) => j > i && c.type === "html" && c.value === `</${tag}>`,
          )
        : -1;
      if (end > 0) {
        out.push({
          type: "emphasis",
          data: { hName: tag },
          children: node.children.slice(i + 1, end),
        });
        i = end;
      } else {
        walk(child);
        out.push(child);
      }
    }
    node.children = out;
  };
  return walk;
}
function Rich({ text, figure }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkSupSub]}
      components={{
        img: ({ src, alt }) =>
          figure ? (
            <Figure src={src} alt={alt || figure} />
          ) : isBrokenFigure(src) ? null : (
            <img src={src} alt={alt} />
          ),
      }}
    >
      {joinHyphenation(text || "")}
    </Markdown>
  );
}
function QuestionBody({ q, answers = false, printing = false }) {
  const referenced = q.context || "";
  // Na folha impressa as imagens ficam como estão: printList confere se carregaram.
  const figure = printing ? undefined : `Figura da questão ${q.index}`;
  return (
    <div className="question-body">
      <Rich text={q.context} figure={figure} />
      {(q.files || [])
        .filter((f) => !referenced.includes(f))
        .map((f, i) =>
          printing ? (
            <img
              key={i}
              src={f}
              alt={`Figura da questão ${q.index}`}
              loading="eager"
            />
          ) : (
            <Figure key={i} src={f} alt={figure} />
          ),
        )}
      <Rich text={q.alternativesIntroduction} figure={figure} />
      <div className="alternatives">
        {(q.alternatives || []).map((a) => (
          <div
            key={a.letter}
            className={
              "alternative " + (answers && a.isCorrect ? "correct" : "")
            }
          >
            <b>{a.letter}</b>
            <div>
              <Rich
                // "100." sozinho não é item de lista numerada.
                text={a.text?.replace(/^(\s*\d+)([.)])(?=\s|$)/, "$1\\$2")}
                figure={figure && `Figura da alternativa ${a.letter}`}
              />
              {a.file &&
                (printing ? (
                  <img src={a.file} alt={`Figura da alternativa ${a.letter}`} />
                ) : (
                  <Figure
                    src={a.file}
                    alt={`Figura da alternativa ${a.letter}`}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
      {!printing && q.qualityWarnings?.length > 0 && (
        <p className="warning">
          <strong>Atenção:</strong> {q.qualityWarnings.join(" ")} Confira a
          prova original antes de usar.
        </p>
      )}
    </div>
  );
}
const LEVELS = ["fundamental", "medio", "superior"];
const levelNames = {
  fundamental: "Ensino fundamental",
  medio: "Ensino médio",
  superior: "Ensino superior e profissional",
};
const levelShort = {
  fundamental: "Fundamental",
  medio: "Médio",
  superior: "Superior",
};
const BASIC = new Set([
  "matematica",
  "linguagens",
  "ciencias-humanas",
  "ciencias-natureza",
]);
// Rodapé da folha: texto curto de direitos + a marca. Nada de URL de
// servidor (IP, sslip, localhost) na folha do aluno.
const SHEET_BRAND = "Lista Livre · lista.spyrotech.com.br";
function printRights(qs) {
  const inep = qs.some((q) => !q.rights?.restricted);
  const restricted = qs.some((q) => q.rights?.restricted);
  return [
    "Fonte e atribuição em cada questão.",
    inep && "INEP: CC BY-ND 3.0.",
    restricted && "Demais: uso educacional.",
  ]
    .filter(Boolean)
    .join(" ");
}
function AnswerGrid({ questions }) {
  return (
    <div className="answer-key-grid">
      {questions.map((q, i) => (
        <p key={q.id} className={isAnnulled(q) ? "annulled" : ""}>
          <b>{String(i + 1).padStart(2, "0")}</b>
          <span>{isAnnulled(q) ? "Anulada" : answerKey(q)}</span>
        </p>
      ))}
    </div>
  );
}
// Uma versão da prova (A, B…). Na impressão a faixa do alto se repete em toda
// página da versão; com uma versão só, nada muda na folha.
function Versao({ letra, title, rights, children }) {
  if (!letra) return children;
  return (
    <div className="print-version">
      <div className="version-bar">
        <p>
          <b>Versão {letra}</b>
          <span>{title}</span>
          <small>{rights}</small>
        </p>
      </div>
      <div className="version-body">{children}</div>
    </div>
  );
}
function printFooter(qs) {
  return `${printRights(qs)} ${SHEET_BRAND}`;
}
// Junta a hifenização de quebra de linha do texto de origem, só na
// exibição: "funda – mentais" → "fundamentais". Regra conservadora:
// fragmento minúsculo + traço + espaço/quebra + fragmento minúsculo, e só
// junta se a palavra inteira estiver nesta lista. A lista saiu de uma
// varredura do acervo (padrão acima cuja junção existe como palavra no
// próprio acervo); todo o resto, inclusive travessão de verdade
// ("sociedade em rede – a era", "forte – juntos"), fica como está.
const HIFENIZADAS = new Set([
  "capacidade",
  "contaminando",
  "exclusivamente",
  "fundamentais",
  "independentes",
  "organização",
  "posicionamento",
]);
function joinHyphenation(text) {
  if (!text) return text;
  return text.replace(
    /(?<!\p{L})(\p{Ll}{3,}) ?[–-]\s{1,3}(\p{Ll}{4,})(?!\p{L})/gu,
    (m, a, b) => (HIFENIZADAS.has(a + b) ? a + b : m),
  );
}
const KOFI = "https://ko-fi.com/spyrotech";
// Apoio voluntário: link simples, sem script nem imagem do Ko-fi.
function Apoio({ className = "" }) {
  return (
    <p className={`apoio ${className}`}>
      O Lista Livre é grátis. Se ajudou,{" "}
      <a href={KOFI} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 8h1a3 3 0 0 1 0 6h-1M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8Zm6 3.2c-.7-1-2.4-.6-2.4.7 0 1.2 2.4 2.6 2.4 2.6s2.4-1.4 2.4-2.6c0-1.3-1.7-1.7-2.4-.7Z"
          />
        </svg>
        apoie no Ko-fi
      </a>
      .
    </p>
  );
}

function App() {
  const fs = useFullscreen();
  const documentVersion = useRef(0);
  // Antes de ler busca e filtros: a lista recebida sai do endereço.
  const [received, setReceived] = useState(takeSharedList);
  const initial = useRef(readUrl()).current;
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#171120" : "#6d28d9";
  }, [theme]);
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = (event) => {
      let preference;
      try {
        preference = localStorage.getItem("lista-livre-theme");
      } catch {}
      if (preference !== "light" && preference !== "dark")
        setTheme(event.matches ? "dark" : "light");
    };
    system.addEventListener("change", followSystem);
    return () => system.removeEventListener("change", followSystem);
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("lista-livre-theme", next);
    } catch {}
  }
  const [apoio, setApoio] = useState(false);
  const [stats, setStats] = useState({
      total: 0,
      years: [],
      disciplines: [],
      sources: [],
    }),
    [query, setQuery] = useState(initial.q),
    [discipline, setDiscipline] = useState(initial.discipline),
    [year, setYear] = useState(initial.year),
    [source, setSource] = useState(initial.source),
    [level, setLevel] = useState(initial.level),
    [banca, setBanca] = useState(initial.banca),
    [orgao, setOrgao] = useState(initial.orgao),
    [cargo, setCargo] = useState(initial.cargo),
    [assunto, setAssunto] = useState(initial.assunto),
    // "1" = só questões com figura.
    [figura, setFigura] = useState(initial.figura),
    // "aberta" = só questões de fonte aberta (recurso "so-abertas").
    [classe, setClasse] = useState(initial.classe),
    // Total da mesma busca sem a caixa "Só fontes abertas" (para a dica).
    [semClasse, setSemClasse] = useState(0),
    [page, setPage] = useState(initial.page),
    [result, setResult] = useState({ items: [], total: 0, pages: 1 }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [list, setList] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem("lista-livre-draft")) || empty();
      } catch {
        return empty();
      }
    }),
    [selected, setSelected] = useState({}),
    [modal, setModal] = useState(null),
    // "Conferir gabarito" aberto no modal: marca as alternativas certas
    // (na somatória, as proposições que compõem a soma).
    [keyOpen, setKeyOpen] = useState(false),
    [saved, setSaved] = useState([]),
    [preview, setPreview] = useState(false),
    // A escolha do gabarito sobrevive a recarregar a página.
    // Folha de respostas (bolinhas) no fim da prova; recurso "folha-respostas".
    [answerSheet, setAnswerSheet] = useState(false),
    [answers, setAnswers] = useState(() => {
      try {
        return localStorage.getItem("lista-livre-answers") === "1";
      } catch {
        return false;
      }
    }),
    // Versões da prova na impressão: 1, 2 ou 4.
    [quantas, setQuantas] = useState(1),
    [busy, setBusy] = useState(false),
    [over, setOver] = useState(false),
    // Celular: a lista vira uma folha inferior, aberta pela barra fixa.
    [listOpen, setListOpen] = useState(false),
    [filtersOpen, setFiltersOpen] = useState(false),
    // Busca que falhou: some com os resultados antigos e oferece nova tentativa.
    [searchFailed, setSearchFailed] = useState(false),
    [attempt, setAttempt] = useState(0),
    // Lista antes da última remoção, para o "Desfazer" do aviso.
    [undo, setUndo] = useState(null),
    // Site em atualização: a busca espera e repete sozinha, sem mostrar erro.
    [updating, setUpdating] = useState(false),
    // "Montar prova para mim": campos da janela e sugestão à espera de confirmação.
    [build, setBuild] = useState(null),
    // Prova montada pelo site abre com as questões inteiras; isto as fecha.
    [compact, setCompact] = useState(false),
    [deleting, setDeleting] = useState(null),
    // Figura ampliada em tela cheia.
    [zoomed, setZoomed] = useState(null),
    // Seletor com busca aberto: "discipline", "orgao" ou "cargo".
    [picker, setPicker] = useState(null);
  // "Voltar" do aparelho fecha a camada de cima (figura, prévia, questão,
  // filtros, lista) em vez de sair do site: uma entrada no histórico por camada.
  const layers = [
    [listOpen, () => setListOpen(false)],
    [filtersOpen, () => setFiltersOpen(false)],
    [!!picker, () => setPicker(null)],
    [!!modal, () => setModal(null)],
    [preview, () => setPreview(false)],
    [!!zoomed, () => setZoomed(null)],
  ].filter(([open]) => open);
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const pushed = useRef(0);
  const skipPop = useRef(0);
  useEffect(() => {
    const depth = layers.length;
    while (pushed.current < depth)
      history.pushState({ layer: ++pushed.current }, "");
    if (pushed.current > depth) {
      const extra = pushed.current - depth;
      pushed.current = depth;
      skipPop.current++;
      history.go(-extra);
    }
  }, [layers.length]);
  const wanted = toUrl({
    q: query,
    level,
    discipline,
    year,
    source,
    banca,
    orgao,
    cargo,
    assunto,
    figura,
    classe,
    page,
  });
  // Recursos ligados no servidor (variável RECURSOS); vazio por padrão.
  const recursos = stats.recursos || [];
  const wantedRef = useRef(wanted);
  wantedRef.current = wanted;
  const here = () => location.pathname + location.search;
  // Sessão de digitação na busca vira uma entrada só no histórico.
  const lastWrite = useRef({ url: here(), typing: false });
  useEffect(() => {
    if (wanted === here()) return;
    const parts = (url) => {
      const params = new URLSearchParams(url.split("?")[1] || "");
      const q = params.get("q") || "";
      params.delete("q");
      params.delete("page");
      return [q, params.toString()];
    };
    const [q, filters] = parts(wanted);
    const [lastQ, lastFilters] = parts(lastWrite.current.url);
    const typing = q !== lastQ && filters === lastFilters;
    // Com uma camada aberta (ex.: folha de filtros) a entrada do topo é dela:
    // só troca o endereço; a entrada própria entra quando a camada fechar.
    if (
      pushed.current ||
      skipPop.current ||
      (typing && lastWrite.current.typing)
    )
      history.replaceState(history.state, "", wanted);
    else history.pushState(null, "", wanted);
    lastWrite.current = { url: wanted, typing };
  }, [wanted]);
  useEffect(() => {
    // Depois de fechar camadas, a entrada em que caímos tem o endereço antigo.
    const settle = () => {
      if (pushed.current || wantedRef.current === here()) return;
      history.pushState(null, "", wantedRef.current);
      lastWrite.current = { url: wantedRef.current, typing: false };
    };
    const onPop = () => {
      if (skipPop.current) {
        skipPop.current--;
        return settle();
      }
      if (pushed.current) {
        pushed.current--;
        layersRef.current.at(-1)?.[1]();
        return settle();
      }
      // "Voltar"/"avançar" entre buscas: a URL manda.
      const state = readUrl();
      setQuery(state.q);
      setLevel(state.level);
      setDiscipline(state.discipline);
      setYear(state.year);
      setSource(state.source);
      setBanca(state.banca);
      setOrgao(state.orgao);
      setCargo(state.cargo);
      setAssunto(state.assunto);
      setFigura(state.figura);
      setClasse(state.classe);
      setPage(state.page);
      lastWrite.current = { url: here(), typing: false };
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const resultsRef = useRef(null);
  const updateWaits = useRef(0);
  const toResults = () =>
    resultsRef.current?.scrollIntoView({ block: "start" });
  const activeFilters = [
    level,
    discipline,
    year,
    source,
    banca,
    orgao,
    cargo,
    assunto,
    figura,
    classe,
  ].filter(Boolean).length;
  function clearFilters() {
    setDiscipline("");
    setYear("");
    setSource("");
    setLevel("");
    setBanca("");
    setOrgao("");
    setCargo("");
    setAssunto("");
    setFigura("");
    setClasse("");
    setPage(1);
  }
  useEffect(() => setKeyOpen(false), [modal]);
  // Janela ou prévia aberta: o aviso anterior some, para não cobrir o que a
  // janela pergunta nem a barra da prévia.
  useEffect(() => {
    if (modal || preview) {
      setNotice("");
      setUndo(null);
    }
  }, [modal, preview]);
  useEffect(() => {
    // Já deixa o gerador de .docx baixado: uma atualização do site durante a
    // conferência da folha não quebra o botão.
    if (preview) import("./docxExport.js").catch(() => {});
    if (!preview && !modal && !picker) return;
    const html = document.documentElement;
    html.classList.add("preview-open");
    return () => html.classList.remove("preview-open");
  }, [preview, !!modal, !!picker]);
  useEffect(() => {
    if (!listOpen && !filtersOpen) return;
    const html = document.documentElement;
    html.classList.add("sheet-open");
    return () => html.classList.remove("sheet-open");
  }, [listOpen, filtersOpen]);
  useEffect(() => {
    if (classe !== "aberta") return setSemClasse(0);
    let live = true;
    api(
      `/questions?${new URLSearchParams({ q: query, discipline, year, source, level, banca, orgao, cargo, assunto, figura, limit: 1 })}`,
    )
      .then((d) => live && setSemClasse(d.total))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [
    classe,
    query,
    discipline,
    year,
    source,
    level,
    banca,
    orgao,
    cargo,
    assunto,
    figura,
  ]);
  useEffect(() => {
    api(
      `/stats?${new URLSearchParams({ level, discipline, year, source, banca, orgao, cargo, assunto, figura, classe })}`,
    )
      .then(setStats)
      // Site em atualização: a busca cuida do aviso e repete (attempt).
      .catch((e) => e.updating || setError(e.message));
  }, [
    level,
    discipline,
    year,
    source,
    banca,
    orgao,
    cargo,
    assunto,
    figura,
    classe,
    attempt,
  ]);
  useEffect(() => {
    let active = true;
    let retry;
    let waiting = false;
    setLoading(true);
    const t = setTimeout(
      () =>
        api(
          `/questions?${new URLSearchParams({ q: query, discipline, year, source, level, banca, orgao, cargo, assunto, figura, classe, page, limit: 12 })}`,
        )
          .then((data) => {
            if (active) {
              setResult(data);
              // Link com página além do fim cai na última.
              if (page > Math.max(1, data.pages))
                setPage(Math.max(1, data.pages));
              setError("");
              setSearchFailed(false);
              setUpdating(false);
              updateWaits.current = 0;
              setSelected((old) => ({
                ...old,
                ...Object.fromEntries(data.items.map((q) => [q.id, q])),
              }));
            }
          })
          .catch((e) => {
            if (!active) return;
            // Atualização do site: repete sozinho por cerca de 1 minuto
            // (cada volta são ~3 s de tentativas da leitura mais 3 s de espera).
            if (e.updating && updateWaits.current < 10) {
              updateWaits.current++;
              waiting = true;
              setUpdating(true);
              retry = setTimeout(() => setAttempt((n) => n + 1), 3000);
              return;
            }
            updateWaits.current = 0;
            setUpdating(false);
            setError(e.message);
            setSearchFailed(true);
            setResult({ items: [], total: 0, pages: 1 });
          })
          .finally(() => active && !waiting && setLoading(false)),
      220,
    );
    return () => {
      active = false;
      clearTimeout(t);
      clearTimeout(retry);
    };
  }, [
    query,
    discipline,
    year,
    source,
    level,
    banca,
    orgao,
    cargo,
    assunto,
    figura,
    classe,
    page,
    attempt,
  ]);
  useEffect(() => {
    localStorage.setItem("lista-livre-draft", JSON.stringify(list));
  }, [list]);
  useEffect(() => {
    try {
      localStorage.setItem("lista-livre-answers", answers ? "1" : "0");
    } catch {}
  }, [answers]);
  useEffect(() => {
    if (!list.teacher && !list.school) return;
    try {
      localStorage.setItem(
        "lista-livre-header",
        JSON.stringify({ teacher: list.teacher, school: list.school }),
      );
    } catch {}
  }, [list.teacher, list.school]);
  useEffect(() => {
    let active = true;
    Promise.allSettled(
      list.questionIds
        .filter((id) => !selected[id])
        .map((id) => api("/questions/" + encodeURIComponent(id))),
    ).then((results) => {
      if (!active) return;
      const qs = results
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);
      if (qs.length)
        setSelected((old) => ({
          ...old,
          ...Object.fromEntries(qs.map((q) => [q.id, q])),
        }));
      if (results.some((r) => r.status === "rejected"))
        setError(
          "Uma questão desta lista não está disponível. Remova o item que não carregou para imprimir.",
        );
    });
    return () => {
      active = false;
    };
  }, [list.questionIds, selected]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(
        () => {
          setNotice("");
          setUndo(null);
        },
        undo ? 6000 : 3500,
      );
      return () => clearTimeout(t);
    }
  }, [notice, undo]);
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") {
        // Com o seletor aberto, Esc fecha só ele e mantém a folha de filtros.
        if (picker) return setPicker(null);
        setZoomed(null);
        setModal(null);
        setPreview(false);
        setListOpen(false);
        setFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [picker]);
  const change = (key, value) => setList((old) => ({ ...old, [key]: value }));
  function add(id, before) {
    if (id === before) return;
    setList((old) => {
      let ids = old.questionIds.filter((x) => x !== id);
      const index = before ? ids.indexOf(before) : -1;
      if (index >= 0) ids.splice(index, 0, id);
      else ids.push(id);
      return { ...old, questionIds: ids };
    });
  }
  function remove(id) {
    setUndo(list);
    setNotice("Questão removida da lista.");
    change(
      "questionIds",
      list.questionIds.filter((x) => x !== id),
    );
  }
  function move(id, delta) {
    const ids = [...list.questionIds],
      i = ids.indexOf(id),
      j = i + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    change("questionIds", ids);
  }
  function drag(e, id) {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "copyMove";
  }
  function drop(e, before) {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    const id = e.dataTransfer.getData("text/plain");
    if (selected[id]) add(id, before);
  }
  async function save() {
    const version = documentVersion.current;
    const snapshot = list;
    setBusy(true);
    try {
      const value = await api(list.id ? "/lists/" + list.id : "/lists", {
        method: list.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...list,
          spare: undefined,
          suggested: undefined,
          why: undefined,
          subject: undefined,
        }),
      });
      if (documentVersion.current === version)
        setList((current) =>
          current === snapshot
            ? {
                ...value,
                spare: list.spare,
                suggested: list.suggested,
                why: list.why,
                subject: list.subject,
              }
            : {
                ...current,
                id: value.id,
                createdAt: value.createdAt,
                updatedAt: value.updatedAt,
              },
        );
      setNotice("Lista salva no servidor do Lista Livre.");
      return value;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function exportDocx() {
    setBusy(true);
    try {
      track("docx");
      const { buildDocx } = await import("./docxExport.js");
      const blob = await buildDocx({
        list,
        versions: folhas,
        answers,
        label: (q) =>
          [exam(q), areaLabel(q), `${kind(q)} ${q.index}`]
            .filter(Boolean)
            .join(" · "),
        footer: printRights(picked),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName(list).replace(/\.lista-livre\.json$/, ".docx");
      a.click();
      URL.revokeObjectURL(url);
      setNotice("Arquivo .docx baixado.");
      setApoio(true);
    } catch (e) {
      // Site atualizado no meio do uso: o pedaço antigo do .docx não existe mais.
      setError(
        /import|module/i.test(e.message)
          ? "O site foi atualizado enquanto você usava. Recarregue a página (sua lista fica guardada) e baixe o .docx de novo."
          : "Não foi possível gerar o .docx: " + e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  function exportList() {
    const blob = new Blob([toFile(list)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName(list);
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Arquivo da lista baixado.");
  }
  async function importList(file) {
    try {
      await openImported(fromFile(await file.text()));
    } catch (e) {
      setError(e.message);
    }
  }
  // Abre uma lista vinda de arquivo ou de link, só com as questões que existem
  // neste acervo. `label` muda o aviso ("Lista importada" / "Lista recebida").
  async function openImported(imported, label = "Lista importada") {
    try {
      const results = await Promise.allSettled(
        imported.questionIds.map((id) =>
          api("/questions/" + encodeURIComponent(id)),
        ),
      );
      const found = results
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);
      setSelected((old) => ({
        ...old,
        ...Object.fromEntries(found.map((q) => [q.id, q])),
      }));
      const ids = new Set(found.map((q) => q.id));
      documentVersion.current++;
      setList({
        ...empty(),
        ...imported,
        questionIds: imported.questionIds.filter((id) => ids.has(id)),
      });
      const missing = imported.questionIds.length - ids.size;
      setNotice(
        missing
          ? `${label}. ${missing} questão(ões) não estão neste acervo e ficaram de fora.`
          : label === "Lista importada"
            ? "Lista importada. Salve para guardá-la no servidor."
            : `${label}: ${imported.title || "sem título"} · ${plural(ids.size, "questão", "questões")}`,
      );
    } catch (e) {
      setError(e.message);
    }
  }
  // No celular a lista é uma folha: abre-a para a pessoa ver o que carregou.
  const showList = () =>
    window.matchMedia("(max-width: 820px)").matches && setListOpen(true);
  function openReceived() {
    const { questionIds, title } = received;
    setReceived(null);
    setModal(null);
    showList();
    openImported(
      { questionIds, ...(title ? { title } : {}) },
      "Lista recebida",
    );
  }
  // Link recebido: abre direto se não há lista em andamento; senão pergunta.
  useEffect(() => {
    if (!received) return;
    if (list.questionIds.length) setModal("received");
    else openReceived();
  }, []);
  // Abre a janela com o assunto da busca e as últimas escolhas deste aparelho.
  function openBuild() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem("lista-livre-build")) || {};
    } catch {}
    const header = rememberedHeader();
    setBuild({
      // Vindo da prévia ("Montar outra prova") o assunto começa vazio.
      subject: preview ? "" : query.replace(/#/g, "").replace(/-/g, " ").trim(),
      level: LEVELS.includes(saved.level) ? saved.level : "medio",
      n: [5, 10, 15, 20].includes(saved.n) ? saved.n : 10,
      teacher: header.teacher,
      school: header.school,
      className: "",
      // Professor e escola já lembrados aparecem numa linha, com "Mudar".
      editHeader: !(header.teacher && header.school),
      classes: recentClasses(),
      message: "",
      pending: null,
    });
    setPreview(false);
    setModal("build");
  }
  // Provas guardadas sozinhas pelo site ("Montar outra prova") não se
  // acumulam: ficam as 3 últimas deste aparelho; as mais antigas são apagadas.
  // Lista que a pessoa salvou pelo botão nunca entra nessa conta.
  function keepAuto(id) {
    const ids = [id, ...autoSaved().filter((x) => x !== id)];
    for (const old of ids.slice(3))
      fetch("/api/lists/" + old, { method: "DELETE" }).catch(() => {});
    try {
      localStorage.setItem("lista-livre-auto", JSON.stringify(ids.slice(0, 3)));
    } catch {}
  }
  async function saveByHand() {
    const value = await save();
    if (value)
      try {
        localStorage.setItem(
          "lista-livre-auto",
          JSON.stringify(autoSaved().filter((x) => x !== value.id)),
        );
      } catch {}
  }
  async function runBuild() {
    const subject = build.subject.trim();
    setBusy(true);
    try {
      localStorage.setItem(
        "lista-livre-build",
        JSON.stringify({ level: build.level, n: build.n }),
      );
    } catch {}
    try {
      const found = await api(
        `/suggest?${new URLSearchParams({ q: subject, level: build.level, n: build.n, classe })}`,
      );
      if (!found.items.length)
        return setBuild({
          ...build,
          message: `Não achei questão sobre “${subject}” no ${levelNames[build.level]}. Tente outra palavra ou outro nível.`,
        });
      // Lista em andamento: guarda em "Listas" antes de trocar; se não der
      // para guardar, pergunta.
      if (list.questionIds.length) {
        const wasSaved = Boolean(list.id);
        const kept = list.title.trim() && (await save());
        if (kept) {
          // Prova nunca salva pela pessoa: fica como guardada automaticamente.
          if (!wasSaved) keepAuto(kept.id);
          return applyBuild(found, true);
        }
        setBuild({ ...build, pending: found, message: "" });
        return setModal("build-confirm");
      }
      applyBuild(found);
    } catch (e) {
      setBuild({ ...build, message: e.message });
    } finally {
      setBusy(false);
    }
  }
  function applyBuild(found, kept = false) {
    const subject = build.subject.trim();
    const ids = found.items.map((q) => q.id);
    setSelected((old) => ({
      ...old,
      ...Object.fromEntries(found.items.map((q) => [q.id, q])),
    }));
    setUndo(list);
    documentVersion.current++;
    setList({
      ...empty(),
      title: "Prova de " + subject.replace(/^./, (c) => c.toUpperCase()),
      teacher: build.teacher.trim(),
      school: build.school.trim(),
      className: build.className.trim(),
      questionIds: ids,
      // Reserva, sugeridas e o porquê ficam só no rascunho deste aparelho.
      spare: found.spare,
      suggested: ids,
      why: found.why,
      subject: found.subject,
    });
    if (build.className.trim())
      try {
        localStorage.setItem(
          "lista-livre-classes",
          JSON.stringify(
            [...new Set([build.className.trim(), ...recentClasses()])].slice(
              0,
              4,
            ),
          ),
        );
      } catch {}
    setCompact(false);
    setModal(null);
    setBuild(null);
    showList();
    setNotice(
      ids.length < build.n
        ? `Só achei ${plural(ids.length, "questão", "questões")} sobre “${subject}” neste nível. A prova ficou com ${ids.length}.`
        : `Prova montada: ${ids.length} questões${found.lead ? " de " + areaName(found.lead) : ""}.${kept ? " A anterior está guardada em Listas." : ""}`,
    );
  }
  // Questão sugerida pelo site aparece inteira na folha (enunciado, figura,
  // alternativas), a menos que a pessoa peça só a lista.
  const full = (id) => !compact && (list.suggested || []).includes(id);
  // A substituta é a próxima da fila de reserva, no mesmo lugar.
  const spareLeft = (list.spare || []).filter(
    (id) => !list.questionIds.includes(id),
  );
  function swap(id) {
    const [next, ...rest] = spareLeft;
    if (!next) return;
    setUndo(list);
    setList({
      ...list,
      questionIds: list.questionIds.map((x) => (x === id ? next : x)),
      suggested: (list.suggested || []).map((x) => (x === id ? next : x)),
      spare: rest,
    });
    setNotice("Questão trocada.");
  }
  async function deleteList(id) {
    try {
      const r = await fetch("/api/lists/" + id, { method: "DELETE" });
      if (!r.ok) throw Error("Não foi possível apagar. Tente novamente.");
      setSaved((old) => old.filter((item) => item.id !== id));
      // A lista aberta vira rascunho sem vínculo com a que foi apagada.
      if (list.id === id) setList((old) => ({ ...old, id: undefined }));
      setNotice("Lista apagada.");
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(null);
    }
  }
  async function sendToColleague() {
    const url = sharedLink(list);
    const n = list.questionIds.length;
    if (navigator.share) {
      try {
        await navigator.share({
          text: `Lista de exercícios "${list.title}" (${n} ${n === 1 ? "questão" : "questões"}), feita no Lista Livre. Toque no link para abrir:`,
          url,
        });
      } catch (e) {
        // Fechar a folha de compartilhar não é erro.
        if (e.name !== "AbortError") setModal("share");
      }
    } else setModal("share");
  }
  async function copyLink() {
    const url = sharedLink(list);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.querySelector(".share-link");
      field?.select();
      document.execCommand("copy");
    }
    setModal(null);
    setNotice("Link copiado. Cole na conversa com seu colega.");
  }
  async function openLists() {
    try {
      setSaved(await api("/lists"));
      setModal("lists");
    } catch (e) {
      setError(e.message);
    }
  }
  // H9: contagem agregada no próprio servidor; falha não atrapalha o uso.
  // "-so-abertas" conta a mesma ação quando a lista só tem fonte aberta.
  const track = (event) => {
    const send = (name) =>
      fetch("/api/metrics/" + name, { method: "POST" }).catch(() => {});
    send(event);
    if (picked.length && picked.every((q) => !q.rights?.restricted))
      send(event + "-so-abertas");
  };
  async function printList() {
    setBusy(true);
    track("impressao");
    if (folhas.length > 1) track("impressao-versoes");
    try {
      await document.fonts.ready;
      const images = [...document.querySelectorAll(".print-sheet img")];
      await Promise.all(images.map((img) => img.decode().catch(() => {})));
      if (images.some((img) => !img.naturalWidth)) {
        setError(
          "Uma imagem não carregou. Verifique a conexão e consulte a fonte antes de imprimir.",
        );
        setNotice("Impressão interrompida: há imagens indisponíveis.");
        return;
      }
      window.print();
      setApoio(true);
    } finally {
      setBusy(false);
    }
  }
  // Vale também para o Ctrl+P com a prévia aberta.
  useEffect(() => {
    if (!preview) return;
    window.addEventListener("beforeprint", montaPaginas);
    return () => {
      window.removeEventListener("beforeprint", montaPaginas);
      limpaPaginas();
    };
  }, [preview]);
  const picked = list.questionIds.map((id) => selected[id]).filter(Boolean);
  const pickedKey = picked.map((q) => q.id).join("|");
  const limiteVersoes = useMemo(
    () => (preview ? maxVersoes(picked) : 1),
    [preview, pickedKey],
  );
  // Somatória ("Soma 27: 01 + 02…") pede coluna mais larga no gabarito.
  const respostaLonga = picked.some((q) => answerKey(q).length > 8);
  const folhas = useMemo(
    () => (preview ? versoes(picked, quantas) : [picked]),
    [preview, pickedKey, quantas],
  );
  // Filtro ativo que zerou com os outros continua na lista de opções.
  const keep = (options, value) =>
    value && !options.some((o) => o.id === value)
      ? [{ id: value }, ...options]
      : options;
  const pickers = {
    discipline: {
      label: "Filtrar por área",
      all: "Todas as áreas",
      value: discipline,
      text: areaName,
      options: keep(
        [...stats.disciplines]
          .sort((a, b) => BASIC.has(b) - BASIC.has(a))
          .map((id) => ({
            id,
            group: BASIC.has(id)
              ? "Educação básica"
              : "Ensino superior e profissional",
          })),
        discipline,
      ),
      set: setDiscipline,
    },
    orgao: {
      label: "Filtrar por órgão",
      all: "Todos os órgãos",
      value: orgao,
      text: (id) => id,
      options: keep(stats.orgaos || [], orgao),
      set: (v) => {
        setOrgao(v);
        setCargo("");
      },
    },
    cargo: {
      label: "Filtrar por cargo",
      all: "Todos os cargos",
      value: cargo,
      text: (id) => id,
      options: keep(stats.cargos || [], cargo),
      set: setCargo,
    },
  };
  const pickerButton = (id) =>
    (pickers[id].options.length > 0 || pickers[id].value) && (
      <PickerButton id={id} {...pickers[id]} onOpen={() => setPicker(id)} />
    );
  const showVitrine = !query.trim() && activeFilters === 0 && stats.total > 0;
  const vitrineHasTags = showVitrine && (stats.assuntos || []).length > 0;
  return (
    <>
      <header className="topbar">
        <a href="/" className="brand">
          <span className="brand-mark">
            <Layers size={23} />
          </span>
          lista<span>livre</span>
          <small>BETA</small>
        </a>
        <nav>
          <button
            aria-label="Banco de questões"
            className="nav-active"
            onClick={() => {
              setModal(null);
              setPreview(false);
            }}
          >
            <BookOpen size={17} />
            <span className="nav-long">Banco de questões</span>
            <span className="nav-short">Banco</span>
          </button>
          <button aria-label="Minhas listas" onClick={openLists}>
            <FolderOpen size={17} />
            <span className="nav-long">Minhas listas</span>
            <span className="nav-short">Listas</span>
          </button>
        </nav>
        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
            }
            title={
              theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
            }
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <FullscreenButton fs={fs} />
          <div className="profile">
            P<span>Espaço do professor</span>
          </div>
        </div>
      </header>
      <main className="workspace">
        <section className="bank">
          <HomeScreenHint fs={fs} />
          <div className="eyebrow">MENOS FORMATAÇÃO. MAIS ENSINO.</div>
          <h1>
            Boas questões. <br />
            <span>Questões reais, prontas para a turma.</span>
          </h1>
          <p className="intro">
            Monte uma prova com questões reais em minutos, com gabarito em
            página separada. Grátis, sem cadastro.
          </p>
          {showVitrine && (
            <div className="vitrine" aria-label="O que tem no acervo">
              <ul className="vitrine-nums">
                <li>
                  <b>{stats.total.toLocaleString("pt-BR")}</b>
                  questões reais
                </li>
                {stats.years.length > 0 && (
                  <li>
                    <b>
                      {Math.min(...stats.years)}–{Math.max(...stats.years)}
                    </b>
                    provas de {stats.years.length} anos
                  </li>
                )}
                {(stats.sources || []).length > 0 && (
                  <li>
                    <b>{stats.sources.length}</b>
                    {stats.sources.length === 1 ? "fonte" : "fontes"} com
                    procedência
                  </li>
                )}
              </ul>
              {(stats.assuntos || []).length > 0 && (
                <div className="vitrine-ex">
                  <span>Experimente:</span>
                  {stats.assuntos.slice(0, 6).map((a) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setAssunto(a.id);
                        setPage(1);
                        toResults();
                      }}
                    >
                      #{tagLabel(a.id)}{" "}
                      <small>{a.total.toLocaleString("pt-BR")}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <form
            className="search-wrap"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              document.activeElement?.blur();
              toResults();
            }}
          >
            <Search size={21} />
            <input
              id="search"
              name="q"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Buscar questões"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Busque por assunto ou #hashtag"
            />
            <kbd>BUSCAR</kbd>
          </form>
          <button className="save-button build-entry" onClick={openBuild}>
            <Sparkles size={16} /> Montar prova para mim
          </button>
          <div className="filter-bar">
            <button
              className="filter-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal size={17} /> Filtros
              {activeFilters > 0 && <b>{activeFilters}</b>}
            </button>
            <span aria-hidden="true">
              {updating
                ? "Atualizando…"
                : loading
                  ? "Buscando…"
                  : searchFailed
                    ? "Busca não concluída"
                    : found(result.total)}
            </span>
          </div>
          {filtersOpen && (
            <div
              className="sheet-backdrop"
              onClick={() => setFiltersOpen(false)}
            />
          )}
          <div className={"filters " + (filtersOpen ? "open" : "")}>
            <div className="filters-head">
              <h2>Filtros</h2>
              <button
                className="close-sheet"
                aria-label="Fechar filtros"
                onClick={() => setFiltersOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <SlidersHorizontal size={17} />
            <Caption id="level" />
            <div
              id="filter-level"
              className="level-buttons"
              role="group"
              aria-label="Filtrar por nível"
            >
              {(stats.levels || [])
                .map((l) => l.id)
                .concat(
                  level && !(stats.levels || []).some((l) => l.id === level)
                    ? [level]
                    : [],
                )
                .sort((a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b))
                .map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={level === id}
                    onClick={() => {
                      setLevel(level === id ? "" : id);
                      setPage(1);
                    }}
                  >
                    {levelShort[id] || id}
                  </button>
                ))}
            </div>
            <p className="filter-hint">
              Para uma série, escolha o nível e busque pelo assunto da série.
            </p>
            {pickerButton("discipline")}
            <Caption id="year" />
            <select
              id="filter-year"
              name="year"
              aria-label="Filtrar por ano"
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos os anos</option>
              {year && !stats.years.map(String).includes(String(year)) && (
                <option value={year}>{year}</option>
              )}
              {stats.years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
            <label className="filter-check">
              <input
                type="checkbox"
                name="figura"
                checked={figura === "1"}
                onChange={(e) => {
                  setFigura(e.target.checked ? "1" : "");
                  setPage(1);
                }}
              />
              Só questões com figura
            </label>
            {recursos.includes("so-abertas") && (
              <label
                className="filter-check"
                title="Provas do INEP sob licença aberta (ENEM, ENCCEJA, ENADE e Revalida)"
              >
                <input
                  type="checkbox"
                  name="classe"
                  checked={classe === "aberta"}
                  onChange={(e) => {
                    setClasse(e.target.checked ? "aberta" : "");
                    setPage(1);
                  }}
                />
                Só fontes abertas
              </label>
            )}
            {recursos.includes("so-abertas") && (
              <ClasseHint
                on={classe === "aberta"}
                ficam={result.total}
                de={semClasse}
              />
            )}
            <Caption id="source" />
            <select
              id="filter-source"
              name="source"
              aria-label="Filtrar por prova"
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas as provas</option>
              {source &&
                !(stats.sources || []).some((x) => x.id === source) && (
                  <option value={source}>
                    {sourceNames[source] || source}
                  </option>
                )}
              {(stats.sources || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {sourceNames[s.id] || s.id} ({s.total})
                </option>
              ))}
            </select>
            <Facet
              id="banca"
              label="Filtrar por banca"
              all="Todas as bancas"
              value={banca}
              options={stats.bancas}
              onChange={(v) => {
                setBanca(v);
                setPage(1);
              }}
            />
            {pickerButton("orgao")}
            {pickerButton("cargo")}
            <Facet
              id="assunto"
              label="Filtrar por assunto"
              all="Todos os assuntos"
              value={assunto}
              options={stats.assuntos}
              format={(id) => "#" + tagLabel(id)}
              onChange={(v) => {
                setAssunto(v);
                setPage(1);
              }}
            />
            {activeFilters > 0 && (
              <button
                className="text-button clear-filters"
                onClick={clearFilters}
              >
                <X size={14} /> Limpar filtros
              </button>
            )}
            {searchFailed && !loading && (
              <div role="alert" className="error sheet-error">
                <span>{error || "Não foi possível buscar."}</span>
                <button
                  className="retry"
                  onClick={() => {
                    setError("");
                    setAttempt((n) => n + 1);
                  }}
                >
                  Tentar de novo
                </button>
              </div>
            )}
            {updating && <p className="updating sheet-updating">{UPDATING}</p>}
            <div className="filters-foot">
              <button
                className="save-button"
                disabled={!activeFilters}
                onClick={clearFilters}
              >
                Limpar
              </button>
              <button
                className="primary"
                onClick={() => {
                  setFiltersOpen(false);
                  // Só rola depois que a folha fechou e a página destravou.
                  setTimeout(toResults, 80);
                }}
              >
                {updating
                  ? "Atualizando…"
                  : loading
                    ? "Buscando…"
                    : searchFailed
                      ? "Fechar"
                      : `Ver ${found(result.total)}`}
              </button>
            </div>
          </div>
          {/* Na tela inicial o bloco "Experimente:" já mostra hashtags. */}
          {!vitrineHasTags && (
            <div className="suggestions">
              <span>Explore conexões</span>
              {["meio-ambiente", "energia", "tecnologia", "porcentagem"].map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setQuery("#" + t);
                      setPage(1);
                    }}
                  >
                    #{tagLabel(t)}
                  </button>
                ),
              )}
            </div>
          )}
          <div className="results-heading" ref={resultsRef}>
            <h2>
              {updating
                ? "Atualizando o site…"
                : loading
                  ? "Buscando questões…"
                  : searchFailed
                    ? "Não foi possível buscar"
                    : `${found(result.total)} ${result.total === 1 ? "encontrada" : "encontradas"}`}
            </h2>
            {/* Sem totais ainda: nada de "0 no acervo". */}
            {stats.total > 0 && (
              <span>{stats.total.toLocaleString("pt-BR")} no acervo</span>
            )}
          </div>
          {result.lead && !loading && (
            <p className="tag-note lead-note">
              Primeiro as de {areaName(result.lead)}.
              {(result.others || []).length > 0 && " Ver só as de:"}
              {(result.others || []).map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    setDiscipline(id);
                    setPage(1);
                  }}
                >
                  {areaName(id)}
                </button>
              ))}
            </p>
          )}
          {!result.lead &&
            !loading &&
            activeFilters > 0 &&
            !discipline &&
            !query.trim() &&
            stats.disciplines.filter((id) => BASIC.has(id)).length > 1 && (
              <p className="tag-note lead-note">
                Ver só as de:
                {stats.disciplines
                  .filter((id) => BASIC.has(id))
                  .map((id) => (
                    <button
                      key={id}
                      onClick={() => {
                        setDiscipline(id);
                        setPage(1);
                      }}
                    >
                      {areaName(id)}
                    </button>
                  ))}
              </p>
            )}
          {discipline && (query.trim() || activeFilters > 1) && !loading && (
            <p className="tag-note lead-note">
              Só as de {areaName(discipline)}.
              <button
                onClick={() => {
                  setDiscipline("");
                  setPage(1);
                }}
              >
                Ver todas as áreas
              </button>
            </p>
          )}
          <p className="tag-note">
            Assuntos e hashtags sugeridos automaticamente; revise a pertinência
            pedagógica.
          </p>
          {(query.trim() || activeFilters > 0) &&
            !loading &&
            result.items.length > 0 &&
            (() => {
              // O mesmo "Adicionar" de cada cartão, para a página inteira.
              const page = result.items.length;
              const missing = result.items
                .map((q) => q.id)
                .filter((id) => !list.questionIds.includes(id));
              const n = missing.length;
              return (
                <button
                  className="save-button add-page"
                  disabled={!n}
                  onClick={() => {
                    const room = 500 - list.questionIds.length;
                    if (room <= 0)
                      return setNotice(
                        "A lista chegou ao limite de 500 questões.",
                      );
                    const added = missing.slice(0, room);
                    setUndo(list);
                    change("questionIds", [...list.questionIds, ...added]);
                    setNotice(
                      `${added.length === 1 ? "1 adicionada" : added.length + " adicionadas"} · ${list.questionIds.length + added.length} na lista`,
                    );
                  }}
                >
                  {n ? <Plus size={16} /> : <Check size={16} />}
                  {!n
                    ? `As ${page} desta página já estão na lista`
                    : n === page
                      ? `Adicionar as ${page} desta página`
                      : n === 1
                        ? "Adicionar a outra questão desta página"
                        : `Adicionar as outras ${n} desta página`}
                </button>
              );
            })()}
          {updating && (
            <p className="updating" role="status">
              {UPDATING}
            </p>
          )}
          {error && !searchFailed && (
            <div role="alert" className="error">
              <span>{error}</span>
              {searchFailed && (
                <button
                  className="retry"
                  onClick={() => {
                    setError("");
                    setAttempt((n) => n + 1);
                  }}
                >
                  Tentar de novo
                </button>
              )}
              <button onClick={() => setError("")} aria-label="Fechar aviso">
                <X size={15} />
              </button>
            </div>
          )}
          <div className={"question-grid " + (loading ? "loading" : "")}>
            {result.items.map((q) => {
              const added = list.questionIds.includes(q.id);
              return (
                <article
                  className="question-card"
                  key={q.id}
                  draggable
                  onDragStart={(e) => drag(e, q.id)}
                >
                  <div className="card-top">
                    <div className="card-chips">
                      <span className="chip-exam">{exam(q)}</span>
                      <span className={"area " + q.discipline}>
                        {areaName(q.discipline)}
                      </span>
                      <Badges q={q} figure />
                    </div>
                    <GripVertical size={19} className="grip" />
                  </div>
                  <div className="exam-meta">
                    {kind(q)} {q.index}
                    {q.language && ` · ${q.language}`}
                  </div>
                  <button
                    className="question-excerpt"
                    onClick={() => setModal(q)}
                  >
                    <Rich
                      text={q.context || q.alternativesIntroduction || q.title}
                    />
                  </button>
                  <div className="tags">
                    {shownTags(q).map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setQuery("#" + t);
                          setPage(1);
                        }}
                      >
                        #{tagLabel(t)}
                      </button>
                    ))}
                  </div>
                  <footer>
                    <button className="text-button" onClick={() => setModal(q)}>
                      Ver questão <ArrowRight size={14} />
                    </button>
                    <button
                      className={"add-button " + (added ? "added" : "")}
                      aria-label={
                        added
                          ? "Remover questão " + q.index
                          : "Adicionar questão " + q.index
                      }
                      onClick={() => {
                        if (added) return remove(q.id);
                        add(q.id);
                        setUndo(null);
                        setNotice(
                          `Adicionada · ${list.questionIds.length + 1} na lista`,
                        );
                      }}
                    >
                      {added ? <Check size={16} /> : <Plus size={16} />}{" "}
                      {added ? "Adicionada" : "Adicionar"}
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
          {loading && !result.items.length && !searchFailed && (
            <>
              <p className="searching visually-hidden" role="status">
                Buscando questões…
              </p>
              {/* Esqueleto no lugar da tela parada enquanto a busca chega. */}
              <div className="question-grid skeleton-grid" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <div className="skeleton-card" key={i}>
                    <div className="sk-row">
                      <span className="sk sk-chip" />
                      <span className="sk sk-chip short" />
                    </div>
                    <span className="sk sk-line w30" />
                    <span className="sk sk-line" />
                    <span className="sk sk-line" />
                    <span className="sk sk-line w80" />
                    <span className="sk sk-line w60" />
                    <div className="sk-foot">
                      <span className="sk sk-line w30" />
                      <span className="sk sk-btn" />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {searchFailed && !loading && (
            <div className="state-panel state-error" role="alert">
              <span className="state-icon">
                <WifiOff size={26} />
              </span>
              <h3>Não foi possível buscar agora</h3>
              <p>{error || "A conexão falhou."} Sua lista continua salva.</p>
              <button
                className="state-primary"
                onClick={() => {
                  setError("");
                  setAttempt((n) => n + 1);
                }}
              >
                <RotateCw size={16} /> Tentar de novo
              </button>
            </div>
          )}
          {!loading && !searchFailed && !result.items.length && (
            <div className="state-panel empty-results">
              <span className="state-icon">
                <Search size={26} />
              </span>
              <h3>Nenhuma questão por aqui</h3>
              <p>
                {query.trim() ? (
                  <>
                    Nada encontrado para <strong>“{query.trim()}”</strong>
                    {activeFilters > 0 && " com esses filtros"}.
                  </>
                ) : (
                  "Nenhuma questão com esses filtros."
                )}{" "}
                Tente uma palavra mais curta, sem acento, ou um destes assuntos:
              </p>
              <div className="state-chips">
                {(stats.assuntos || []).slice(0, 5).map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      setQuery("");
                      clearFilters();
                      setAssunto(a.id);
                      setPage(1);
                    }}
                  >
                    #{tagLabel(a.id)}
                  </button>
                ))}
              </div>
              <div className="state-actions">
                {activeFilters > 0 && query.trim() && (
                  <button className="state-primary" onClick={clearFilters}>
                    Buscar “{query.trim()}” sem filtros
                  </button>
                )}
                <button
                  className={
                    activeFilters > 0 && query.trim()
                      ? "state-secondary"
                      : "state-primary"
                  }
                  onClick={() => {
                    setQuery("");
                    clearFilters();
                  }}
                >
                  Ver todas as questões
                </button>
              </div>
            </div>
          )}
          {result.total > 0 && (
            <div className="pagination">
              <button
                aria-label="Página anterior"
                disabled={page <= 1 || loading}
                onClick={() => {
                  setPage(page - 1);
                  toResults();
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <PageJump
                page={page}
                pages={Math.max(1, result.pages)}
                disabled={loading}
                onGo={(n) => {
                  setPage(n);
                  toResults();
                }}
              />
              <button
                aria-label="Próxima página"
                disabled={page >= result.pages || loading}
                onClick={() => {
                  setPage(page + 1);
                  toResults();
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
          <p className="attribution">
            Provas do INEP (ENEM via{" "}
            <a href="https://enem.dev" target="_blank" rel="noreferrer">
              ENEM API
            </a>
            ; ENCCEJA, ENADE e Revalida direto do INEP) sob CC BY-ND 3.0.
            Vestibulares, OAB e POSCOMP: sem licença aberta.{" "}
            <a href="/direitos">Fontes, direitos e remoção</a>
          </p>
        </section>
        {listOpen && (
          <div className="sheet-backdrop" onClick={() => setListOpen(false)} />
        )}
        <aside className={"builder " + (listOpen ? "open" : "")}>
          <div className="builder-heading">
            <span className="paper-icon">
              <FileText size={21} />
            </span>
            <div>
              <h2>Sua próxima lista</h2>
              <p>Um espaço para juntar boas ideias.</p>
            </div>
            <span className="counter">{list.questionIds.length}</span>
            <button
              className="close-sheet"
              aria-label="Fechar lista"
              onClick={() => setListOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
          <label className="field-label">
            TÍTULO DA LISTA
            <input
              name="title"
              value={list.title}
              onChange={(e) => change("title", e.target.value)}
              // Título de fábrica: um toque já seleciona tudo para trocar.
              onFocus={(e) => {
                if (list.title === empty().title) e.target.select();
              }}
              placeholder="Dê um nome à lista"
            />
          </label>
          <button
            className="settings-button"
            onClick={() => setModal("settings")}
          >
            <SlidersHorizontal size={14} /> Cabeçalho e instruções
            {(list.teacher || list.school || list.className) && (
              <b className={"filled " + (list.className ? "" : "partial")}>
                {list.className ? (
                  <>
                    <Check size={12} /> preenchido
                  </>
                ) : (
                  "falta a turma"
                )}
              </b>
            )}
            <ChevronRight size={14} />
          </button>
          <div
            className={"dropzone " + (over ? "drag-over" : "")}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => drop(e)}
          >
            {!list.questionIds.length ? (
              <div className="empty-list">
                <div className="empty-illustration">
                  <FileText size={43} />
                  <span>
                    <Plus size={18} />
                  </span>
                </div>
                <h3>Comece com uma boa questão</h3>
                <p>
                  Toque em <strong>Adicionar</strong> numa questão <br />
                  ou arraste-a para cá.
                </p>
                <button
                  className="state-secondary empty-list-cta"
                  onClick={() => {
                    setListOpen(false);
                    const input = document.querySelector(".search-wrap input");
                    input?.scrollIntoView({ block: "center" });
                    input?.focus({ preventScroll: true });
                  }}
                >
                  <Search size={15} /> Buscar questões
                </button>
                <div className="dashed-line" />
              </div>
            ) : (
              <div className="selected-list">
                {(list.suggested || []).some((id) =>
                  list.questionIds.includes(id),
                ) && (
                  <>
                    <p className="build-note">
                      {buildNote(list)}{" "}
                      {spareLeft.length
                        ? "Confira e troque as que não servirem."
                        : "Não há mais questões deste assunto para trocar."}
                    </p>
                    <button
                      className="save-button read-toggle"
                      onClick={() => setCompact(!compact)}
                    >
                      {compact
                        ? "Ler as questões inteiras"
                        : "Mostrar só a lista"}
                    </button>
                  </>
                )}
                {list.questionIds.map((id, i) => {
                  const q = selected[id];
                  return (
                    <div
                      className={
                        "selected-question " + (full(id) ? "full" : "")
                      }
                      key={id}
                      draggable
                      onDragStart={(e) => drag(e, id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => drop(e, id)}
                    >
                      <div className="selected-top">
                        <GripVertical size={16} />
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        <b>{q ? areaName(q.discipline) : "Carregando…"}</b>
                        <button
                          aria-label={`Remover item ${i + 1}`}
                          onClick={() => remove(id)}
                        >
                          <X size={15} />
                        </button>
                      </div>
                      <button
                        className="selected-title"
                        onClick={() => q && setModal(q)}
                      >
                        {q
                          ? `${exam(q)} · ${kind(q)} ${q.index}${q.language ? " · " + q.language : ""}`
                          : id}
                        {q && <Badges q={q} />}
                        {q && !full(id) && snippet(q) && (
                          <small>{snippet(q)}</small>
                        )}
                      </button>
                      {list.why?.[id] && (
                        <p
                          className={
                            "why " + (list.why[id].direct ? "" : "weak")
                          }
                        >
                          {list.why[id].direct
                            ? `Fala em “${list.subject}”.`
                            : `Não fala em “${list.subject}”. ${list.why[id].word ? `Entrou por “${list.why[id].word}”.` : "Entrou pela hashtag do assunto."}`}
                        </p>
                      )}
                      {q && full(id) && <QuestionBody q={q} />}
                      {(list.suggested || []).includes(id) &&
                        spareLeft.length > 0 && (
                          <button
                            className="text-button swap"
                            onClick={() => swap(id)}
                          >
                            <Repeat size={14} /> Trocar por outra
                          </button>
                        )}
                      <div className="reorder" hidden={full(id)}>
                        <button
                          aria-label={`Mover item ${i + 1} para cima`}
                          disabled={i === 0}
                          onClick={() => move(id, -1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          aria-label={`Mover item ${i + 1} para baixo`}
                          disabled={i === list.questionIds.length - 1}
                          onClick={() => move(id, 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
                <p className="drop-hint">Arraste mais questões para cá</p>
              </div>
            )}
          </div>
          <div className="builder-cta">
            <div className="summary">
              <span>
                {plural(list.questionIds.length, "questão", "questões")}
              </span>
              <span>
                {((n) =>
                  n === 1
                    ? "1 área de conhecimento"
                    : `${n} áreas de conhecimento`)(
                  new Set(picked.map((q) => q.discipline)).size,
                )}
              </span>
            </div>
            <button
              className="primary wide"
              disabled={
                !list.questionIds.length ||
                picked.length !== list.questionIds.length
              }
              onClick={() => setPreview(true)}
            >
              <Printer size={17} /> Visualizar e imprimir{" "}
              <ArrowRight size={16} />
            </button>
            <div className="builder-actions">
              <button
                className="save-button"
                disabled={busy || !list.title.trim()}
                onClick={saveByHand}
              >
                <Save size={16} />
                {busy ? "Salvando…" : "Salvar lista"}
              </button>
              <button
                className="save-button"
                disabled={!list.questionIds.length}
                onClick={sendToColleague}
              >
                <Send size={16} />
                Enviar para um colega
              </button>
            </div>
          </div>
          <div className="builder-bottom">
            <div className="file-actions">
              <button
                className="text-button"
                disabled={!list.questionIds.length}
                onClick={exportList}
              >
                <Download size={15} /> Guardar em arquivo
              </button>
              <label className="text-button">
                <Upload size={15} /> Abrir arquivo
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) importList(f);
                  }}
                />
              </label>
            </div>
            <p className="local-note">
              <span /> Rascunho salvo neste navegador
            </p>
            <button
              className="text-button new-list"
              onClick={() => setModal("new")}
            >
              Criar outra lista
            </button>
          </div>
        </aside>
      </main>
      <footer className="app-footer">
        <Apoio />
      </footer>
      <button className="list-bar" onClick={() => setListOpen(true)}>
        <span className="counter">{list.questionIds.length}</span>
        <span className="list-bar-text">
          {list.questionIds.length === 1
            ? "questão na lista"
            : "questões na lista"}
        </span>
        <b>
          Ver lista <ChevronRight size={16} />
        </b>
      </button>
      {/* Com uma janela aberta o aviso não aparece: nunca cobre a pergunta dela. */}
      {notice && !modal && (
        <div
          className={"toast " + (listOpen && !preview ? "top" : "")}
          role="status"
        >
          <Check size={17} />
          <span>{notice}</span>
          {undo && (
            <button
              onClick={() => {
                setList(undo);
                setUndo(null);
                setNotice("");
              }}
            >
              Desfazer
            </button>
          )}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              typeof modal === "object"
                ? "Detalhes da questão"
                : "Configurações da lista"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal"
              aria-label="Fechar janela"
              onClick={() => setModal(null)}
            >
              <X size={21} />
            </button>
            {typeof modal === "object" ? (
              <>
                <div className="eyebrow">{areaName(modal.discipline)}</div>
                <h2>
                  {exam(modal)} · {kind(modal)} {modal.index}
                </h2>
                <ZoomContext.Provider value={setZoomed}>
                  <QuestionBody q={modal} answers={keyOpen} />
                </ZoomContext.Provider>
                <details
                  key={modal.id}
                  onToggle={(e) => setKeyOpen(e.currentTarget.open)}
                >
                  <summary>Conferir gabarito</summary>
                  <p>
                    {modal.format === "somatoria" || isAnnulled(modal)
                      ? answerKey(modal)
                      : `Alternativa ${answerKey(modal)}`}
                  </p>
                </details>
                {modal.rights?.attribution && (
                  <p className="attribution">
                    {modal.rights.attribution}{" "}
                    {modal.rights.restricted ? (
                      <a href="/direitos">
                        Sem licença aberta · direitos e remoção
                      </a>
                    ) : (
                      <a
                        href={modal.rights.licenseUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        CC BY-ND 3.0
                      </a>
                    )}
                  </p>
                )}
                <a
                  href={modal.sourceUrl || "https://enem.dev"}
                  target="_blank"
                  rel="noreferrer"
                >
                  Consultar fonte <ExternalLink size={13} />
                </a>
                <button
                  className="primary wide"
                  onClick={() => {
                    if (!list.questionIds.includes(modal.id)) add(modal.id);
                    setModal(null);
                  }}
                >
                  {list.questionIds.includes(modal.id)
                    ? "Já está na sua lista"
                    : "Adicionar à lista"}
                </button>
              </>
            ) : modal === "settings" ? (
              <>
                <h2>Uma lista com a sua cara</h2>
                <p>Essas informações aparecem na versão impressa.</p>
                {[
                  ["teacher", "Professor(a)"],
                  ["school", "Escola"],
                  ["className", "Turma"],
                ].map(([key, label]) => (
                  <label className="form-label" key={key}>
                    {label}
                    <input
                      name={key}
                      value={list[key] || ""}
                      onChange={(e) => change(key, e.target.value)}
                    />
                  </label>
                ))}
                <label className="form-label">
                  Instruções
                  <textarea
                    name="instructions"
                    value={list.instructions || ""}
                    onChange={(e) => change("instructions", e.target.value)}
                  />
                </label>
                <button className="primary wide" onClick={() => setModal(null)}>
                  Concluir
                </button>
              </>
            ) : modal === "lists" ? (
              <>
                <h2>Minhas listas</h2>
                <p>
                  {stats.demo
                    ? "Ficam salvas no servidor do Lista Livre, ligadas a este navegador. Em outro aparelho elas não aparecem."
                    : "Ficam salvas no servidor do Lista Livre."}
                </p>
                {saved.some((item) => autoSaved().includes(item.id)) && (
                  <p>
                    O site guarda sozinho as 3 últimas provas montadas. As que
                    você salvou pelo botão ficam.
                  </p>
                )}
                {!saved.length && (
                  <p className="empty-results">
                    Você ainda não salvou nenhuma lista.
                  </p>
                )}
                {saved.map((item) =>
                  deleting === item.id ? (
                    <div className="saved-row confirm" key={item.id}>
                      <div>
                        <b>{item.title}</b>
                        <small>Apagar esta lista? Ela não volta.</small>
                        <button
                          className="text-button"
                          onClick={() => setDeleting(null)}
                        >
                          Não apagar
                        </button>
                      </div>
                      <button
                        className="danger"
                        onClick={() => deleteList(item.id)}
                      >
                        <Trash2 size={15} /> Apagar
                      </button>
                    </div>
                  ) : (
                    <div className="saved-row" key={item.id}>
                      <div>
                        <b>{item.title}</b>
                        <small>
                          {plural(
                            item.questionIds.length,
                            "questão",
                            "questões",
                          )}
                          {item.updatedAt && " · " + savedWhen(item.updatedAt)}
                          {autoSaved().includes(item.id) &&
                            " · guardada sozinha pelo site"}
                        </small>
                        <button
                          className="text-button"
                          onClick={() => setDeleting(item.id)}
                        >
                          Apagar
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          documentVersion.current++;
                          setList(item);
                          setModal(null);
                          showList();
                          setNotice(
                            `Lista aberta: ${item.title} · ${plural(item.questionIds.length, "questão", "questões")}`,
                          );
                        }}
                      >
                        Abrir <ArrowRight size={15} />
                      </button>
                    </div>
                  ),
                )}
              </>
            ) : modal === "build" && build ? (
              <>
                <h2>Montar prova para mim</h2>
                <label className="form-label">
                  Assunto
                  <input
                    name="build-subject"
                    placeholder="Ex.: probabilidade"
                    autoComplete="off"
                    enterKeyHint="done"
                    value={build.subject}
                    onChange={(e) =>
                      setBuild({
                        ...build,
                        subject: e.target.value,
                        message: "",
                      })
                    }
                  />
                </label>
                <p className="form-label">Nível de ensino</p>
                <div
                  className="choice-row"
                  role="group"
                  aria-label="Nível de ensino"
                >
                  {LEVELS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={build.level === id}
                      onClick={() =>
                        setBuild({ ...build, level: id, message: "" })
                      }
                    >
                      {levelShort[id]}
                    </button>
                  ))}
                </div>
                <p className="form-label">Quantas questões</p>
                <div
                  className="choice-row"
                  role="group"
                  aria-label="Quantas questões"
                >
                  {[5, 10, 15, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={build.n === n}
                      onClick={() => setBuild({ ...build, n })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="form-label">Para o cabeçalho da prova</p>
                {build.editHeader ? (
                  <>
                    <label className="form-label">
                      Professor(a)
                      <input
                        name="build-teacher"
                        autoComplete="name"
                        value={build.teacher}
                        onChange={(e) =>
                          setBuild({ ...build, teacher: e.target.value })
                        }
                      />
                    </label>
                    <label className="form-label">
                      Escola
                      <input
                        name="build-school"
                        autoComplete="organization"
                        value={build.school}
                        onChange={(e) =>
                          setBuild({ ...build, school: e.target.value })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <p className="header-line">
                    <span>
                      {build.teacher} · {build.school}
                    </span>
                    <button
                      className="text-button"
                      onClick={() => setBuild({ ...build, editHeader: true })}
                    >
                      Mudar
                    </button>
                  </p>
                )}
                {build.classes.length > 0 && (
                  <p className="form-label">
                    {build.classes.includes(build.className)
                      ? "Turma escolhida"
                      : "Turma (toque para usar)"}
                  </p>
                )}
                {build.classes.length > 0 && (
                  <div
                    className="choice-row class-row"
                    role="group"
                    aria-label="Turma"
                  >
                    {build.classes.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={build.className === c}
                        onClick={() =>
                          setBuild({
                            ...build,
                            className: build.className === c ? "" : c,
                          })
                        }
                      >
                        {build.className === c ? "✓ " : ""}
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                <label className="form-label">
                  {build.classes.length ? "Outra turma" : "Turma"}
                  <input
                    name="build-class"
                    autoComplete="off"
                    value={
                      build.classes.includes(build.className)
                        ? ""
                        : build.className
                    }
                    onChange={(e) =>
                      setBuild({ ...build, className: e.target.value })
                    }
                  />
                </label>
                {recursos.includes("so-abertas") && (
                  <>
                    <label className="filter-check build-classe">
                      <input
                        type="checkbox"
                        name="build-classe"
                        checked={classe === "aberta"}
                        onChange={(e) => {
                          setClasse(e.target.checked ? "aberta" : "");
                          setPage(1);
                        }}
                      />
                      Só fontes abertas
                    </label>
                    <ClasseHint on={false} />
                  </>
                )}
                <p>
                  O site põe primeiro as questões que falam no assunto. Você
                  confere e troca as que não quiser.
                </p>
                {build.message && (
                  <p role="alert" className="warning">
                    {build.message}
                  </p>
                )}
                <button
                  className="primary wide"
                  disabled={busy || !build.subject.trim()}
                  onClick={runBuild}
                >
                  {busy ? "Montando…" : "Montar prova"}
                </button>
              </>
            ) : modal === "build-confirm" && build?.pending ? (
              <>
                <h2>Montar uma prova nova?</h2>
                <p>
                  Você já tem uma lista em andamento com{" "}
                  {plural(list.questionIds.length, "questão", "questões")}. Ela
                  será trocada pela prova nova.
                </p>
                <button
                  className="primary wide"
                  onClick={() => applyBuild(build.pending)}
                >
                  Montar a prova nova
                </button>
                <button
                  className="save-button"
                  onClick={() => {
                    setBuild(null);
                    setModal(null);
                  }}
                >
                  Continuar com a minha lista
                </button>
              </>
            ) : modal === "share" ? (
              <>
                <h2>Enviar para um colega</h2>
                <p>
                  Copie o link e mande por WhatsApp ou e-mail. Quem abrir vê
                  esta lista e pode imprimir ou trocar questões.
                </p>
                <label className="form-label">
                  Link da lista
                  <input
                    className="share-link"
                    name="share-link"
                    readOnly
                    value={sharedLink(list)}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <button className="primary wide" onClick={copyLink}>
                  Copiar link
                </button>
              </>
            ) : modal === "received" ? (
              <>
                <h2>Abrir a lista que você recebeu?</h2>
                <p>
                  {received?.title ? `“${received.title}”, com ` : "Com "}
                  {plural(received?.questionIds.length, "questão", "questões")}.
                  Você já tem uma lista em andamento com{" "}
                  {plural(list.questionIds.length, "questão", "questões")}. Ela
                  será trocada pela lista recebida.
                </p>
                <button className="primary wide" onClick={openReceived}>
                  Abrir a lista recebida
                </button>
                <button
                  className="save-button"
                  onClick={() => {
                    setReceived(null);
                    setModal(null);
                  }}
                >
                  Continuar com a minha lista
                </button>
              </>
            ) : (
              <>
                <h2>Criar outra lista?</h2>
                <p>
                  Salve a lista atual primeiro, caso queira abrir novamente
                  depois.
                </p>
                <button
                  className="primary wide"
                  onClick={async () => {
                    if (await save()) {
                      documentVersion.current++;
                      setList(empty());
                      setModal(null);
                      setListOpen(false);
                      setNotice("Lista nova. Escolha as questões.");
                    }
                  }}
                >
                  Salvar e criar outra lista
                </button>
                <button
                  className="save-button"
                  onClick={() => {
                    documentVersion.current++;
                    setList(empty());
                    setModal(null);
                    setListOpen(false);
                    setNotice("Lista nova. Escolha as questões.");
                  }}
                >
                  Começar uma lista vazia
                </button>
              </>
            )}
          </section>
        </div>
      )}
      {picker && (
        <PickerSheet
          {...pickers[picker]}
          onClose={() => setPicker(null)}
          onPick={(v) => {
            pickers[picker].set(v);
            setPage(1);
            setPicker(null);
          }}
        />
      )}
      {zoomed && (
        <div
          className="zoom"
          role="dialog"
          aria-modal="true"
          aria-label="Figura ampliada"
        >
          <button
            className="close-zoom"
            aria-label="Fechar figura"
            onClick={() => setZoomed(null)}
          >
            <X size={22} />
          </button>
          <img
            src={zoomed.src}
            alt={zoomed.alt}
            className={zoomed.big ? "big" : ""}
            onClick={() => setZoomed({ ...zoomed, big: !zoomed.big })}
          />
          <p className="zoom-hint">
            {zoomed.big
              ? "Arraste para ver o resto · toque para reduzir"
              : "Toque na figura para ampliar"}
          </p>
        </div>
      )}
      {preview && (
        <div className="preview">
          {error && (
            <div role="alert" className="error preview-error">
              <span>{error}</span>
              {/atualizado/.test(error) && (
                <button className="retry" onClick={() => location.reload()}>
                  Recarregar
                </button>
              )}
              <button onClick={() => setError("")} aria-label="Fechar aviso">
                <X size={15} />
              </button>
            </div>
          )}
          <div className="preview-toolbar">
            <button onClick={() => setPreview(false)}>
              <ChevronLeft size={18} />
              Voltar ao editor
            </button>
            <button className="build-again" onClick={openBuild}>
              <Sparkles size={16} />
              Montar outra prova
            </button>
            <fieldset className="versions">
              <legend>Versões</legend>
              {[1, 2, 4].map((n) => (
                <label
                  key={n}
                  title={
                    n > limiteVersoes
                      ? "Esta lista tem poucas questões para tantas ordens"
                      : undefined
                  }
                >
                  <input
                    type="radio"
                    name="versions"
                    value={n}
                    aria-label={n === 1 ? "1 versão" : `${n} versões`}
                    checked={folhas.length === n}
                    disabled={n > limiteVersoes}
                    onChange={() => {
                      setQuantas(n);
                      // Com mais de uma ordem, sem gabarito não se corrige.
                      if (n > 1) setAnswers(true);
                    }}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </fieldset>
            <label>
              <input
                type="checkbox"
                name="answers"
                checked={answers}
                onChange={(e) => setAnswers(e.target.checked)}
              />{" "}
              {folhas.length > 1
                ? "Incluir gabaritos no final"
                : "Incluir gabarito no final"}
            </label>
            {recursos.includes("folha-respostas") && (
              <label>
                <input
                  type="checkbox"
                  name="answerSheet"
                  checked={answerSheet}
                  onChange={(e) => setAnswerSheet(e.target.checked)}
                />{" "}
                Incluir folha de respostas
              </label>
            )}
            <div className="preview-actions">
              <button disabled={busy} onClick={exportDocx}>
                <FileText size={17} />
                Baixar .docx
              </button>
              <button className="primary" disabled={busy} onClick={printList}>
                <Printer size={17} />
                Imprimir / salvar PDF
              </button>
            </div>
          </div>
          {apoio && <Apoio className="apoio-depois" />}
          {limiteVersoes < 4 && picked.length > 0 && (
            <p className="versions-hint">
              {limiteVersoes === 1
                ? "Para ter versões A e B, a lista precisa de 2 questões que não dividam o mesmo texto."
                : "Para ter 4 versões, a lista precisa de 3 questões que não dividam o mesmo texto."}
            </p>
          )}
          {folhas.length > 1 && (
            <p className="versions-hint">
              Mesmas questões em outra ordem; texto e alternativas não mudam.
              Questões do mesmo texto ficam juntas. A mesma lista gera sempre as
              mesmas versões.
            </p>
          )}
          <article className="print-sheet">
            {folhas.map((folha, v) => {
              const letra = folhas.length > 1 ? LETRAS[v] : "";
              return (
                <Versao
                  key={v}
                  letra={letra}
                  title={list.title}
                  rights={printFooter(picked)}
                >
                  <header className="sheet-head">
                    <div className="sheet-head-top">
                      <div>
                        <div className="print-school">
                          {list.school || "Lista de exercícios"}
                        </div>
                        <h1>{list.title}</h1>
                      </div>
                      <div className="sheet-grade" aria-label="Nota">
                        <span>Nota</span>
                      </div>
                    </div>
                    <div className="sheet-fields">
                      <p className="sheet-field wide">
                        <span>Nome</span>
                        <i className="print-blank" />
                      </p>
                      <p className="sheet-field">
                        <span>Professor(a)</span>
                        {list.teacher ? (
                          <b>{list.teacher}</b>
                        ) : (
                          <i className="print-blank" />
                        )}
                      </p>
                      <p className="sheet-field">
                        <span>Turma</span>
                        {list.className ? (
                          <b>{list.className}</b>
                        ) : (
                          <i className="print-blank" />
                        )}
                      </p>
                      <p className="sheet-field">
                        <span>Data</span>
                        <i className="print-blank" />
                      </p>
                      <p className="sheet-field">
                        <span>Questões</span>
                        <b>{folha.length}</b>
                      </p>
                    </div>
                    {list.instructions && (
                      <p className="instructions">{list.instructions}</p>
                    )}
                  </header>
                  {folha.map((q, i) => (
                    <section className="print-question" key={q.id}>
                      <h3>
                        <em className="q-num">{i + 1}</em>
                        <span>
                          {[exam(q), areaLabel(q), `${kind(q)} ${q.index}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </h3>
                      <QuestionBody q={q} printing />
                      {isBrokenFigure(JSON.stringify(q)) && (
                        <p className="warning screen-only">
                          <strong>Atenção:</strong> a figura desta questão está
                          indisponível na fonte e não sai na folha. Confira o
                          caderno original antes de usar.
                        </p>
                      )}
                      {q.rights?.attribution && (
                        <p className="attribution">{q.rights.attribution}</p>
                      )}
                    </section>
                  ))}
                  {answerSheet && recursos.includes("folha-respostas") && (
                    <section className="answer-sheet">
                      <h2>
                        Folha de respostas{letra && ` · Versão ${letra}`} ·{" "}
                        {list.title}
                      </h2>
                      <p className="print-student">
                        <span>Nome:</span>
                        <span className="print-blank" />
                        <span>Turma: __________</span>
                        <span>Data: ____/____/______</span>
                      </p>
                      <p className="answer-sheet-how">
                        Preencha toda a bolinha da alternativa escolhida. Uma
                        resposta por questão.
                      </p>
                      {/* Blocos de 45: cada um cabe inteiro numa página A4, então
                        a ordem das colunas nunca se parte entre páginas. */}
                      {Array.from(
                        { length: Math.ceil(folha.length / 45) },
                        (_, b) => (
                          <ol key={b}>
                            {folha.slice(b * 45, b * 45 + 45).map((q, i) => (
                              <li key={q.id}>
                                <b>{String(b * 45 + i + 1).padStart(2, "0")}</b>
                                {(q.alternatives || []).length ? (
                                  q.alternatives.map((a) => (
                                    <span key={a.letter}>{a.letter}</span>
                                  ))
                                ) : (
                                  <i>resposta na prova</i>
                                )}
                              </li>
                            ))}
                          </ol>
                        ),
                      )}
                    </section>
                  )}
                </Versao>
              );
            })}
            {answers && (
              <section className="answer-key">
                <div className="answer-key-head">
                  <span>Gabarito · uso do professor</span>
                  <h2>{list.title}</h2>
                  <small>
                    {[
                      list.school,
                      list.className,
                      `${picked.length} questões`,
                      folhas.length > 1 && `${folhas.length} versões`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </div>
                {/* Um gabarito por versão, lado a lado na folha do professor. */}
                {folhas.length > 1 ? (
                  <div
                    className={`answer-keys${respostaLonga ? " long" : ""}${picked.length > 24 ? " dense" : ""}`}
                  >
                    {folhas.map((folha, v) => (
                      <div key={v} className="answer-key-version">
                        <h3>Versão {LETRAS[v]}</h3>
                        <AnswerGrid questions={folha} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <AnswerGrid questions={picked} />
                )}
              </section>
            )}
            <footer>
              {printRights(picked)}{" "}
              <span className="sheet-brand">{SHEET_BRAND}</span>
            </footer>
          </article>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
