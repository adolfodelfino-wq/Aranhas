import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Anchor,
  Archive,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  Download,
  FolderHeart,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  Menu,
  PanelTop,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  X,
} from "lucide-react";
import { scaleText } from "./model";
import { Editor } from "./Editor";
import {
  Resources,
  resources,
  resIcons,
  resDetails,
  type Resource,
} from "./Resources";
import {
  fmt,
  latest,
  ordered,
  saveVisit,
  situations,
  type Ledger,
  type Encounter,
  type Patient,
} from "./model";
import {
  createVault,
  download,
  openVault,
  persist,
  restore,
  stored,
  type Session,
} from "./vault";
import "./style.css";
const nav = [
  "Visão geral",
  "Pacientes",
  "Consultas",
  "Pendências",
  "Apoio clínico",
  "Arquivo privado",
] as const;
type Page = (typeof nav)[number];
const icons = [
  LayoutDashboard,
  UsersRound,
  CalendarDays,
  ListChecks,
  BookOpen,
  Archive,
];
const emptyLedger: Ledger = { format: 1, patients: [] };

function Art() {
  return (
    <svg className="coast" viewBox="0 0 450 260" aria-hidden="true" fill="none">
      {Array.from({ length: 19 }, (_, i) => (
        <path
          key={i}
          d={
            "M " +
            (90 - i * 6) +
            " " +
            (285 - i * 5) +
            " C 80 170, " +
            (235 - i * 4) +
            " " +
            (255 - i * 5) +
            ", " +
            (245 - i * 3) +
            " " +
            (120 - i * 4) +
            " S " +
            (310 + i * 4) +
            " " +
            (90 - i * 4) +
            ", 420 " +
            (-30 + i * 2)
          }
          stroke="currentColor"
          strokeWidth="1.25"
        />
      ))}
      <circle
        cx="344"
        cy="82"
        r="44"
        stroke="currentColor"
        strokeDasharray="3 6"
      />
      <g transform="translate(319 57)" opacity=".82">
        <Anchor width="50" height="50" strokeWidth="1.1" />
      </g>
    </svg>
  );
}
function App() {
  const [exists, setExists] = useState(() => {
      try {
        return Boolean(stored());
      } catch {
        return true;
      }
    }),
    [session, setSession] = useState<Session | null>(null);
  const [page, setPage] = useState<Page>("Visão geral"),
    [resource, setResource] = useState<Resource>("Escalas"),
    [mobile, setMobile] = useState(false);
  const [modal, setModal] = useState<"vault" | "patient" | "choose" | null>(
      null,
    ),
    [after, setAfter] = useState<"patient" | "choose" | null>(null),
    [password, setPassword] = useState(""),
    [repeat, setRepeat] = useState(""),
    [backup, setBackup] = useState(""),
    [name, setName] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [filter, setFilter] = useState(""),
    [date, setDate] = useState(""),
    [situation, setSituation] = useState(""),
    [pending, setPending] = useState(""),
    [dateKind, setDateKind] = useState("consulta"),
    [patientId, setPatientId] = useState("");
  const [editor, setEditor] = useState<{ p: string; e: string } | null>(null),
    [dirty, setDirty] = useState(false);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const generation = useRef(0);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const db = session?.db || emptyLedger,
    people = db.patients;
  const all = people
    .flatMap((p) => ordered(p).map((e) => ({ p, e, v: latest(e).value })))
    .sort(
      (a, b) =>
        b.v.date.localeCompare(a.v.date) ||
        latest(b.e).at.localeCompare(latest(a.e).at),
    );
  const tasks = all.flatMap((r) =>
    r.v.tasks.filter((t) => t.text.trim() && !t.done).map((t) => ({ ...r, t })),
  );
  const locked = exists && !session;
  function wipe() {
    generation.current++;
    setSession(null);
    setEditor(null);
    setModal(null);
    setAfter(null);
    setPassword("");
    setRepeat("");
    setName("");
    setBackup("");
    setFilter("");
    setDate("");
    setSituation("");
    setPending("");
    setPatientId("");
    setMessage("");
    setMobile(false);
    setDirty(false);
    setPage("Visão geral");
    setBusy(false);
  }
  useEffect(() => {
    if (!session) return;
    let timer: ReturnType<typeof setTimeout>;
    const touch = () => {
      clearTimeout(timer);
      timer = setTimeout(wipe, 15 * 60 * 1000);
    };
    touch();
    ["keydown", "pointerdown", "input", "scroll"].forEach((e) =>
      window.addEventListener(e, touch, true),
    );
    window.addEventListener("pagehide", wipe);
    return () => {
      clearTimeout(timer);
      ["keydown", "pointerdown", "input", "scroll"].forEach((e) =>
        window.removeEventListener(e, touch, true),
      );
      window.removeEventListener("pagehide", wipe);
    };
  }, [Boolean(session)]);
  useEffect(() => {
    if (!dirty) return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  const leave = () =>
    !dirtyRef.current ||
    window.confirm(
      "Sair e descartar as alterações que ainda não foram salvas?",
    );
  function resetFilters() {
    setFilter("");
    setDate("");
    setPending("");
    setSituation("");
    setDateKind("consulta");
  }
  function go(p: Page) {
    if (!leave()) return;
    setEditor(null);
    setPage(p);
    setPatientId("");
    resetFilters();
    setMessage("");
    setMobile(false);
    window.scrollTo(0, 0);
  }
  function action(target: "patient" | "choose" | null) {
    setMessage("");
    setPassword("");
    setRepeat("");
    setBackup("");
    setAfter(target);
    if (!session) {
      setModal("vault");
      return;
    }
    setModal(target === "choose" && !people.length ? "patient" : target);
  }
  function start(p: Patient, e?: Encounter) {
    setEditor({ p: p.id, e: e?.id || crypto.randomUUID() });
    setPage("Consultas");
    setModal(null);
    setMessage("");
    window.scrollTo(0, 0);
  }
  async function storeDb(next: Ledger) {
    const current = sessionRef.current,
      gen = generation.current;
    if (!current) throw Error("Abra o arquivo privado.");
    const result = await persist(current, next);
    if (generation.current !== gen) throw Error("Sessão bloqueada.");
    sessionRef.current = result;
    setSession(result);
  }
  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (modal === "vault") {
        if (!exists && !backup && password !== repeat)
          throw Error("As senhas precisam coincidir.");
        const s = backup
          ? await restore(password, backup)
          : exists
            ? await openVault(password, stored() || "")
            : await createVault(password);
        setExists(true);
        setSession(s);
        setPassword("");
        setRepeat("");
        setBackup("");
        setModal(
          after === "choose" && !s.db.patients.length ? "patient" : after,
        );
      } else if (modal === "patient") {
        if (!name.trim())
          throw Error("Informe o nome ou identificador do paciente.");
        const p: Patient = {
          id: crypto.randomUUID(),
          name: name.trim(),
          created: new Date().toISOString(),
          encounters: [],
        };
        if (
          people.some(
            (x) => x.name.toLocaleLowerCase() === p.name.toLocaleLowerCase(),
          )
        )
          throw Error(
            "Este identificador já existe. Use um identificador distinto para homônimos.",
          );
        await storeDb({ ...db, patients: [...people, p] });
        setName("");
        setModal(null);
        if (after === "choose") start(p);
        else {
          go("Pacientes");
          setPatientId(p.id);
        }
      }
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const chooseResource = (r: Resource) => {
    go("Apoio clínico");
    setResource(r);
  };
  const matchRows = all.filter(
    ({ p, v }) =>
      (!patientId || p.id === patientId) &&
      p.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()) &&
      (!date || (dateKind === "consulta" ? v.date : v.next) === date) &&
      (!situation || v.situation === situation) &&
      (!pending ||
        (v.tasks.some((t) => t.text.trim() && !t.done) ? "sim" : "não") ===
          pending),
  );
  const visitRows = (rows: typeof all) =>
    rows.map(({ p, e, v }) => (
      <button key={e.id} className="record" onClick={() => start(p, e)}>
        <span className="calendarIcon">
          <CalendarDays />
        </span>
        <span>
          <b>{p.name}</b>
          <small>
            {fmt(v.date)} · {latest(e).approved ? "Aprovada" : "Rascunho"}
            {v.next ? " · Retorno " + fmt(v.next) : ""}
          </small>
        </span>
        <ChevronRight />
      </button>
    ));
  const filters = (
    <div className="filters">
      <label className="search">
        <Search />
        <input
          aria-label="Filtrar paciente"
          placeholder="Buscar paciente"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </label>
      <label>
        Data de
        <select value={dateKind} onChange={(e) => setDateKind(e.target.value)}>
          <option value="consulta">Consulta</option>
          <option value="retorno">Retorno</option>
        </select>
      </label>
      <label>
        Data
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <label>
        Situação
        <select
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
        >
          <option value="">Todas</option>
          {situations.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        Pendências
        <select value={pending} onChange={(e) => setPending(e.target.value)}>
          <option value="">Todas</option>
          <option value="sim">Com pendências</option>
          <option value="não">Sem pendências</option>
        </select>
      </label>
      <button className="textbtn" onClick={resetFilters}>
        Limpar
      </button>
    </div>
  );
  const selected = people.find((p) => p.id === (editor?.p || patientId));
  const empty = (title: string, desc: string, Icon = FolderHeart) => (
    <div className="empty">
      <span className="emptyIcon">
        <Icon />
      </span>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
  const openVaultButton = (
    <button className="outline" onClick={() => action(null)}>
      <LockKeyhole />
      {exists ? "Desbloquear arquivo" : "Configurar arquivo"}
    </button>
  );
  function metrics(p: Page) {
    go(p);
  }
  return (
    <div className="shell">
      <aside className={mobile ? "side open" : "side"}>
        <div className="brand">
          <span className="brandMark">
            <Anchor />
          </span>
          <div>
            Instituto Âncora<small>Centro de Saúde Mental</small>
          </div>
        </div>
        <button
          className="mobileClose"
          aria-label="Fechar navegação"
          onClick={() => setMobile(false)}
        >
          <X />
        </button>
        <div className="navLabel">CONSULTÓRIO</div>
        {nav.slice(0, 4).map((p, i) => {
          const Icon = icons[i];
          return (
            <button
              className={"nav " + (page === p ? "active" : "")}
              key={p}
              onClick={() => go(p)}
            >
              <Icon />
              {p}
            </button>
          );
        })}
        <div className="navLabel spaced">RECURSOS</div>
        {nav.slice(4).map((p, i) => {
          const Icon = icons[i + 4];
          return (
            <button
              className={"nav " + (page === p ? "active" : "")}
              key={p}
              onClick={() => go(p)}
            >
              <Icon />
              {p}
            </button>
          );
        })}
        <div className="sideFoot">
          <span className="monogram">AA</span>
          <div>
            Dr. Adolfo Aranha<small>Área médica</small>
          </div>
        </div>
      </aside>
      {mobile && (
        <button
          aria-label="Fechar menu"
          className="scrim"
          onClick={() => setMobile(false)}
        />
      )}
      <main>
        <header>
          <div>
            <button
              className="menu"
              aria-label="Abrir navegação"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>
            <PanelTop size={16} /> <span>Consultório</span>
            <ChevronRight size={14} />
            <b>{page}</b>
          </div>
          <button
            className="privacy"
            onClick={() => {
              if (session) {
                if (leave()) wipe();
              } else action(null);
            }}
          >
            <LockKeyhole size={14} />
            {session ? "Bloquear arquivo" : "Área privada"}
          </button>
        </header>
        <div className="body">
          {editor && selected ? (
            <Editor
              key={editor.e}
              patient={selected}
              encounter={selected.encounters.find((e) => e.id === editor.e)}
              dirty={setDirty}
              close={() => {
                if (leave()) {
                  setDirty(false);
                  setEditor(null);
                  setPatientId(selected.id);
                  setPage("Pacientes");
                }
              }}
              save={async (v, approved, reviewer) => {
                await storeDb(
                  saveVisit(db, selected.id, editor.e, v, approved, reviewer),
                );
                setDirty(false);
              }}
            />
          ) : page === "Visão geral" ? (
            <>
              <section className="hero">
                <Art />
                <div className="heroContent">
                  <div className="kicker">
                    <span />
                    ACOMPANHAMENTO CLÍNICO
                  </div>
                  <h1>Painel de seguimento</h1>
                  <p>Pacientes, consultas e próximos passos do cuidado.</p>
                  <div className="heroActions">
                    <button className="paper" onClick={() => action("choose")}>
                      <Plus />
                      Nova consulta
                    </button>
                    <button className="glass" onClick={() => action("patient")}>
                      <UsersRound />
                      Cadastrar paciente
                    </button>
                  </div>
                </div>
              </section>
              <div className="metrics">
                {[
                  [
                    UsersRound,
                    "Pacientes",
                    people.length,
                    "Cadastros no arquivo",
                    "mint",
                  ],
                  [
                    CalendarDays,
                    "Consultas",
                    all.length,
                    "Registros de atendimento",
                    "blue",
                  ],
                  [
                    ListChecks,
                    "Pendências",
                    tasks.length,
                    "Itens em aberto",
                    "sand",
                  ],
                ].map(([I, n, count, desc, color]) => {
                  const Icon = I as typeof Activity;
                  return (
                    <button
                      className="metric"
                      key={String(n)}
                      onClick={() => metrics(n as Page)}
                    >
                      <span className={"mIcon " + color}>
                        <Icon />
                      </span>
                      <span className="metricTitle">{String(n)}</span>
                      <b>{locked ? "—" : String(count)}</b>
                      <small>
                        {locked ? "Arquivo bloqueado" : String(desc)}
                      </small>
                    </button>
                  );
                })}
              </div>
              <div className="dashGrid">
                <section className="panel listpanel">
                  <div className="panelhead">
                    <h2>
                      <CalendarDays />
                      Consultas recentes
                    </h2>
                    <button className="textbtn" onClick={() => go("Consultas")}>
                      Ver todas
                    </button>
                  </div>
                  {all.length
                    ? visitRows(all.slice(0, 4))
                    : empty(
                        locked
                          ? "Arquivo bloqueado"
                          : "Nenhuma consulta registrada",
                        locked
                          ? "Desbloqueie para consultar os registros."
                          : "As evoluções salvas aparecem aqui por data.",
                        CalendarDays,
                      )}
                </section>
                <section className="panel listpanel">
                  <div className="panelhead">
                    <h2>
                      <ListChecks />
                      Pendências abertas
                    </h2>
                    <button
                      className="textbtn"
                      onClick={() => go("Pendências")}
                    >
                      Ver todas
                    </button>
                  </div>
                  {tasks.length
                    ? tasks.slice(0, 3).map((r) => (
                        <button
                          className="record"
                          key={r.t.id}
                          onClick={() => start(r.p, r.e)}
                        >
                          <ListChecks />
                          <span>
                            <b>{r.t.text}</b>
                            <small>
                              {r.p.name} · {fmt(r.v.date)}
                            </small>
                          </span>
                          <ChevronRight />
                        </button>
                      ))
                    : empty(
                        locked
                          ? "Arquivo bloqueado"
                          : "Nenhuma pendência listada",
                        locked
                          ? "Desbloqueie para ver as pendências."
                          : "Registre o que precisa ser retomado no seguimento.",
                        CheckCheck,
                      )}
                </section>
              </div>
              <div className="sectionHeading">
                <h2>Apoio à consulta</h2>
                <span>Nexus Clínico</span>
              </div>
              <div className="resourceTiles">
                {resources.map((r, i) => {
                  const Icon = resIcons[i];
                  return (
                    <button key={r} onClick={() => chooseResource(r)}>
                      <Icon />
                      <strong>{r}</strong>
                      <small>{resDetails[i]}</small>
                    </button>
                  );
                })}
              </div>
            </>
          ) : page === "Apoio clínico" ? (
            <>
              <h1>Apoio clínico</h1>
              <p className="subtitle">
                Instrumentos e referências para o consultório.
              </p>
              <Resources tab={resource} select={setResource} />
            </>
          ) : page === "Arquivo privado" ? (
            <>
              <h1>Arquivo privado</h1>
              <section className="panel">
                <h2>
                  <ShieldCheck />
                  Acesso e cópia de segurança
                </h2>
                <p>
                  Os registros ficam criptografados neste navegador. A senha
                  abre o arquivo e a cópia de segurança. A perda de ambas pode
                  impedir a recuperação dos registros.
                </p>
                <p>
                  Salve o rascunho antes de sair. A sessão bloqueia após 15
                  minutos de inatividade. Para levar os registros a outro
                  dispositivo, restaure uma cópia em um navegador sem arquivo.
                </p>
                {session ? (
                  <div className="actions">
                    <button
                      className="primary"
                      onClick={() => download(session)}
                    >
                      <Download />
                      Baixar cópia criptografada
                    </button>
                    <button className="outline" onClick={wipe}>
                      <LockKeyhole />
                      Bloquear
                    </button>
                  </div>
                ) : (
                  openVaultButton
                )}
              </section>
            </>
          ) : (
            <>
              <div className="titleRow">
                <div>
                  <h1>
                    {page === "Pacientes" && selected ? selected.name : page}
                  </h1>
                  <p>
                    {page === "Pacientes"
                      ? "Histórico de acompanhamento individual."
                      : page === "Consultas"
                        ? "Evoluções e retornos registrados."
                        : "Itens registrados para acompanhamento."}
                  </p>
                </div>
                <button
                  className="primary"
                  onClick={() =>
                    selected && page === "Pacientes"
                      ? start(selected)
                      : action(page === "Pacientes" ? "patient" : "choose")
                  }
                >
                  <Plus />
                  {page === "Pacientes" && !selected
                    ? "Cadastrar paciente"
                    : "Nova consulta"}
                </button>
              </div>
              {locked ? (
                <section className="panel">
                  {empty(
                    "Arquivo bloqueado",
                    "Use a senha deste dispositivo para consultar os registros.",
                    LockKeyhole,
                  )}
                  {openVaultButton}
                </section>
              ) : (
                <section className="panel">
                  {selected && (
                    <button
                      className="textbtn"
                      onClick={() => setPatientId("")}
                    >
                      Todos os pacientes
                    </button>
                  )}
                  {selected &&
                    ordered(selected).some(
                      (e) =>
                        latest(e).approved &&
                        scaleText(latest(e).value).length > 0,
                    ) && (
                      <details>
                        <summary>Escalas ao longo do seguimento</summary>
                        {ordered(selected)
                          .filter((e) => latest(e).approved)
                          .map((e) => {
                            const v = latest(e).value,
                              items = scaleText(v);
                            return items.length ? (
                              <article className="reference" key={e.id}>
                                <b>{fmt(v.date)}</b>
                                {items.map((s, i) => (
                                  <p key={i}>{s}</p>
                                ))}
                              </article>
                            ) : null;
                          })}
                      </details>
                    )}
                  {filters}
                  {page === "Pacientes" && !selected
                    ? (() => {
                        const result = people.filter(
                          (p) =>
                            p.name
                              .toLowerCase()
                              .includes(filter.toLowerCase()) &&
                            (!(date || situation || pending) ||
                              matchRows.some((r) => p.id === r.p.id) ||
                              (pending === "não" &&
                                !date &&
                                !situation &&
                                !p.encounters.length)),
                        );
                        return result.length
                          ? result.map((p) => (
                              <button
                                key={p.id}
                                className="record"
                                onClick={() => {
                                  setPatientId(p.id);
                                  resetFilters();
                                }}
                              >
                                <span className="calendarIcon">
                                  <UsersRound />
                                </span>
                                <span>
                                  <b>{p.name}</b>
                                  <small>
                                    {p.encounters.length} consulta(s)
                                  </small>
                                </span>
                                <ChevronRight />
                              </button>
                            ))
                          : empty(
                              "Nenhum paciente encontrado",
                              "Cadastre um paciente ou ajuste os filtros.",
                            );
                      })()
                    : page === "Pendências"
                      ? (() => {
                          const list = tasks.filter((r) =>
                            matchRows.some((x) => x.e.id === r.e.id),
                          );
                          return list.length
                            ? list.map((r) => (
                                <button
                                  className="record"
                                  key={r.t.id}
                                  onClick={() => start(r.p, r.e)}
                                >
                                  <ListChecks />
                                  <span>
                                    <b>{r.t.text}</b>
                                    <small>
                                      {r.p.name} · {fmt(r.v.date)}
                                    </small>
                                  </span>
                                  <ChevronRight />
                                </button>
                              ))
                            : empty(
                                "Nenhuma pendência encontrada",
                                "Os itens abertos ficam vinculados à consulta de origem.",
                                ListChecks,
                              );
                        })()
                      : matchRows.length
                        ? visitRows(matchRows)
                        : empty(
                            "Nenhuma consulta encontrada",
                            "Inicie uma consulta ou ajuste os filtros.",
                            CalendarPlus,
                          )}
                </section>
              )}
            </>
          )}
        </div>
        <footer>
          <Anchor size={15} /> Instituto Âncora{" "}
          <span>Seguimento clínico · Nexus Clínico</span>
        </footer>
      </main>
      {modal && (
        <dialog
          ref={(d) => {
            if (d && !d.open) d.showModal();
          }}
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) {
              setModal(null);
              setPassword("");
              setRepeat("");
              setMessage("");
              setBackup("");
            }
          }}
        >
          <form onSubmit={submit}>
            <div className="panelhead">
              <h2>
                {modal === "vault"
                  ? exists
                    ? "Abrir arquivo privado"
                    : backup
                      ? "Restaurar cópia"
                      : "Configurar arquivo privado"
                  : modal === "patient"
                    ? "Cadastrar paciente"
                    : "Selecionar paciente"}
              </h2>
              <button
                type="button"
                className="iconbtn"
                aria-label="Fechar"
                disabled={busy}
                onClick={() => {
                  setModal(null);
                  setPassword("");
                  setRepeat("");
                  setMessage("");
                  setBackup("");
                }}
              >
                <X />
              </button>
            </div>
            {modal === "vault" ? (
              <>
                <p>
                  {exists
                    ? "Informe a senha do arquivo deste navegador."
                    : "Os registros ficam criptografados neste navegador. Guarde a senha e baixe cópias periódicas em Arquivo privado."}
                </p>
                <label>
                  Senha do arquivo
                  <input
                    type="password"
                    autoComplete={
                      exists || backup ? "current-password" : "new-password"
                    }
                    value={password}
                    required
                    minLength={exists || backup ? 1 : 12}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                {!exists && !backup && (
                  <label>
                    Confirme a senha (mínimo de 12 caracteres)
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={repeat}
                      required
                      onChange={(e) => setRepeat(e.target.value)}
                    />
                  </label>
                )}
                {!exists && (
                  <details>
                    <summary>Restaurar uma cópia existente</summary>
                    <label>
                      Cópia criptografada
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={async (e) => {
                          try {
                            const f = e.target.files?.[0];
                            setBackup(f ? await f.text() : "");
                          } catch {
                            setMessage("Falha ao ler a cópia.");
                          }
                        }}
                      />
                    </label>
                  </details>
                )}
                <button className="primary" disabled={busy}>
                  <LockKeyhole />
                  {busy
                    ? "Abrindo…"
                    : backup
                      ? "Restaurar arquivo"
                      : exists
                        ? "Desbloquear"
                        : "Criar arquivo"}
                </button>
              </>
            ) : modal === "patient" ? (
              <>
                <label>
                  Nome ou identificador do paciente
                  <input
                    autoFocus
                    required
                    maxLength={160}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <button className="primary" disabled={busy}>
                  <Plus />
                  Salvar paciente
                </button>
              </>
            ) : (
              <>
                {people.map((p) => (
                  <button
                    type="button"
                    className="record"
                    key={p.id}
                    onClick={() => start(p)}
                  >
                    <UsersRound />
                    {p.name}
                    <ChevronRight />
                  </button>
                ))}
                <button
                  type="button"
                  className="outline"
                  onClick={() => setModal("patient")}
                >
                  <Plus />
                  Cadastrar paciente
                </button>
              </>
            )}
            {message && (
              <p role="alert" className="notice">
                {message}
              </p>
            )}
          </form>
        </dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
