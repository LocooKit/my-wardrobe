import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
export default defineConfig({base:'./',plugins:[react(),VitePWA({strategies:'injectManifest',srcDir:'src',filename:'sw.ts',registerType:'autoUpdate',injectManifest:{globPatterns:['**/*.{js,css,html,svg,png,wasm}'],maximumFileSizeToCacheInBytes:30000000},manifest:{name:'Мой гардероб',short_name:'Гардероб',lang:'ru',start_url:'./',scope:'./',display:'standalone',background_color:'#f7f8f5',theme_color:'#244f46',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}],share_target:{action:'./receive',method:'POST',enctype:'multipart/form-data',params:{files:[{name:'photos',accept:['image/*']}]}}}})]});

