/** 지식베이스 검색. 조사·띄어쓰기 차이를 견디도록 두 글자 단위(bigram)로 비교한다. */
const STOP = /(알려\s?주세요|알려\s?줘|무엇인가요|뭔가요|뭐예요|뭐야|어떻게|어디|인가요|하나요|되나요|나요|있나요|주세요|이유|왜)/g;

export function grams(text) {
  const out = new Set();
  for (const word of String(text).toLowerCase().replace(STOP, " ").split(/[^0-9a-z가-힣]+/)) {
    for (let i = 0; i + 1 < word.length; i++) out.add(word.slice(i, i + 2));
  }
  return out;
}

/** 점수가 낮으면 빈 배열을 돌려준다. 모르는 질문에 아무 답이나 내지 않기 위해서다. */
export function search(query, docs, { limit = 3, min = 0.2 } = {}) {
  const q = grams(query);
  if (!q.size) return [];
  const index = docs.map((doc) => ({ doc, title: grams(`${doc.question} ${doc.keywords}`), body: grams(doc.answer) }));
  // 여러 문서에 흔한 글자 조각은 가볍게 센다.
  const weight = (g) => Math.log(1 + docs.length / (1 + index.filter((d) => d.title.has(g) || d.body.has(g)).length));
  let total = 0;
  for (const g of q) total += weight(g);
  return index
    .map(({ doc, title, body }) => {
      let score = 0;
      for (const g of q) score += weight(g) * (title.has(g) ? 1 : body.has(g) ? 0.4 : 0);
      return { doc, score: score / total };
    })
    .filter((r) => r.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
