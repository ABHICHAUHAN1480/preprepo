import axios from 'axios';
// Public URL only. Secrets belong exclusively in the Render server environment.
export const api=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL||'/api',withCredentials:true,timeout:30000});
api.interceptors.response.use(r=>r,error=>{
 if(error.response?.status===401&&!error.config?.url?.startsWith('/auth/'))window.dispatchEvent(new Event('isro:sign-in'));
 return Promise.reject(error);
});
