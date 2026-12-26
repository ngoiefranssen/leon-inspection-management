import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import { cssVariableBlock } from '@/theme/cssVariables';
import { darkColors, lightColors } from '@/theme/palettes';

const themeBootScript = `(function(){try{var raw=localStorage.getItem('hh-wms.settings');var s=raw?JSON.parse(raw):{};var theme=s.theme||'system';var dark=theme==='dark'||(theme!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var light=${JSON.stringify(cssVariableBlock(lightColors))};var night=${JSON.stringify(cssVariableBlock(darkColors))};document.documentElement.style.cssText+=(dark?night:light);document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.lang=s.language==='zh'?'zh-CN':(s.language||'en');}catch(e){}})();`;

export default function Root({ children }: { children: React.ReactNode }) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();

  return (
    <html lang="fr" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <link rel="preload" href="/fonts/MaterialCommunityIcons.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <style
          dangerouslySetInnerHTML={{
            __html: `@font-face{font-family:"material-community";src:url("/fonts/MaterialCommunityIcons.ttf") format("truetype");font-display:swap}:root{${cssVariableBlock(lightColors)}}`,
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
