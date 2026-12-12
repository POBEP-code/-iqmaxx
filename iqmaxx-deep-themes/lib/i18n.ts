export type Lang='uk'|'zh';
export const LANGS:Lang[]=['uk','zh'];
export const THEMES=['auto','light','dark','pink','blue','green','red'] as const;
export type Theme=typeof THEMES[number];
export const LANG_NAMES:Record<Lang,string>={uk:'Українська',zh:'中文'};
export const CATS=[
{id:'psy',i:'🧠',q:{uk:'психологія мислення',zh:'心理学 思维'}},
{id:'self',i:'🌱',q:{uk:'саморозвиток мотивація звички',zh:'自我提升 习惯 动机'}},
{id:'look',i:'💎',q:{uk:'зовнішність привабливість догляд за шкірою',zh:'外貌 颜值 护肤 健身'}},
{id:'phi',i:'🏛️',q:{uk:'філософія філософ',zh:'哲学 哲学家'}},
{id:'sci',i:'🔬',q:{uk:'наука технології винахід',zh:'科学 技术 发明'}},
{id:'his',i:'📜',q:{uk:'історія цивілізація',zh:'历史 文明'}},
{id:'art',i:'🎨',q:{uk:'мистецтво культура художник',zh:'艺术 文化 艺术家'}},
{id:'mus',i:'🎬',q:{uk:'музика кіно режисер композитор',zh:'音乐 电影 导演'}},
{id:'com',i:'💬',q:{uk:'комунікація соціальні навички',zh:'沟通 社交技巧'}},
{id:'edu',i:'🎓',q:{uk:'освіта навчання педагогіка',zh:'教育 学习'}},
{id:'hea',i:'🫀',q:{uk:'здоров’я спосіб життя харчування',zh:'健康 生活方式 营养'}},
{id:'fin',i:'💰',q:{uk:'фінанси економіка інвестиції',zh:'金融 经济 投资'}},
{id:'boo',i:'📚',q:{uk:'книга література письменник -incategory:"Російська література" -incategory:"Російські письменники" -incategory:"Російські поети"',zh:'书籍 文学 作家'}},
{id:'fun',i:'✨',q:{uk:'цікаві факти феномен',zh:'有趣 现象 事实'}},
] as const;
const cat=(a:string[])=>Object.fromEntries(CATS.map((c,i)=>[c.id,a[i]]));
export const T={
uk:{app:'iqmaxx',home:'Головна',search:'Пошук',saved:'Обране',me:'Профіль',hello:'Добрий день',daily:'Стаття дня',digest:'Щоденна добірка',popular:'Популярне',fresh:'Нові публікації',cats:'Категорії',forYou:'Для вас',pickInt:'Оберіть інтереси в профілі — і тут з’являться рекомендації',pick:'Обрати інтереси',ph:'Пошук за назвою та змістом',empty:'Нічого не знайдено',err:'Не вдалося завантажити',retry:'Повторити',fav:'Обране',marks:'Закладки',hist:'Історія',none:'Поки порожньо',back:'Назад',read:'Прочитано',markRead:'Позначити прочитаним',summary:'Конспект',ask:'Запитайте за змістом статті',askBtn:'Знайти',noAns:'У статті не знайдено відповіді',reader:'Режим читання',share:'Поділитися',copied:'Посилання скопійовано',name:'Ім’я',lang:'Мова',theme:'Тема',light:'Світла',dark:'Темна',auto:'Авто',size:'Розмір тексту',interests:'Інтереси',stats:'Прочитано статей',clear:'Видалити всі дані',sure:'Видалити всі локальні дані?',src:'Джерело: Вікіпедія, CC BY-SA 4.0',min:'хв',ans:'Відповідь зі статті',loc:'uk-UA',words:'слів',readTime:'хв читання',addFav:'До обраного',inFav:'В обраному',remove:'Видалити',general:'Загальне',toLib:'До бібліотеки',favEmpty:'Тут поки порожньо. Натисніть ☆ на сторінці статті — і вона збережеться в обраному.',videos:'Відео',vAdd:'Додати посилання',vPh:'Посилання на відео TikTok',vSave:'Додати',vBad:'Потрібне повне посилання виду tiktok.com/@автор/video/123 від одного з трьох авторів',vEmpty:'Поки що тут немає відео. Додайте офіційні посилання на відео авторів кнопкою «+».',vOpen:'Відкрити в TikTok',vPlay:'Відтворити',vPause:'Пауза',vSound:'Звук',vMute:'Вимкнути звук',vFull:'На весь екран',vRemove:'Прибрати',vTap:'Якщо відео не почалося, натисніть ▶ на ньому',pink:'Рожева',blue:'Блакитна',green:'Зелена',red:'Червона',own:'Статті iqmaxx',srcLocal:'Авторська стаття iqmaxx',localNote:'Оглядова авторська стаття. Не є медичною чи психологічною порадою.',wpm:200,depth:'Глибина темряви',depthLo:'Насичений',depthHi:'Глибокий',font:'Шрифт',fontSys:'Стандартний',cat:cat(['Психологія','Саморозвиток','Looksmaxxing','Філософія','Наука','Історія','Мистецтво','Музика й кіно','Комунікація','Освіта','Здоров’я','Фінанси','Книги','Цікаві факти'])},
zh:{app:'iqmaxx',home:'首页',search:'搜索',saved:'收藏',me:'我的',hello:'你好',daily:'每日文章',digest:'每日精选',popular:'热门',fresh:'最新发布',cats:'分类',forYou:'为你推荐',pickInt:'在“我的”中选择兴趣，这里就会出现推荐',pick:'选择兴趣',ph:'按标题或内容搜索',empty:'没有找到结果',err:'加载失败',retry:'重试',fav:'收藏',marks:'书签',hist:'历史',none:'暂无内容',back:'返回',read:'已读',markRead:'标记为已读',summary:'摘要',ask:'就文章内容提问',askBtn:'查找',noAns:'文章中没有找到答案',reader:'阅读模式',share:'分享',copied:'链接已复制',name:'名字',lang:'语言',theme:'主题',light:'浅色',dark:'深色',auto:'自动',size:'文字大小',interests:'兴趣',stats:'已读文章数',clear:'删除所有数据',sure:'删除此设备上的所有本地数据？',src:'来源：维基百科，CC BY-SA 4.0',min:'分钟',ans:'文章中的答案',loc:'zh-CN',words:'字',readTime:'分钟阅读',wpm:350,addFav:'加入收藏',inFav:'已收藏',remove:'删除',general:'综合',toLib:'去文库',favEmpty:'这里还是空的。在文章页点击 ☆，文章就会保存到这里。',videos:'视频',vAdd:'添加链接',vPh:'TikTok 视频链接',vSave:'添加',vBad:'需要完整链接，如 tiktok.com/@作者/video/123，且作者须为指定的三位之一',vEmpty:'这里还没有视频。点击“＋”添加作者的官方视频链接。',vOpen:'在 TikTok 打开',vPlay:'播放',vPause:'暂停',vSound:'声音',vMute:'静音',vFull:'全屏',vRemove:'移除',vTap:'如果视频没有开始，请点击视频上的 ▶',pink:'粉色',blue:'蓝色',green:'绿色',red:'红色',own:'iqmaxx 文章',srcLocal:'iqmaxx 原创文章',localNote:'概述性原创文章，不构成医疗或心理建议。',depth:'暗度',depthLo:'浓郁',depthHi:'极深',font:'字体',fontSys:'默认',cat:cat(['心理学','自我提升','颜值提升','哲学','科学','历史','艺术','音乐与电影','沟通','教育','健康','金融','书籍','趣闻'])},
};
export type Dict=(typeof T)['uk'];
const _parity:Dict=T.zh;void _parity;
