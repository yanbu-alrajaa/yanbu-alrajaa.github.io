// Word-level diff for the paragraph compare screen.
// Returns tokens: {op: 'same' | 'add' | 'del', text}
export function diffWords(before = '', after = '') {
  const A = before.split(/(\s+)/).filter(Boolean);
  const B = after.split(/(\s+)/).filter(Boolean);
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0, j = 0;
  const push = (op, text) => {
    const last = out[out.length - 1];
    if (last && last.op === op) last.text += text;
    else out.push({ op, text });
  };
  while (i < n && j < m) {
    if (A[i] === B[j]) { push('same', A[i]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { push('del', A[i]); i++; }
    else { push('add', B[j]); j++; }
  }
  while (i < n) push('del', A[i++]);
  while (j < m) push('add', B[j++]);
  return out;
}
export function diffStats(before, after) {
  const toks = diffWords(before, after);
  const words = (op) => toks.filter(t => t.op === op).reduce((n, t) => n + t.text.trim().split(/\s+/).filter(Boolean).length, 0);
  return { added: words('add'), removed: words('del') };
}
