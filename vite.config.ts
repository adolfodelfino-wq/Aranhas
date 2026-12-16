import {pages} from './editorial/site';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      {
        name: 'editorial',
        generateBundle(){
          for(const [fileName,source] of Object.entries(pages())) this.emitFile({type:'asset',fileName,source});
        },
        configureServer(server){
          server.middlewares.use((req,res,next)=>{
            const url=new URL(req.url??'/','http://localhost').pathname.slice(1);
            if(!url.startsWith('editorial/')&&url!=='sitemap.xml') return next();
            const path=url.endsWith('/')?url+'index.html':url;
            const file=pages()[path];
            if(!file)return next();
            res.setHeader('Content-Type',(path.endsWith('.xml')?'application/xml':path.endsWith('.json')?'application/json':'text/html')+'; charset=utf-8');
            res.end(file);
          });
        }
      },
      tailwindcss(),
      {
        name: 'ancora-private-entry',
        apply: 'build',
        transformIndexHtml(html, context) {
          if (!context.filename.endsWith('/ancora/index.html')) return html;
          return html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`);
        },
      },
    ],
    build: {
      rollupOptions: {
        input: { nexus: path.resolve(__dirname, 'index.html'), ancora: path.resolve(__dirname, 'ancora/index.html') },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
