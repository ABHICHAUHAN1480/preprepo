import { describe,it,expect } from 'vitest';
import {resourceRoot} from './paths.js';
import { parseResources } from './parser.js';
import { scoreAnswers } from './scoring.js';
import { shuffled } from './shuffle.js';

const report=parseResources(resourceRoot);
describe('actual handbook import',()=>{
 it('finds the chapter question banks and does not invent answers',()=>{expect(report.filesInspected.length).toBeGreaterThan(20);expect(report.totalUnique).toBeGreaterThan(600);expect(report.questions.every(q=>q.sourceFile.startsWith('chapters/'))).toBe(true);expect(report.questions.some(q=>q.classification==='paraphrased-pyq')).toBe(true);expect(report.questions.every(q=>(q.classification as string)!=='official-pyq')).toBe(true)});
 it('maps options to explicit source answer keys and flags ambiguity',()=>{const first=report.questions.find(q=>q.sourceId.startsWith('chapters/02b_dsa_qbank.md#Q1-'))!;expect(first.options.map(x=>x.key)).toEqual(['A','B','C','D']);expect(first.correctKey).toBe('C');expect(first.explanation).toContain('2056');expect(report.manualReview.some(x=>x.reasons.includes('Ambiguous multiple-correct answer'))).toBe(true)});
 it('deduplicates reproducibly',()=>{const second=parseResources(resourceRoot);expect(second.totalUnique).toBe(report.totalUnique);expect(second.questions.map(q=>q.fingerprint)).toEqual(report.questions.map(q=>q.fingerprint));expect(new Set(report.questions.map(q=>q.fingerprint)).size).toBe(report.totalUnique)});
});
describe('scoring and shuffling',()=>{
 it('grades correct, wrong, and blank answers with negative marking',()=>{const score=scoreAnswers([{selectedKey:'A',correctKey:'A'},{selectedKey:'B',correctKey:'A'},{correctKey:'C'}],1,-1/3);expect(score).toMatchObject({correct:1,incorrect:1,unattempted:1,maxScore:3,negativeMarks:1/3});expect(score.score).toBeCloseTo(2/3)});
 it('keeps option identities through deterministic shuffling',()=>{const options=[{key:'A',text:'one'},{key:'B',text:'two'},{key:'C',text:'three'},{key:'D',text:'four'}];const a=shuffled(options,'session-1');expect(a).toEqual(shuffled(options,'session-1'));expect(new Set(a.map(x=>x.key))).toEqual(new Set(options.map(x=>x.key)));expect(a.find(x=>x.key==='C')?.text).toBe('three')});
});
