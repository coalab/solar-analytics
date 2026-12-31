"use client";

import { useState } from "react";
import { search } from "@/lib/search.mjs";
import docs from "../../../rag/knowledge.json";

const examples = ["source", "update", "night", "csv", "rank"];

export default function Ask() {
  const [input, setInput] = useState("");
  const [asked, setAsked] = useState("");
  const results = asked ? search(asked, docs) : [];
  const [first, ...others] = results;
  const ask = (q: string) => { setInput(q); setAsked(q.trim()); };

  return (
    <>
      <section className="card">
        <h1 className="ask-title">질문하기</h1>
        <p className="muted">이 사이트의 안내 자료에서 질문과 가까운 답을 찾아 보여 줍니다. 입력한 질문은 서버로 보내지 않습니다.</p>
        <form className="ask-form" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="질문" placeholder="예: 데이터는 언제 갱신되나요?" maxLength={200} />
          <button type="submit">질문</button>
        </form>
        <div className="ask-examples">
          {docs.filter((d) => examples.includes(d.id)).map((d) => (
            <button type="button" key={d.id} onClick={() => ask(d.question)}>{d.question}</button>
          ))}
        </div>
      </section>
      <div aria-live="polite" className="ask-results">
        {asked && !first && (
          <p className="card">안내 자료에서 답을 찾지 못했습니다. 다른 말로 다시 묻거나 <a href="https://coalab.co.kr">coalab.co.kr</a>로 문의해 주세요.</p>
        )}
        {first && (
          <article className="card">
            <h2>{first.doc.question}</h2>
            <p>{first.doc.answer}</p>
            <p className="muted">출처: <a href={first.doc.source.href}>{first.doc.source.label}</a></p>
          </article>
        )}
        {others.length > 0 && (
          <section className="card">
            <h2>관련 질문</h2>
            <div className="ask-examples">
              {others.map(({ doc }) => <button type="button" key={doc.id} onClick={() => ask(doc.question)}>{doc.question}</button>)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
