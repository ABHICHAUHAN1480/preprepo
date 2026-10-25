// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
const api=vi.hoisted(()=>({get:vi.fn(),post:vi.fn()}));
vi.mock('./api',()=>({api}));
import {OwnerAccess} from './OwnerAccess';
afterEach(()=>{cleanup();vi.resetAllMocks();});
it('requires sign-in before rendering private study content',async()=>{api.get.mockResolvedValueOnce({data:{required:true,authenticated:false}}).mockResolvedValueOnce({data:{required:true,authenticated:true}});api.post.mockResolvedValue({});render(<OwnerAccess><p>Private progress</p></OwnerAccess>);await screen.findByLabelText('Owner password');expect(screen.queryByText('Private progress')).toBeNull();fireEvent.change(screen.getByLabelText('Owner password'),{target:{value:'my-private-password'}});fireEvent.click(screen.getByRole('button',{name:'Sign in',exact:true}));await screen.findByText('Private progress');expect(api.post).toHaveBeenCalledWith('/auth/login',{password:'my-private-password'});});
it('keeps local study usable without a configured owner password',async()=>{api.get.mockResolvedValue({data:{required:false,authenticated:true}});render(<OwnerAccess><p>Local progress</p></OwnerAccess>);await screen.findByText('Local progress');expect(screen.queryByRole('button',{name:'Sign out'})).toBeNull();});
