// Presentation only: preserve SQL tokens and string literals.
function formatCourseSQL(sql){
 const tokens=[...sql.matchAll(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\.|[^'\\])*'|"(?:""|\\.|[^"\\])*"|`(?:``|[^`])*`|[A-Za-z_][A-Za-z_0-9]*|\d+(?:\.\d+)?|<>|!=|>=|<=|\S/g)].map(m=>({text:m[0],start:m.index,end:m.index+m[0].length}));
 let depth=0;for(const t of tokens){t.depth=depth;if(t.text==='(')depth++;if(t.text===')'){depth--;t.depth=depth;}}
 const changes=[];
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i];if(t.text.toUpperCase()!=='SELECT')continue;
  // Keep short scalar subqueries inline, as in the course reference.
  if(t.depth>0&&tokens[i-1]?.text==='('&&tokens[i-2]?.text.toUpperCase()!=='AS')continue;
  let end=i+1;for(;end<tokens.length;end++){if(tokens[end].depth<t.depth)break;if(tokens[end].depth===t.depth&&tokens[end].text.toUpperCase()==='FROM')break;}
  if(end===tokens.length||tokens[end].text.toUpperCase()!=='FROM')continue;
  let start=t.end;const columns=[];
  for(let j=i+1;j<end;j++){if(tokens[j].text===','&&tokens[j].depth===t.depth){columns.push(sql.slice(start,tokens[j].start).trim());start=tokens[j].end;}}
  columns.push(sql.slice(start,tokens[end].start).trim());
  const tab='\t'.repeat(t.depth+1),base='\t'.repeat(t.depth);
  changes.push({start:t.end,end:tokens[end].start,text:'\n'+columns.map(x=>tab+x.replace(/\s*\n\s*/g,' ')).join(',\n')+'\n'+base});
 }
 for(const c of changes.sort((a,b)=>b.start-a.start))sql=sql.slice(0,c.start)+c.text+sql.slice(c.end);
 let nesting=0;
 sql=sql.split('\n').map(line=>{
  const text=line.trim();
  const startDepth=Math.max(0,nesting-(text.startsWith(')')?1:0));
  const parts=text.match(/'(?:''|\\.|[^'\\])*'|"(?:""|\\.|[^"\\])*"|`(?:``|[^`])*`|[()]/g)||[];
  for(const part of parts){if(part==='(')nesting++;if(part===')')nesting--;}
  return /^(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|INNER JOIN|LEFT JOIN|JOIN|WITH)\b/i.test(text)?'\t'.repeat(startDepth)+text:line;
 }).join('\n');
 return sql;
}
for(const card of cards)for(const field of ['syntax','example','solution'])card[field]=formatCourseSQL(card[field]);
