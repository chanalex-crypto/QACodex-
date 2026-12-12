import { useEffect, useState } from "react";
import {
  Layers,
  History,
  Sparkles,
  BookOpen,
  ListChecks,
  FileInput,
  CodeXml,
  Download,
  ChevronDown,
  X,
  FlaskConical,
  Eraser,
  ArrowRight,
  Clock3,
} from "lucide-react";
import { base, request, Result, Summary } from "./api";

function Field({
  label,
  value,
  set,
  max,
  hint,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  max: number;
  hint: string;
}) {
  return (
    <label className="block mt-6">
      <span className="flex items-center gap-2 font-semibold">
        {max === 3000 ? <BookOpen /> : <ListChecks />}
        {label}
        <small className="ml-auto">
          {value.length} / {max}
        </small>
      </span>
      <textarea
        rows={max === 3000 ? 5 : 8}
        maxLength={max}
        placeholder={hint}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}

function Output({ item }: { item: Result }) {
  const [code, show] = useState(false);
  const [suite, filter] = useState("All");
  return (
    <>
      <div className="flex flex-wrap gap-2 border-b mb-5">
        {["Test cases", "Playwright"].map((name, i) => (
          <button
            key={name}
            className={"tab " + (code === !!i ? "active" : "")}
            onClick={() => show(!!i)}
          >
            {i ? <CodeXml /> : <ListChecks />}
            {name}
          </button>
        ))}
      </div>
      {code ? (
        <pre>{item.script}</pre>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap mb-4">
            {["All", "Smoke", "Sanity", "Regression"].map((s) => (
              <button
                key={s}
                className={"chip " + (suite === s ? "selected" : "")}
                onClick={() => filter(s)}
              >
                {s}
              </button>
            ))}
          </div>
          {item.cases.map(
            (c, i) =>
              (suite === "All" || suite === c.suite) && (
                <details key={i}>
                  <summary>
                    <small>
                      TC-{String(i + 1).padStart(3, "0")} · {c.kind} · {c.suite}
                    </small>
                    <ChevronDown className="float-right" />
                    <strong className="block mt-1">{c.title}</strong>
                  </summary>
                  <ol className="list-decimal pl-5 my-3">
                    {c.steps.map((s, j) => (
                      <li key={j}>{s}</li>
                    ))}
                  </ol>
                  <b>Expected</b> {c.expected}
                </details>
              ),
          )}
        </>
      )}
      <div className="flex gap-3 flex-wrap mt-6 text-violet-700 items-center">
        <Download />{" "}
        {["csv", "xlsx", "md", "spec.ts"].map((f, i) => (
          <a key={f} href={base + "/" + item.id + "/export/" + f}>
            {["CSV", "Excel", "Markdown", "Playwright TS"][i]}
          </a>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [more, setMore] = useState(false);
  const [story, S] = useState(""),
    [criteria, C] = useState(""),
    [source, mode] = useState("Connecting");
  const [item, save] = useState<Result>(),
    [history, list] = useState<Summary[]>();
  const [error, warn] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    request<{ source: string }>("/api/health")
      .then((x) => mode(x.source))
      .catch(() => mode("Offline"));
  }, []);
  async function run(fn: () => Promise<void>) {
    wait(true);
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e instanceof Error ? e.message : "Request failed");
    } finally {
      wait(false);
    }
  }
  function edit(s = "", c = "") {
    S(s);
    C(c);
    save(undefined);
    warn("");
  }
  function load(key = "") {
    return run(async () => {
      const result = await request<Result>(
        key ? base + "/" + key : base,
        key ? undefined : { story, criteria },
      );
      edit(result.story, result.criteria);
      save(result);
      list(undefined);
    });
  }
  function recent(previous: Summary[] = []) {
    return run(async () => {
      const page = await request<Summary[]>(
        base + "?offset=" + previous.length,
      );
      setMore(page.length === 30);
      list([...previous, ...page]);
    });
  }
  return (
    <>
      <header>
        <nav>
          <span className="logo">
            <Layers />
          </span>
          Casecraft
          <button
            className="ml-auto outlineBtn"
            disabled={busy}
            onClick={() => (history ? list(undefined) : recent())}
          >
            {history ? <X /> : <History />}
            {history ? "Close" : "History"}
          </button>
        </nav>
      </header>
      <main>
        <div className="flex flex-wrap items-center gap-3">
          <h1>{history ? "Generation history" : "Test case generator"}</h1>
          <span className="badge">
            <span /> {source}
          </span>
        </div>
        <p className="mt-2 mb-8">
          {history
            ? "Open a saved test plan and its Playwright scaffold."
            : "Turn user stories into test cases and Playwright scripts."}
        </p>
        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-800 p-4 mb-4 rounded-lg"
          >
            {error}
          </div>
        )}
        {history ? (
          <section>
            {!history.length && "No saved generations yet."}
            {history.map((h) => (
              <button
                disabled={busy}
                className="row"
                key={h.id}
                onClick={() => load(h.id)}
              >
                <Clock3 />
                <span className="text-left">
                  <small className="block">
                    {new Date(h.created).toLocaleString()}
                  </small>
                  {h.story}
                </span>
                <ArrowRight className="ml-auto" />
              </button>
            ))}
            {more && (
              <button disabled={busy} onClick={() => recent(history)}>
                Load more
              </button>
            )}
          </section>
        ) : (
          <div className="grid lg:grid-cols-[.88fr_1.12fr] gap-6 items-start">
            <section>
              <fieldset disabled={busy}>
                <div className="bar">
                  <h2>
                    <FileInput />
                    Requirements
                  </h2>
                  <button
                    className="link"
                    onClick={() =>
                      edit(
                        "As a customer, I want to sign in with my email and password so I can view my orders.",
                        "Valid credentials open the orders page.\nLock the account after 5 failed attempts.\nShow an error for an invalid email address.",
                      )
                    }
                  >
                    <FlaskConical />
                    Try example
                  </button>
                </div>
                <Field
                  label="User story"
                  value={story}
                  set={(s) => edit(s, criteria)}
                  max={3000}
                  hint="As a user, I want to… so that I can…"
                />
                <Field
                  label="Acceptance criteria"
                  value={criteria}
                  set={(c) => edit(story, c)}
                  max={6000}
                  hint={
                    "Enter one requirement per line.\n\n1. Given…\n2. When…\n3. Then…"
                  }
                />
                {source === "Local templates" &&
                  criteria.split(/\n/).filter((line) => line.trim()).length >
                    8 && (
                    <small>
                      Local mode uses only the first eight criteria.
                    </small>
                  )}
                <div className="flex gap-3 mt-6">
                  <button
                    className="primary grow"
                    disabled={
                      story.trim().length < 5 || criteria.trim().length < 3
                    }
                    onClick={() => load()}
                  >
                    <Sparkles />
                    {busy ? "Generating…" : "Generate test cases"}
                  </button>
                  <button
                    className="outlineBtn"
                    aria-label="Clear inputs"
                    title="Clear inputs"
                    onClick={() => edit()}
                  >
                    <Eraser />
                  </button>
                </div>
              </fieldset>
            </section>
            <section className="results">
              <div className="bar">
                <h2>
                  <ListChecks />
                  Generated output
                </h2>
                <small>
                  {item
                    ? item.cases.length + " cases · " + item.source
                    : "0 cases"}
                </small>
              </div>
              {item ? (
                <Output key={item.id} item={item} />
              ) : (
                <div className="empty" aria-live="polite">
                  <img src="/plan.svg" alt="" />
                  <h3>
                    {busy
                      ? "Building your test plan…"
                      : "Your test plan will appear here"}
                  </h3>
                  <p>
                    Add a user story and acceptance criteria, then generate your
                    test cases.
                  </p>
                  <div className="flex gap-4 mt-6 text-xs text-slate-500">
                    <span>
                      <ListChecks />
                      Test cases
                    </span>
                    <span>
                      <CodeXml />
                      Playwright
                    </span>
                    <span>
                      <Download />
                      Exports
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </>
  );
}
