import {covers} from './editorial/capas';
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
        async generateBundle(){
          for await(const asset of covers())this.emitFile({type:'asset',...asset});
          for(const [fileName,source] of Object.entries(pages())) this.emitFile({type:'asset',fileName,source});
        },
        configureServer(server){
          let previews:Promise<Map<string,Buffer>>|undefined;
          server.watcher.on('all',(_,file)=>{if(file.replaceAll('\\','/').includes('editorial/capas/'))previews=undefined});
          server.middlewares.use(async(req,res,next)=>{
            const url=new URL(req.url??'/','http://localhost').pathname.slice(1);
            if(!url.startsWith('editorial/')&&url!=='sitemap.xml') return next();
            if(url.startsWith('editorial/capas/')){
              try{
                previews??=(async()=>{
                  const files=new Map<string,Buffer>();
                  for await(const {fileName,source} of covers())files.set(fileName,source);
                  return files;
                })();
                const data=(await previews).get(url);
                if(!data){res.statusCode=404;res.end();return}
                res.setHeader('Content-Type',url.endsWith('.jpg')?'image/jpeg':'image/webp');
                res.end(data);
              }catch(error){previews=undefined;next(error)}
              return;
            }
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
