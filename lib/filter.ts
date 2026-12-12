/**
 * Blocklist: items whose title or intro text match are never shown in search, feeds or recommendations.
 * Edit this list to change what is hidden. Matching is case-insensitive, on whole word beginnings.
 */
export const BLOCKED_PHRASES=['російська література','російськомовна література','російської літератури','russian literature'];
export const BLOCKED_STEMS=['росі[яїюєй]','російськ','росіян','russia','russian'];
const RE=new RegExp('(?:^|[^\\p{L}])(?:'+[...BLOCKED_PHRASES.map(p=>p.replace(/\s+/g,'\\s+')),...BLOCKED_STEMS].join('|')+')','iu');
export const BLOCKED_CJK=['俄罗斯','俄羅斯','俄国','俄國','俄语文学','俄語文學','俄罗斯文学'];
export const isBlocked=(i:{title:string;extract?:string})=>{const t=`${i.title} ${i.extract??''}`;return RE.test(t)||BLOCKED_CJK.some(x=>t.includes(x))};
