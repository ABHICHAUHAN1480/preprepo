// @vitest-environment jsdom
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
const api=vi.hoisted(()=>({get:vi.fn(),post:vi.fn()}));
vi.mock('./api',()=>({api}));
import {AccountAccess} from './AccountAccess';
const signedIn={authenticated:true,user:{id:'person-1',name:'Learner',email:'learner@example.com'}};
beforeEach(()=>{const values=new Map<string,string>();vi.stubGlobal('localStorage',{setItem:(key:string,value:string)=>values.set(key,value),getItem:(key:string)=>values.get(key)??null,removeItem:(key:string)=>values.delete(key),clear:()=>values.clear()});});
afterEach(()=>{cleanup();vi.resetAllMocks();sessionStorage.clear();vi.unstubAllGlobals();});
it('signs in with email and password before rendering private study content',async()=>{
 api.get.mockResolvedValue({data:{authenticated:false}});api.post.mockResolvedValue({data:signedIn});render(<AccountAccess><p>Private progress</p></AccountAccess>);
 await screen.findByLabelText('Email');expect(screen.queryByText('Private progress')).toBeNull();fireEvent.change(screen.getByLabelText('Email'),{target:{value:'learner@example.com'}});fireEvent.change(screen.getByLabelText('Password'),{target:{value:'my-private-password'}});fireEvent.click(screen.getByRole('button',{name:'Sign in',exact:true}));await screen.findByText('Private progress');expect(api.post).toHaveBeenCalledWith('/auth/login',{email:'learner@example.com',password:'my-private-password'});
});
it('creates an account and clears previous private tab data',async()=>{
 sessionStorage.setItem('old-chat','private');api.get.mockResolvedValue({data:{authenticated:false}});api.post.mockResolvedValue({data:signedIn});render(<AccountAccess><p>My progress</p></AccountAccess>);
 fireEvent.click(await screen.findByRole('button',{name:'New here? Create an account'}));fireEvent.change(screen.getByLabelText('Name'),{target:{value:'Learner'}});fireEvent.change(screen.getByLabelText('Email'),{target:{value:'learner@example.com'}});fireEvent.change(screen.getByLabelText('Password'),{target:{value:'my-private-password'}});fireEvent.click(screen.getByRole('button',{name:'Create account',exact:true}));await screen.findByText('My progress');expect(api.post).toHaveBeenCalledWith('/auth/register',{name:'Learner',email:'learner@example.com',password:'my-private-password'});expect(sessionStorage.length).toBe(0);
});
it('unmounts private views on logout and expired sessions',async()=>{
 api.get.mockResolvedValue({data:signedIn});api.post.mockResolvedValue({data:{authenticated:false}});render(<AccountAccess><p>Private progress</p></AccountAccess>);fireEvent.click(await screen.findByRole('button',{name:'Sign out'}));await screen.findByLabelText('Email');expect(screen.queryByText('Private progress')).toBeNull();expect(api.post).toHaveBeenCalledWith('/auth/logout');
});
it('shows a retry when the backend cannot be reached',async()=>{api.get.mockRejectedValue(new Error('offline'));render(<AccountAccess><p>Private</p></AccountAccess>);await screen.findByRole('alert');expect(screen.getByRole('button',{name:'Retry connection'})).toBeTruthy();expect(screen.queryByText('Private')).toBeNull();});

it('hides another tab’s old account and reloads identity after an account switch',async()=>{
 api.get.mockResolvedValueOnce({data:signedIn}).mockResolvedValueOnce({data:{authenticated:false}});render(<AccountAccess><p>Private progress</p></AccountAccess>);await screen.findByText('Private progress');
 fireEvent(window,new StorageEvent('storage',{key:'isro-account-change',newValue:'changed'}));await screen.findByLabelText('Email');expect(screen.queryByText('Private progress')).toBeNull();
});
it('removes private content when a study request reports an expired session',async()=>{
 api.get.mockResolvedValue({data:signedIn});render(<AccountAccess><p>Private progress</p></AccountAccess>);await screen.findByText('Private progress');fireEvent(window,new Event('isro:sign-in'));await screen.findByLabelText('Email');expect(screen.queryByText('Private progress')).toBeNull();
});
it('keeps exercise state mounted when the same account returns to a tab',async()=>{
 api.get.mockResolvedValue({data:signedIn});render(<AccountAccess><input aria-label="Draft note" defaultValue=""/></AccountAccess>);const input=await screen.findByLabelText('Draft note');fireEvent.change(input,{target:{value:'My draft'}});fireEvent(window,new Event('focus'));await screen.findByRole('button',{name:'Sign out'});expect((screen.getByLabelText('Draft note') as HTMLInputElement).value).toBe('My draft');
});
