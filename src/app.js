const KEY="gam_local_v1";
const $=id=>document.getElementById(id);
let state=readState();

const SLOT_NAMES={flower:"生の花",plume:"死の羽",sands:"時の砂",goblet:"空の杯",circlet:"理の冠"};
const STAT_NAMES={hp:"HP",hp_:"HP%",atk:"攻撃力",atk_:"攻撃力%",def:"防御力",def_:"防御力%",critRate_:"会心率",critDMG_:"会心ダメージ",enerRech_:"元素チャージ効率",eleMas:"元素熟知",physical_dmg_:"物理ダメージ",anemo_dmg_:"風元素ダメージ",geo_dmg_:"岩元素ダメージ",electro_dmg_:"雷元素ダメージ",hydro_dmg_:"水元素ダメージ",pyro_dmg_:"炎元素ダメージ",cryo_dmg_:"氷元素ダメージ",dendro_dmg_:"草元素ダメージ",heal_:"与える治療効果"};
const SET_NAMES={GladiatorsFinale:"剣闘士のフィナーレ",WanderersTroupe:"大地を流浪する楽団",NoblesseOblige:"旧貴族のしつけ",ViridescentVenerer:"翠緑の影",CrimsonWitchOfFlames:"燃え盛る炎の魔女",ThunderingFury:"雷のような怒り",BlizzardStrayer:"氷風を彷徨う勇士",ArchaicPetra:"悠久の磐岩",RetracingBolide:"逆飛びの流星",TenacityOfTheMillelith:"千岩牢固",PaleFlame:"蒼白の炎",ShimenawasReminiscence:"追憶のしめ縄",EmblemOfSeveredFate:"絶縁の旗印",HuskOfOpulentDreams:"華館夢醒形骸記",OceanHuedClam:"海染硨磲",VermillionHereafter:"辰砂往生録",EchoesOfAnOffering:"来歆の余響",DeepwoodMemories:"深林の記憶",GildedDreams:"金メッキの夢",DesertPavilionChronicle:"砂上の楼閣の史話",FlowerOfParadiseLost:"楽園の絶花",NymphsDream:"水仙の夢",VourukashasGlow:"花海甘露の光",MarechausseeHunter:"ファントムハンター",GoldenTroupe:"黄金の劇団",SongOfDaysPast:"在りし日の歌",FragmentOfHarmonicWhimsy:"諧律奇想の断章",UnfinishedReverie:"未完の熾夢",ScrollOfTheHeroOfCinderCity:"灰燼の都に立つ英雄の絵巻",ObsidianCodex:"黒曜の秘典"};
function readState(){try{const x=JSON.parse(localStorage.getItem(KEY));return x&&Array.isArray(x.artifacts)?x:{artifacts:[],uid:"",characters:[]};}catch{return{artifacts:[],uid:"",characters:[]};}}
function saveState(){try{localStorage.setItem(KEY,JSON.stringify(state));render();}catch(e){alert("端末内保存に失敗しました。空き容量を確認してください。");}}
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function statName(k){return STAT_NAMES[k]||k||"—";}
function makeId(a){return [a.setKey,a.slot,a.rarity,a.level,a.main,a.substats].join("|");}
function normalizeGood(data){
 if(!data||typeof data!=="object"||Array.isArray(data))throw Error("JSONの形式が正しくありません。");
 if(data.format==="GAM_LOCAL_EXPORT_V1"){
  if(!Array.isArray(data.artifacts))throw Error("バックアップ内にartifacts配列がありません。");
  return{items:data.artifacts.map((a,i)=>({...a,id:a.id||"backup:"+i})),characters:Array.isArray(data.characters)?data.characters:[],source:"本アプリのバックアップ",version:"1"};
 }
 if(data.format&&data.format!=="GOOD")throw Error("GOOD形式または本アプリのバックアップではありません。");
 if(!Array.isArray(data.artifacts))throw Error("GOOD JSONのartifacts配列がありません。");
 const occurrences=new Map();
 const items=data.artifacts.map((a,i)=>{
  if(!a||typeof a!=="object")throw Error((i+1)+"件目のデータが不正です。");
  const setKey=a.setKey??a.set_key??a.setName??a.set??"";
  const slot=a.slotKey??a.slot_key??a.slot??"";
  const mainKey=a.mainStatKey??a.main_stat_key??a.mainStat??"";
  const subs=Array.isArray(a.substats)?a.substats:[];
  const substats=subs.map(s=>statName(s.key??s.stat??"")+" "+(s.value??s.append??"")).join(" / ");
  const item={setKey,set:SET_NAMES[setKey]||setKey||"名称不明",name:SET_NAMES[setKey]||setKey||"名称不明",slot,main:statName(mainKey),mainKey,level:Number(a.level??0),rarity:Number(a.rarity??5),substats,location:a.location||"",lock:Boolean(a.lock)};
  const signature=makeId(item)+"|"+item.location+"|"+item.lock;
  const occurrence=occurrences.get(signature)||0;occurrences.set(signature,occurrence+1);
  item.id=signature+"|copy:"+occurrence;
  return item;
 });
 const chars=data.characters?(Array.isArray(data.characters)?data.characters:Object.keys(data.characters)): [];
 return{items,characters:chars,source:data.source||"GOOD",version:data.version??"不明"};
}
function render(){
 $("artifactCount").textContent=state.artifacts.length.toLocaleString("ja-JP");
 $("storageState").textContent=(new Blob([JSON.stringify(state)]).size/1024).toFixed(1)+" KB";
 $("importStatus").textContent=state.artifacts.length+"件を端末内に保存";
 $("uidInput").value=state.uid||"";
 $("characterCount").textContent=Array.isArray(state.characters)?state.characters.length:"0";
 const q=$("searchInput").value.toLowerCase(),slot=$("slotFilter").value,rarity=$("rarityFilter").value;
 const rows=state.artifacts.filter(a=>(!q||(a.name+" "+a.set+" "+a.setKey).toLowerCase().includes(q))&&(!slot||a.slot===slot)&&(!rarity||String(a.rarity)===rarity));
 $("artifactRows").innerHTML=rows.map(a=>"<tr><td>"+safe(a.name)+"</td><td>"+safe(a.set)+"</td><td>"+safe(SLOT_NAMES[a.slot]||a.slot)+"</td><td>"+safe(a.main)+"</td><td>"+safe(a.substats)+"</td><td>+"+safe(a.level)+"</td></tr>").join("")||'<tr><td colspan="6">'+(state.artifacts.length?"条件に一致する聖遺物はありません。":"GOOD JSONを読み込むと、ここに聖遺物が表示されます。")+"</td></tr>";
}
$("importGood").onclick=()=>$("goodFile").click();
$("goodFile").onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const parsed=normalizeGood(JSON.parse(await file.text()));
  if(!parsed.items.length)throw Error("聖遺物データが0件です。");
  const map=new Map(state.artifacts.map(a=>[a.id,a]));
  parsed.items.forEach(a=>map.set(a.id,a));
  state.artifacts=[...map.values()];
  if(parsed.characters.length)state.characters=parsed.characters;
  saveState();
  alert(parsed.items.length+"件を読み込みました。\nGOOD v"+parsed.version);
 }catch(err){alert("読み込みに失敗しました。\n"+err.message);}
 e.target.value="";
};
$("exportData").onclick=()=>{
 const blob=new Blob([JSON.stringify({format:"GAM_LOCAL_EXPORT_V1",...state},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="genshin-artifact-master-backup.json";a.click();URL.revokeObjectURL(url);
};
$("saveUid").onclick=()=>{
 const uid=$("uidInput").value.trim();
 if(uid&&!/^\d{9,10}$/.test(uid)){alert("UIDは9〜10桁の数字で入力してください。");return;}
 state.uid=uid;saveState();$("uidStatus").textContent=uid?"UIDをこの端末に保存しました。公開展示情報の取得機能は未接続です。":"UIDを削除しました。";
};
["searchInput","slotFilter","rarityFilter"].forEach(id=>$(id).oninput=render);
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{
 document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===t));
 document.querySelectorAll(".view").forEach(x=>x.classList.toggle("hidden",x.id!=="view-"+t.dataset.view));
});
render();