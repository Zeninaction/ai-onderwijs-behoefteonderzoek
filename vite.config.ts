import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {dirname} from 'node:path';
import {createReadStream, existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, statSync} from 'node:fs';
import {emptyStore,handler} from './api/onderzoek.ts';

export default defineConfig(({mode}) => {
  for (const [key,value] of Object.entries(loadEnv(mode,process.cwd(),''))) process.env[key] ??= value;
  return {plugins:[react(),tailwind(),{
    name:'survey-api',
    configureServer(server) {
      const file = process.env.SURVEY_DEMO_STORE || '.playwright/demo-store.json';
      const local = process.env.LOCAL_DEMO !== 'false';
      const api = handler(local ? {
        read: () => existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : emptyStore(),
        write: store => {mkdirSync(dirname(file),{recursive:true}); writeFileSync(file+'.tmp',JSON.stringify(store)); renameSync(file+'.tmp',file);},
      } : undefined);
      server.middlewares.use((req,res,next) => {
        const archive = process.env.SURVEY_SOURCE_ARCHIVE;
        if (local && req.url === '/broncode.zip' && (req.method === 'GET' || req.method === 'HEAD') && archive && existsSync(archive)) {
          res.setHeader('Content-Type','application/zip');
          res.setHeader('Content-Disposition','attachment; filename=ai-in-het-onderwijs.zip');
          res.setHeader('Content-Length',statSync(archive).size);
          if (req.method === 'HEAD') return void res.end();
          return void createReadStream(archive).pipe(res);
        }
        if (req.url?.startsWith('/api/')) return void api(req,res);
        next();
      });
    },
  }],server:{allowedHosts:process.env.SURVEY_PREVIEW_HOST ? [process.env.SURVEY_PREVIEW_HOST] : []}};
});
