import {readFileSync} from 'node:fs'
const stylesheets=JSON.parse(readFileSync(new URL('../src/locales/fonts.json',import.meta.url),'utf8'))

/** Vite rewrites the app's public URL; static guides use a path relative to the project root. */
export function fontHead(locale,root='/'){
 const stylesheet=stylesheets[locale]
 if(!stylesheet)throw Error('Missing font stylesheet for locale '+locale)
 return `<link rel="stylesheet" data-imp-locale-font="${locale}" href="${root}${stylesheet}">`
}
