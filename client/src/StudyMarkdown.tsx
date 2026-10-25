import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export function normalizeAdmonitions(text:string){
 let inAdmonition=false;
 return text.split('\n').map(line=>{
  const heading=line.match(/^!!! \w+ "([^"]+)"/);
  if(heading){inAdmonition=true;return `### ${heading[1]}`;}
  if(inAdmonition&&line.trim()&&!line.startsWith('    '))inAdmonition=false;
  return inAdmonition?line.replace(/^    /,''):line;
 }).join('\n');
}
export function StudyMarkdown({text}:{text:string}){return <div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm,remarkMath]} rehypePlugins={[rehypeKatex]}>{normalizeAdmonitions(text)}</ReactMarkdown></div>}
