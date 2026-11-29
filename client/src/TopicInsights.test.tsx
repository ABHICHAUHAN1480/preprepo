// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
const api=vi.hoisted(()=>({get:vi.fn(),post:vi.fn()}));
vi.mock('./api',()=>({api}));
import {TopicInsights,TrendChart,formatDuration,lineSegments,niceMax,practiceLink,type TopicInsightsData,type Trend} from './TopicInsights';

const weeks=['2026-03-02T00:00:00.000Z','2026-03-09T00:00:00.000Z','2026-03-16T00:00:00.000Z'];
const trend=(rows:[number,number|null,number|null][]):Trend[]=>rows.map(([attempts,accuracy,avgTimeMs],i)=>({week:weeks[i],attempts,accuracy,avgTimeMs}));
const topic=(subject:string,name:string,extra:object)=>({key:`${subject} / ${name}`,subject,topic:name,bankSize:20,unique:5,coverage:25,attempts:6,correct:2,accuracy:33,latestAccuracy:20,firstAccuracy:20,avgTimeMs:42000,timedAttempts:6,mastery:29,weak:true,lastAttemptAt:weeks[2],trend:trend([[2,50,30000],[0,null,null],[4,25,48000]]),...extra});
const data:TopicInsightsData={weeks,overall:trend([[3,67,20000],[0,null,null],[6,50,40000]]),weakest:['Operating Systems / Paging'],
 topics:[topic('Operating Systems','Paging',{}),topic('DBMS','SQL',{unique:3,attempts:3,correct:3,accuracy:100,latestAccuracy:100,avgTimeMs:null,timedAttempts:0,mastery:80,weak:false,trend:trend([[0,null,null],[3,100,null],[0,null,null]])})]};
const show=()=>render(<MemoryRouter><TopicInsights/></MemoryRouter>);
afterEach(()=>{cleanup();vi.resetAllMocks();});

describe('topic insight helpers',()=>{
 it('rounds axis maxima and formats durations',()=>{
  expect([0,0.4,7,12,48,51,240].map(niceMax)).toEqual([1,0.5,10,20,50,100,500]);
  expect([null,4200,95000].map(formatDuration)).toEqual(['–','4 s','1.6 min']);
 });
 it('breaks trend lines where a week has no answers',()=>{
  expect(lineSegments([10,null,20,30],i=>i,v=>v)).toEqual(['0.0,10.0','2.0,20.0 3.0,30.0']);
  expect(lineSegments([null,null],i=>i,v=>v)).toEqual([]);
 });
 it('builds topic practice links with encoded filters',()=>{
  expect(practiceLink({subject:'Data Structures & Algorithms',topic:'Trees and heaps'})).toBe('/practice?mode=topic&subject=Data+Structures+%26+Algorithms&topic=Trees+and+heaps');
 });
});

describe('topic insights section',()=>{
 it('lists topics weakest first with accuracy, time, coverage and a practice link',async()=>{
  api.get.mockResolvedValue({data});show();
  const table=await screen.findByRole('table');expect(api.get).toHaveBeenCalledWith('/analytics/topics');
  const rows=within(table).getAllByRole('row').slice(1);expect(rows).toHaveLength(2);
  expect(within(rows[0]).getByRole('button',{name:'Paging'})).toBeTruthy();expect(within(rows[0]).getByText('Weak topic')).toBeTruthy();
  expect(within(rows[0]).getByText('42 s')).toBeTruthy();expect(within(rows[0]).getByText('5 / 20')).toBeTruthy();
  expect(within(rows[1]).getByText('–')).toBeTruthy();
  expect(within(rows[0]).getByRole('link',{name:'Practice →'}).getAttribute('href')).toBe('/practice?mode=topic&subject=Operating+Systems&topic=Paging');
  expect(screen.getByRole('link',{name:/Operating Systems \/ Paging · 20% latest/})).toBeTruthy();
 });
 it('switches both trend charts to the selected topic',async()=>{
  api.get.mockResolvedValue({data});show();
  expect(await screen.findByText('Weekly accuracy · all topics')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'SQL'}));
  expect(screen.getByText('Weekly accuracy · DBMS / SQL')).toBeTruthy();
  expect(screen.getByText('No answers in the last 3 weeks.')).toBeTruthy();// SQL has no timed practice answers
  fireEvent.change(screen.getByLabelText('Chart topic'),{target:{value:''}});expect(screen.getByText('Weekly accuracy · all topics')).toBeTruthy();
 });
 it('shows the weakest ten topics first and expands to all on request',async()=>{
  const many=Array.from({length:12},(_,i)=>topic('Subject',`Topic ${i+1}`,{mastery:i}));
  api.get.mockResolvedValue({data:{...data,topics:many,weakest:[]}});show();
  const table=await screen.findByRole('table');expect(within(table).getAllByRole('row')).toHaveLength(11);
  fireEvent.click(screen.getByRole('button',{name:'Show all 12 topics'}));
  expect(within(table).getAllByRole('row')).toHaveLength(13);expect(screen.getByRole('button',{name:'Show the weakest 10 only'})).toBeTruthy();
 });
 it('explains the empty state before any answers',async()=>{
  api.get.mockResolvedValue({data:{...data,topics:[],weakest:[]}});show();
  expect(await screen.findByText('No topic data yet')).toBeTruthy();expect(screen.queryByRole('table')).toBeNull();
 });
});

describe('trend chart',()=>{
 it('shows a tooltip for the focused week and an accessible summary',()=>{
  render(<TrendChart title="Weekly accuracy" max={100} format={v=>`${v}%`} points={[{label:'Week of 2 Mar',value:40,detail:'5 answers'},{label:'Week of 9 Mar',value:null,detail:'0 answers'},{label:'Week of 16 Mar',value:80,detail:'4 answers'}]}/>);
  expect(screen.getByRole('img',{name:'Weekly accuracy. Week of 2 Mar: 40%; Week of 16 Mar: 80%'})).toBeTruthy();
  fireEvent.focus(screen.getByLabelText('Week of 16 Mar: 80%, 4 answers'));
  const tip=screen.getByRole('tooltip');expect(tip.textContent).toContain('80%');expect(tip.textContent).toContain('4 answers');
  fireEvent.focus(screen.getByLabelText('Week of 9 Mar: no answers, 0 answers'));expect(screen.getByRole('tooltip').textContent).toContain('No answers');
 });
});
