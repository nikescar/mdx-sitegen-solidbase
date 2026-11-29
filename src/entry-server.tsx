// @refresh reload
import { getHtmlProps } from "@kobalte/solidbase/server";
import { createHandler, StartServer } from "@solidjs/start/server";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html {...getHtmlProps()}>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="favicon.ico" />
          <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
          <script>{`(function(){const theme=localStorage.getItem('vitepress-theme-appearance')||'auto';const prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;const isDark=!theme||theme==='auto'?prefersDark:theme==='dark';if(isDark){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-kb-theme','dark')}else{document.documentElement.setAttribute('data-kb-theme','light')}})()`}</script>
          {assets}
        </head>
        <body>
          <div id="app">{children}</div>
          {scripts}
        </body>
      </html>
    )}
  />
));
