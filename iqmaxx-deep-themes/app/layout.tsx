import type {Metadata,Viewport} from 'next';
import {Inter,Roboto,Montserrat,Open_Sans,Playfair_Display,Lora,JetBrains_Mono,Nunito,Oswald,Comfortaa} from 'next/font/google';
import './globals.css';
const sub=['latin','cyrillic'] as ('latin'|'cyrillic')[];
const inter=Inter({subsets:sub,variable:'--f-inter',display:'swap'});
const roboto=Roboto({subsets:sub,weight:['400','500','700'],variable:'--f-roboto',display:'swap'});
const montserrat=Montserrat({subsets:sub,variable:'--f-montserrat',display:'swap'});
const opensans=Open_Sans({subsets:sub,variable:'--f-opensans',display:'swap'});
const playfair=Playfair_Display({subsets:sub,variable:'--f-playfair',display:'swap'});
const lora=Lora({subsets:sub,variable:'--f-lora',display:'swap'});
const jetbrains=JetBrains_Mono({subsets:sub,variable:'--f-jetbrains',display:'swap'});
const nunito=Nunito({subsets:sub,variable:'--f-nunito',display:'swap'});
const oswald=Oswald({subsets:sub,variable:'--f-oswald',display:'swap'});
const comfortaa=Comfortaa({subsets:sub,variable:'--f-comfortaa',display:'swap'});
const vars=[inter,roboto,montserrat,opensans,playfair,lora,jetbrains,nunito,oswald,comfortaa].map(f=>f.variable).join(' ');
export const metadata:Metadata={title:'iqmaxx',description:'Безкоштовна бібліотека статей',manifest:'/manifest.webmanifest',
 appleWebApp:{capable:true,title:'iqmaxx',statusBarStyle:'default'},icons:{icon:'/icon-192.png',apple:'/apple-touch-icon.png'}};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:[{media:'(prefers-color-scheme: light)',color:'#faf8f5'},{media:'(prefers-color-scheme: dark)',color:'#15181a'}]};
export default function Root({children}:{children:React.ReactNode}){return <html lang="uk" className={vars}><body>{children}</body></html>}
