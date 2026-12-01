import { THEME_COLORS, THEME_STORAGE_KEY } from "@/lib/theme";

const code = `(function(){try{
var key=${JSON.stringify(THEME_STORAGE_KEY)};
var mode=localStorage.getItem(key);
if(mode!=='light'&&mode!=='dark'&&mode!=='system'){
  var legacy=localStorage.getItem('zorie_theme');
  mode=(legacy==='light'||legacy==='dark')?legacy:'system';
}
try{localStorage.setItem(key,mode);}catch(e){}
var mq=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)');
function resolve(m){return m==='dark'||(m==='system'&&mq&&mq.matches)?'dark':'light';}
var root=document.documentElement;
function apply(m){
  var t=resolve(m);
  root.dataset.theme=t;
  root.dataset.themeMode=m;
  root.style.colorScheme=t;
  var meta=document.querySelector('meta[name="theme-color"]');
  if(meta){meta.setAttribute('content',t==='dark'?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)});}
}
apply(mode);
if(mq){
  var onChange=function(){ var current=localStorage.getItem(key); if(current==='system'){ apply('system'); } };
  if(mq.addEventListener){mq.addEventListener('change',onChange);}
  else if(mq.addListener){mq.addListener(onChange);}
}
}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
