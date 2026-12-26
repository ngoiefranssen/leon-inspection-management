const FONT_FAMILY = 'material-community';
const FONT_URL = '/fonts/MaterialCommunityIcons.ttf';
const STYLE_ID = 'expo-generated-fonts';

function installFace() {
  if (typeof document === 'undefined') return;
  let style = document.getElementById(STYLE_ID);
  if (!(style instanceof HTMLStyleElement)) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  const rule = `@font-face{font-family:${JSON.stringify(FONT_FAMILY)};src:url(${JSON.stringify(FONT_URL)}) format("truetype");font-display:swap}`;
  const sheet = style.sheet;
  if (!sheet) {
    style.appendChild(document.createTextNode(rule));
    return;
  }
  const present = [...sheet.cssRules].some((item) => item.cssText.includes(FONT_FAMILY) && item.cssText.includes(FONT_URL));
  if (!present) sheet.insertRule(rule, sheet.cssRules.length);
}

installFace();
