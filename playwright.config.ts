import {randomUUID} from 'node:crypto';
import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir:'tests/browser',
  workers:1,
  use:{
    baseURL:'http://127.0.0.1:3017',
    headless:true,
    actionTimeout:10000,
    launchOptions:{executablePath:process.env.CHROMIUM_PATH},
  },
  webServer:{
    command:'npm exec vite -- --host 127.0.0.1 --port 3017 --strictPort --bypass-lock',
    env:{LOCAL_DEMO:'true',SURVEY_DEMO_STORE:'.playwright/browser-demo-'+randomUUID()+'.json',PUBLIC_SURVEY_URL:''},
    url:'http://127.0.0.1:3017',
    reuseExistingServer:false,
  },
});
