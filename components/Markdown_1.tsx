// Mise en forme simple du Markdown renvoyé par l'agent : titres, listes, tableaux, gras, italique, code.
// Volontairement minimal (pas de dépendance) et sans HTML brut : aucun risque d'injection.
import type { ReactNode } from 'react';

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return p;
  });
}

const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const isTableLine = (line: string) => line.trim().startsWith('|');
const isSeparator = (line: string) => /^\|?\s*:?-{2,}/.test(line.trim());

export default function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: ReactNode[] = [];
  let table: string[] = [];

  const flushList = () => {
    if (list.length) blocks.push(<ul key={`ul${blocks.length}`}>{list}</ul>);
    list = [];
  };
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((l) => !isSeparator(l)).map(cells);
    const [head, ...body] = rows;
    blocks.push(
      <table key={`t${blocks.length}`} className="md-table">
        <thead><tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
      </table>,
    );
    table = [];
  };

  text.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd();
    // Les lignes vides à l'intérieur d'un tableau ne le coupent pas
    if (table.length && !line.trim()) return;
    if (isTableLine(line)) { flushList(); table.push(line); return; }
    flushTable();
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/) ?? line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet) { list.push(<li key={i}>{inline(bullet[1])}</li>); return; }
    flushList();
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) blocks.push(<h4 key={i}>{inline(heading[1])}</h4>);
    else if (line.trim() === '---') blocks.push(<hr key={i} />);
    else if (line.trim()) blocks.push(<p key={i}>{inline(line)}</p>);
  });
  flushTable();
  flushList();
  return <div className="md">{blocks}</div>;
}
