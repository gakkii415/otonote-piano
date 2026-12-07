import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./tests',timeout:35000,fullyParallel:false,workers:1,use:{baseURL:process.env.TEST_BASE_URL||'http://127.0.0.1:3001',headless:true,launchOptions:{executablePath:'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']},viewport:{width:1440,height:1100}},reporter:'list'});
