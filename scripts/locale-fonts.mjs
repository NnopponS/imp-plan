import {readFileSync} from 'node:fs'
const stylesheets=JSON.parse(readFileSync(new URL('../src/locales/fonts.json',import.meta.url),'utf8'))

/** Keep the first paint and the static guides on the same language-specific font. */
export function fontHead(locale){
 const stylesheet=stylesheets[locale]
 if(!stylesheet)throw Error('Missing font stylesheet for locale '+locale)
 return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
<link rel="stylesheet" data-imp-locale-font="${locale}" href="${stylesheet.replaceAll('&','&amp;')}">`
}
