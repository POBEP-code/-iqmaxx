/** Selectable reading fonts. `css` points at the CSS variable that next/font defines on <html> (see app/layout.tsx). */
export const FONTS=[
{id:'sys',name:'System',css:''},
{id:'inter',name:'Inter',css:'var(--f-inter)'},
{id:'roboto',name:'Roboto',css:'var(--f-roboto)'},
{id:'montserrat',name:'Montserrat',css:'var(--f-montserrat)'},
{id:'opensans',name:'Open Sans',css:'var(--f-opensans)'},
{id:'playfair',name:'Playfair Display',css:'var(--f-playfair)'},
{id:'lora',name:'Lora',css:'var(--f-lora)'},
{id:'jetbrains',name:'JetBrains Mono',css:'var(--f-jetbrains)'},
{id:'nunito',name:'Nunito',css:'var(--f-nunito)'},
{id:'oswald',name:'Oswald',css:'var(--f-oswald)'},
{id:'comfortaa',name:'Comfortaa',css:'var(--f-comfortaa)'},
] as const;
export type FontId=typeof FONTS[number]['id'];
export const FONT_IDS:string[]=FONTS.map(f=>f.id);
