// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
const api=vi.hoisted(()=>({get:vi.fn(),post:vi.fn()}));
vi.mock('./api',()=>({api}));
import {ReviewQueuePage,ReviewSummaryCard,forecastByDay,relativeDue,type ReviewQueue} from './ReviewQueue';

const DAY=86400000,hour=3600000;
const queue=(overrides:Partial<ReviewQueue>={}):ReviewQueue=>({due:2,scheduled:3,graduated:1,nextDueAt:new Date(Date.now()+5*hour).toISOString(),intervalsDays:[1,3,7,14,30],
 boxes:[{box:1,intervalDays:1,count:2,due:2},{box:2,intervalDays:3,count:1,due:0},{box:3,intervalDays:7,count:0,due:0},{box:4,intervalDays:14,count:0,due:0},{box:5,intervalDays:30,count:0,due:0}],
 upcoming:[new Date(Date.now()+5*hour).toISOString()],
 items:[{id:'q1',subject:'Operating Systems',topic:'Virtual memory',statement:'Which page is replaced next?',box:1,dueAt:new Date(Date.now()-2*DAY).toISOString(),lastAttemptAt:new Date(Date.now()-3*DAY).toISOString(),lapses:2},{id:'q2',subject:'DBMS',topic:'SQL',statement:'Pick the join.',box:1,dueAt:new Date(Date.now()-hour).toISOString(),lastAttemptAt:new Date(Date.now()-DAY).toISOString(),lapses:1}],...overrides});
const page=(ui:React.ReactNode)=>render(<MemoryRouter initialEntries={['/review']}><Routes><Route path="/review" element={ui}/><Route path="/session/:id" element={<p>Session opened</p>}/></Routes></MemoryRouter>);
afterEach(()=>{cleanup();vi.resetAllMocks();});

describe('review queue helpers',()=>{
 it('buckets upcoming reviews by local calendar day starting today',()=>{
  const now=new Date(2026,2,10,21,0);
  const at=(day:number,h:number)=>new Date(2026,2,day,h).toISOString();
  const buckets=forecastByDay([at(10,23),at(11,1),at(11,22),at(16,9),at(17,9)],now);
  expect(buckets.map(b=>b.count)).toEqual([1,2,0,0,0,0,1]);
  expect(buckets[0].date.getDate()).toBe(10);expect(buckets).toHaveLength(7);
 });
 it('describes due times relative to now',()=>{
  const now=Date.UTC(2026,0,1,12);
  expect(relativeDue(new Date(now+3*hour).toISOString(),now)).toMatch(/3 hours/);
  expect(relativeDue(new Date(now-2*DAY).toISOString(),now)).toMatch(/2 days ago/);
 });
});

describe('review queue page',()=>{
 it('shows due items and boxes, then starts a review session of the due questions',async()=>{
  api.get.mockResolvedValue({data:queue()});api.post.mockResolvedValue({data:{id:'s1'}});
  page(<ReviewQueuePage/>);
  expect(await screen.findByText('Which page is replaced next?')).toBeTruthy();
  expect(api.get).toHaveBeenCalledWith('/review');
  expect(screen.getByText(/missed 2 times/)).toBeTruthy();
  expect(screen.getByRole('img',{name:'Box 1: 2 questions, 2 due'})).toBeTruthy();
  expect(screen.getByRole('list',{name:'Reviews due per day'}).children).toHaveLength(7);
  fireEvent.click(screen.getByRole('button',{name:/Review 2 due/}));
  await screen.findByText('Session opened');
  expect(api.post).toHaveBeenCalledWith('/sessions',{kind:'practice',mode:'review',count:2,shuffle:true});
 });
 it('caps a review session at 20 questions',async()=>{
  api.get.mockResolvedValue({data:queue({due:35})});api.post.mockResolvedValue({data:{id:'s2'}});
  page(<ReviewQueuePage/>);fireEvent.click(await screen.findByRole('button',{name:/Review 20 due/}));
  await waitFor(()=>expect(api.post).toHaveBeenCalledWith('/sessions',expect.objectContaining({count:20})));
 });
 it('explains an empty queue and disables starting',async()=>{
  api.get.mockResolvedValue({data:queue({due:0,scheduled:0,graduated:0,nextDueAt:null,upcoming:[],items:[]})});
  page(<ReviewQueuePage/>);
  expect(await screen.findByText('Your review queue is empty')).toBeTruthy();
  expect((screen.getByRole('button',{name:/Nothing due/}) as HTMLButtonElement).disabled).toBe(true);
 });
 it('keeps the learner on the page and shows the server error when starting fails',async()=>{
  api.get.mockResolvedValue({data:queue()});api.post.mockRejectedValue(new Error('Only 0 eligible questions are available.'));
  page(<ReviewQueuePage/>);fireEvent.click(await screen.findByRole('button',{name:/Review 2 due/}));
  expect((await screen.findByRole('alert')).textContent).toContain('Only 0 eligible');expect(screen.queryByText('Session opened')).toBeNull();
 });
});

describe('dashboard review card',()=>{
 it('offers a review when questions are due',()=>{
  render(<MemoryRouter><ReviewSummaryCard review={{due:3,scheduled:4,graduated:0,nextDueAt:null}}/></MemoryRouter>);
  expect(screen.getByText('questions due now')).toBeTruthy();expect(screen.getByRole('button',{name:/Review 3 now/})).toBeTruthy();
 });
 it('shows the next review time when nothing is due and explains the schedule for new learners',()=>{
  const {unmount}=render(<MemoryRouter><ReviewSummaryCard review={{due:0,scheduled:2,graduated:1,nextDueAt:new Date(Date.now()+2*DAY+hour).toISOString()}}/></MemoryRouter>);
  expect(screen.getByText(/next review in 2 days/)).toBeTruthy();expect(screen.queryByRole('button')).toBeNull();unmount();
  render(<MemoryRouter><ReviewSummaryCard review={{due:0,scheduled:0,graduated:0,nextDueAt:null}}/></MemoryRouter>);
  expect(screen.getByText(/1, 3, 7, 14 and 30 days/)).toBeTruthy();
 });
});
