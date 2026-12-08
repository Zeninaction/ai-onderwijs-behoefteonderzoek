import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {existsSync, readFileSync, writeFileSync, mkdirSync, renameSync} from 'node:fs';
import {emptyStore,handler} from './api/index';

export default defineConfig(({mode}) => {
  for (const [key,value] of Object.entries(loadEnv(mode,process.cwd(),''))) process.env[key] ??= value;
  return {plugins:[react(),tailwind(),{
    name:'survey-api',
    configureServer(server) {
      const file = '.playwright/demo-store.json';
      const local = process.env.LOCAL_DEMO !== 'false';
      const api = handler(local ? {
        read: () => existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : emptyStore(),
        write: store => {mkdirSync('.playwright',{recursive:true}); writeFileSync(file+'.tmp',JSON.stringify(store)); renameSync(file+'.tmp',file);},
      } : undefined);
      server.middlewares.use((req,res,next) => {
        if (req.url?.startsWith('/api/')) return void api(req,res);
        next();
      });
    },
  }],server:{allowedHosts:['.preview.chatgpt.site']}};
});
