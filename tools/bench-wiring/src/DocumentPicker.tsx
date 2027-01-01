import { useState, useRef, useEffect } from "react";
import { BookOpen, FilePlus2, Layers, Search } from "lucide-react";
import { request, type Bench, type Entry, type Run } from "./documents.ts";
import { local, ui } from "./i18n.ts";
import "./documents.css";
import { Preparation } from "./PreparationPanel.tsx";

export function DocumentPicker({
  title,
  bench,
  select,
  create,
  open,
  report,
}: {
  title: string;
  bench: string;
  select: (id: string) => void;
  create: (kind: "state" | "procedure") => void;
  open: (path: string) => void;
  report: (message: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [docs, documents] = useState<Entry[]>([]);
  const [benches, stations] = useState<Bench[]>([]);
  const [runs, executions] = useState<Run[]>([]);
  const [history, versions] = useState<Record<string, { id: string; created: string }[]>>({});
  const [search, query] = useState("");
  const [tab, filter] = useState("all");
  async function load() {
    try {
      const [d, b, r] = await Promise.all([request("documents"), request("benches"), request("runs")]);
      documents(d);
      stations(b);
      executions(r);
    } catch (e) {
      report(String(e));
    }
  }
  function show() {
    void load();
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", key);
    if (location.pathname === "/") show();
    return () => window.removeEventListener("keydown", key);
  }, []);
  const selected = benches.find((b) => b.id === bench);
  async function action(fn: () => Promise<void>) {
    try {
      await fn();
      await load();
    } catch (e) {
      window.alert(String(e));
    }
  }
  const grouped = new Map<string, Run[]>();
  for (const run of runs) {
    if (!run.document || (bench && run.bench !== bench)) continue;
    const list = grouped.get(run.document) ?? [];
    list.push(run);
    grouped.set(run.document, list);
  }
  const visible = docs.filter(
    (d) =>
      (!bench || !d.bench || d.bench === bench) &&
      (tab === "all"
        ? d.status !== "archived"
        : tab === "state" || tab === "procedure"
          ? d.status === "published" && d.kind === tab
          : d.status === tab) &&
      (Object.values(typeof d.title === "string" ? [d.title] : d.title).join(" ") + " " + d.id)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <button className="diagrams" onClick={show} title="Ctrl+K">
        <Layers />
        {title || ui("All diagrams")}
      </button>
      <dialog className="previews documents" ref={dialog} aria-label={ui("All diagrams")}>
        <div className="line">
          <strong>{ui("All diagrams")}</strong>
          <select value={bench} onChange={(e) => select(e.target.value)} aria-label={ui("Bench")}>
            <option value="">{ui("All benches")}</option>
            {benches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              action(async () => {
                const name = prompt(ui("Bench"));
                if (name) select((await request("benches", { name })).id);
              })
            }
          >
            + {ui("Bench")}
          </button>
          <button onClick={() => dialog.current?.close()}>{ui("Close")}</button>
        </div>
        <div className="line">
          <Search />
          <input placeholder={ui("Search")} value={search} onChange={(e) => query(e.target.value)} />
          {(["state", "procedure"] as const).map((k) => (
            <button
              key={k}
              onClick={() => {
                dialog.current?.close();
                create(k);
              }}
            >
              <FilePlus2 />
              {ui(k)}
            </button>
          ))}
        </div>
        <div className="line">
          {["all", "state", "procedure", "draft", "archived"].map((k) => (
            <button key={k} aria-pressed={tab === k} onClick={() => filter(k)}>
              {ui(k)}
            </button>
          ))}
        </div>
        {selected?.current && (
          <button onClick={() => open("/revisions/" + selected.current)}>
            ◉ {ui("Current state")} · {selected.name}
          </button>
        )}
        {visible.map((d) => {
          const sessions = grouped.get(d.id) ?? [];
          const run = sessions.find((r) => r.status === "active");
          const save = (data: object) => action(() => request("documents/" + d.id, data, d.version));
          const rename = () =>
            action(async () => {
              const { content } = await request("revisions/" + d.head);
              const title = prompt(ui("Rename"), local(content.title))?.trim();
              if (!title) return;
              const lang = document.documentElement.lang;
              content.title = typeof content.title === "string" ? title : { ...content.title, [lang]: title };
              await request("documents/" + d.id, { content }, d.version);
            });
          return (
            <article key={d.id}>
              <div>
                <button onClick={() => open("/documents/" + d.id)}>
                  {d.kind === "procedure" ? <BookOpen /> : <Layers />}
                  {local(d.title)}
                </button>
                <small>
                  {ui(d.status)} · {ui(d.kind)} {d.bench && benches.find((b) => b.id === d.bench)?.name}{" "}
                  {d.expires && new Date(d.expires).toLocaleString()}
                </small>
              </div>
              {d.kind==="procedure" && d.status!=="archived" &&
                <Preparation head={d.head} bench={d.bench || bench || null} refresh={load} start={id=>open("/runs/"+id)}/>}
              {run && (
                <button onClick={() => open("/runs/" + run.id)}>
                  {ui("Resume")} · {run.revision.slice(0, 7)}
                </button>
              )}
              {d.kind === "procedure" && d.status !== "archived" && (
                <button
                  onClick={() =>
                    action(async () => {
                      const created = await request("runs", {
                        revision: d.head,
                        bench: d.bench || bench || null,
                      });
                      open("/runs/" + created.id);
                    })
                  }
                >
                  {ui("New run")}
                </button>
              )}
              {d.status !== "published" && (
                <button onClick={() => save({ status: "published" })}>{ui("Publish")}</button>
              )}
              <details
                onToggle={async (e) => {
                  if (!e.currentTarget.open) return;
                  try {
                    const list = await request("documents/" + d.id + "/revisions");
                    versions((old) => ({ ...old, [d.id]: list }));
                  } catch (err) {
                    report(String(err));
                  }
                }}
              >
                <summary aria-label={ui("Manage")}>•••</summary>
                <button
                  onClick={() =>
                    action(async () => {
                      const { content } = await request("revisions/" + d.head);
                      const copy = await request("documents", {
                        source: d.head,
                        content,
                        bench: bench || d.bench,
                      });
                      open("/documents/" + copy.id);
                    })
                  }
                >
                  {ui("Duplicate")}
                </button>
                <button onClick={rename}>{ui("Rename")}</button>
                {d.status !== "archived" && (
                  <button onClick={() => save({ status: "archived" })}>{ui("Archive")}</button>
                )}
                {d.status === "draft" && !d.expires && (
                  <button
                    onClick={() => save({ expires: new Date(Date.now() + 7 * 86400000).toISOString() })}
                  >
                    {ui("Expire in 7 days")}
                  </button>
                )}
                <select
                  aria-label={ui("Revisions")}
                  value=""
                  onChange={(e) => open("/revisions/" + e.target.value)}
                >
                  <option value="" disabled>
                    {ui("Revisions")}
                  </option>
                  {history[d.id]?.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id === selected?.current ? "◉ " : ""}
                      {Number.isNaN(Date.parse(r.created)) ? "" : new Date(r.created).toLocaleString()} ·{" "}
                      {r.id.slice(0, 7)}
                    </option>
                  ))}
                </select>
                {d.expires && <button onClick={() => save({ expires: null })}>{ui("Keep")}</button>}
                <select
                  value={d.bench ?? ""}
                  onChange={(e) => save({ bench: e.target.value || null })}
                  aria-label={ui("Bench")}
                >
                  <option value="">{ui("All benches")}</option>
                  {benches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                {sessions.map((r) => (
                  <button key={r.id} onClick={() => open("/runs/" + r.id)}>
                    {ui(r.status)} · {r.id.slice(0, 7)}
                  </button>
                ))}
              </details>
            </article>
          );
        })}
      </dialog>
    </>
  );
}
