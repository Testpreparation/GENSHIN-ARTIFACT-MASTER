"use strict";
const KEY="gam_local_v2";
const $=id=>document.getElementById(id);
const SLOTS=["flower","plume","sands","goblet","circlet"];
const SLOT_NAMES={flower:"生の花",plume:"死の羽",sands:"時の砂",goblet:"空の杯",circlet:"理の冠"};
const STAT_NAMES={hp:"HP",hp_:"HP%",atk:"攻撃力",atk_:"攻撃力%",def:"防御力",def_:"防御力%",critRate_:"会心率",critDMG_:"会心ダメージ",enerRech_:"元素チャージ効率",eleMas:"元素熟知",physical_dmg_:"物理ダメージ",anemo_dmg_:"風元素ダメージ",geo_dmg_:"岩元素ダメージ",electro_dmg_:"雷元素ダメージ",hydro_dmg_:"水元素ダメージ",pyro_dmg_:"炎元素ダメージ",cryo_dmg_:"氷元素ダメージ",dendro_dmg_:"草元素ダメージ",heal_:"与える治療効果",burst_dmg_:"元素爆発ダメージ",skill_dmg_:"元素スキルダメージ",normal_charged_dmg_:"通常・重撃ダメージ",charged_dmg_:"重撃ダメージ",normal_dmg_:"通常攻撃ダメージ",plunge_dmg_:"落下攻撃ダメージ",elemental_dmg_:"全元素ダメージ",shield_:"シールド強化"};
const GOOD_STATS={FIGHT_PROP_HP:"hp",FIGHT_PROP_HP_PERCENT:"hp_",FIGHT_PROP_ATTACK:"atk",FIGHT_PROP_ATTACK_PERCENT:"atk_",FIGHT_PROP_DEFENSE:"def",FIGHT_PROP_DEFENSE_PERCENT:"def_",FIGHT_PROP_CRITICAL:"critRate_",FIGHT_PROP_CRITICAL_HURT:"critDMG_",FIGHT_PROP_CHARGE_EFFICIENCY:"enerRech_",FIGHT_PROP_ELEMENT_MASTERY:"eleMas",FIGHT_PROP_PHYSICAL_ADD_HURT:"physical_dmg_",FIGHT_PROP_HEAL_ADD:"heal_",FIGHT_PROP_FIRE_ADD_HURT:"pyro_dmg_",FIGHT_PROP_ELEC_ADD_HURT:"electro_dmg_",FIGHT_PROP_WATER_ADD_HURT:"hydro_dmg_",FIGHT_PROP_ICE_ADD_HURT:"cryo_dmg_",FIGHT_PROP_WIND_ADD_HURT:"anemo_dmg_",FIGHT_PROP_ROCK_ADD_HURT:"geo_dmg_",FIGHT_PROP_GRASS_ADD_HURT:"dendro_dmg_"};
const SLOT_ALIASES={flower:"flower",EQUIP_BRACER:"flower",plume:"plume",EQUIP_NECKLACE:"plume",sands:"sands",EQUIP_SHOES:"sands",goblet:"goblet",EQUIP_RING:"goblet",circlet:"circlet",EQUIP_DRESS:"circlet"};
const SET_NAMES={GladiatorsFinale:"剣闘士のフィナーレ",WanderersTroupe:"大地を流浪する楽団",NoblesseOblige:"旧貴族のしつけ",ViridescentVenerer:"翠緑の影",CrimsonWitchOfFlames:"燃え盛る炎の魔女",ThunderingFury:"雷のような怒り",BlizzardStrayer:"氷風を彷徨う勇士",ArchaicPetra:"悠久の磐岩",RetracingBolide:"逆飛びの流星",TenacityOfTheMillelith:"千岩牢固",PaleFlame:"蒼白の炎",ShimenawasReminiscence:"追憶のしめ縄",EmblemOfSeveredFate:"絶縁の旗印",HuskOfOpulentDreams:"華館夢醒形骸記",OceanHuedClam:"海染硨磲",VermillionHereafter:"辰砂往生録",EchoesOfAnOffering:"来歆の余響",DeepwoodMemories:"深林の記憶",GildedDreams:"金メッキの夢",DesertPavilionChronicle:"砂上の楼閣の史話",FlowerOfParadiseLost:"楽園の絶花",NymphsDream:"水仙の夢",VourukashasGlow:"花海甘露の光",MarechausseeHunter:"ファントムハンター",GoldenTroupe:"黄金の劇団",SongOfDaysPast:"在りし日の歌",FragmentOfHarmonicWhimsy:"諧律奇想の断章",UnfinishedReverie:"未完の熾夢",ScrollOfTheHeroOfCinderCity:"灰燼の都に立つ英雄の絵巻",ObsidianCodex:"黒曜の秘典",HeartOfDepth:"沈淪の心",NighttimeWhispersInTheEchoingWoods:"残響の森で囁かれる夜話",LongNightsOath:"長き夜の誓い",FinaleOfTheDeepGalleries:"深廊の終曲",SilkenMoonsSerenade:"月を紡ぐ夜の歌",AubadeOfMorningstarAndMoon:"暁の星と月の歌"};
const DEFAULT_WEIGHTS={critRate_:2,critDMG_:1,atk_:0.8,enerRech_:0.5,eleMas:0.35,physical_dmg_:0.6,anemo_dmg_:0.6,geo_dmg_:0.6,electro_dmg_:0.6,hydro_dmg_:0.6,pyro_dmg_:0.6,cryo_dmg_:0.6,dendro_dmg_:0.6,burst_dmg_:0.5,skill_dmg_:0.5,normal_charged_dmg_:0.5,charged_dmg_:0.5,normal_dmg_:0.5,plunge_dmg_:0.5,elemental_dmg_:0.6,shield_:0.2,atk:0.05,hp_:0.15,def_:0.1,hp:0.01,def:0.01};
let state=load();
let editing=null;
function fresh(){return{artifacts:[],profiles:[],uid:"",calculator:{},characters:[],artifactSets:[],weapons:[],recommendedBuilds:[],version:2};}
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.artifacts))return{...fresh(),...v,profiles:Array.isArray(v.profiles)?v.profiles:[],characters:Array.isArray(v.characters)?v.characters:[],artifactSets:Array.isArray(v.artifactSets)?v.artifactSets:[],weapons:Array.isArray(v.weapons)?v.weapons:[],recommendedBuilds:Array.isArray(v.recommendedBuilds)?v.recommendedBuilds:[]};const old=JSON.parse(localStorage.getItem("gam_local_v1"));if(old&&Array.isArray(old.artifacts))return{...fresh(),...old,profiles:[],artifacts:old.artifacts.map((a,i)=>({...a,id:a.id||"legacy:"+i,legacySubstatsText:typeof a.substats==="string"?a.substats:"",substats:Array.isArray(a.substats)?a.substats:[]}))};return fresh();}catch{return fresh();}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));render();}catch(e){alert("保存に失敗しました。ブラウザの空き容量を確認してください。");}}
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function statKey(k){if(!k)return"";if(STAT_NAMES[k])return k;if(GOOD_STATS[k])return GOOD_STATS[k];const x=String(k).replace(/^FIGHT_PROP_/,"");const map={HP_PERCENT:"hp_",ATTACK_PERCENT:"atk_",DEFENSE_PERCENT:"def_",CRITICAL:"critRate_",CRITICAL_HURT:"critDMG_",CHARGE_EFFICIENCY:"enerRech_",ELEMENT_MASTERY:"eleMas",HP:"hp",ATTACK:"atk",DEFENSE:"def"};return map[x]||k;}
function statLabel(k){return STAT_NAMES[statKey(k)]||String(k||"不明");}
function slotKey(s){return SLOT_ALIASES[s]||s;}
function formatStat(k,v){if(v===undefined||v===null||v==="")return"";const n=Number(v);if(!Number.isFinite(n))return String(v);return (["hp_","atk_","def_","critRate_","critDMG_","enerRech_","physical_dmg_","anemo_dmg_","geo_dmg_","electro_dmg_","hydro_dmg_","pyro_dmg_","cryo_dmg_","dendro_dmg_","heal_"].includes(statKey(k))?(n<=1?n*100:n).toFixed(1)+"%":String(n));}
function numericStat(k,v){let n=Number(v)||0;if(["hp_","atk_","def_","critRate_","critDMG_","enerRech_","physical_dmg_","anemo_dmg_","geo_dmg_","electro_dmg_","hydro_dmg_","pyro_dmg_","cryo_dmg_","dendro_dmg_","heal_"].includes(statKey(k))&&Math.abs(n)<=1)n*=100;return n;}
function normalizeEnka(data){
 if(!Array.isArray(data.avatarInfoList))throw Error("Enka形式の公開展示データが見つかりません。");
 const items=[];
 data.avatarInfoList.forEach((avatar,ai)=>{
  (avatar.equipList||[]).forEach((equip,ei)=>{
   if(!equip.reliquary||!equip.flat)return;
   const flat=equip.flat,slot=slotKey(flat.equipType);
   if(!SLOTS.includes(slot))return;
   const mainProp=flat.reliquaryMainstat||{};
   const mainKey=statKey(mainProp.mainPropId||mainProp.key||"");
   const substats=(flat.reliquarySubstats||[]).map(s=>{const key=statKey(s.appendPropId||s.appendPropID||s.key||s.mainPropId||"");return{key,value:numericStat(key,s.propValue??s.value??0)};}).filter(s=>s.key);
   const icon=String(flat.icon||"");const match=icon.match(/UI_RelicIcon_(\d+)_/);const setId=match?match[1]:(Object.keys(flat.setNameTextHashMap||{})[0]||"unknown");const knownSet=(state.artifactSets||[]).find(s=>String(s.id)===String(setId));
   const rarity=Number(flat.rankLevel||5),level=Math.max(0,Number(equip.reliquary.level||1)-1);
   const id="enka:"+String(avatar.avatarId||ai)+":"+String(equip.itemId||ei);
   items.push({id,setId,setKey:knownSet?knownSet.slug:"EnkaSet:"+setId,set:knownSet?knownSet.name:"セット名未解決（Enka ID "+setId+"）",slot,mainKey,main:statLabel(mainKey),level,rarity,substats,location:String(avatar.avatarId||""),lock:false,source:"Enka"});
  });
 });
 if(!items.length)throw Error("公開展示内に聖遺物が見つかりません。キャラクター詳細が公開されているか確認してください。");
 return{items,profiles:[],source:"Enka.Network 公開展示"};
}
function normalizeGood(data){
 if(!data||typeof data!=="object"||Array.isArray(data))throw Error("JSONの最上位はオブジェクトである必要があります。");
 if(Array.isArray(data.avatarInfoList))return normalizeEnka(data);
 if(data.format==="GAM_LOCAL_EXPORT_V1"||data.format==="GAM_LOCAL_EXPORT_V2"){if(!Array.isArray(data.artifacts))throw Error("バックアップのartifactsが不正です。");return{items:data.artifacts.map((a,i)=>({...a,id:a.id||"backup:"+i,legacySubstatsText:typeof a.substats==="string"?a.substats:(a.legacySubstatsText||""),substats:Array.isArray(a.substats)?a.substats:[]})),profiles:Array.isArray(data.profiles)?data.profiles:[],source:"本アプリのバックアップ",backup:{uid:data.uid||"",calculator:data.calculator||{},characters:Array.isArray(data.characters)?data.characters:[],artifactSets:Array.isArray(data.artifactSets)?data.artifactSets:[],weapons:Array.isArray(data.weapons)?data.weapons:[],recommendedBuilds:Array.isArray(data.recommendedBuilds)?data.recommendedBuilds:[]}};}
 if(data.format!=="GOOD")throw Error("GOOD形式ではありません（format: GOOD が必要です）。");
 if(!Array.isArray(data.artifacts))throw Error("GOOD JSONにartifacts配列がありません。");
 const occurrences=new Map();
 const items=data.artifacts.map((a,i)=>{
  if(!a||typeof a!=="object")throw Error((i+1)+"件目の聖遺物データが不正です。");
  const setKey=a.setKey??a.set_key??a.setName??a.set??"";
  const slot=slotKey(a.slotKey??a.slot_key??a.slot??"");
  const mainKey=statKey(a.mainStatKey??a.main_stat_key??a.mainStat??"");
  const subs=Array.isArray(a.substats)?a.substats:Array.isArray(a.subStats)?a.subStats:[];
  const substats=subs.map(s=>({key:statKey(s.key??s.stat??""),value:numericStat(s.key??s.stat??"",s.value??s.append??0)})).filter(s=>s.key);
  const signature=[setKey,slot,a.rarity??5,a.level??0,mainKey,JSON.stringify(substats),a.location||"",Boolean(a.lock??a.locked??false)].join("|");const occurrence=occurrences.get(signature)||0;occurrences.set(signature,occurrence+1);
  const item={id:"good:"+signature+":copy:"+occurrence,setKey,set:SET_NAMES[setKey]||setKey||"名称不明",slot,mainKey,main:statLabel(mainKey),level:Number(a.level??0),rarity:Number(a.rarity??5),substats,location:a.location||"",lock:Boolean(a.lock??a.locked??false)};
  if(!SLOTS.includes(item.slot))throw Error((i+1)+"件目の部位を判定できません: "+String(a.slotKey??a.slot??"未指定"));
  return item;
 });
 return{items,profiles:[],source:"GOOD v"+String(data.version??"?")};
}
const MAIN_MAX={5:{hp:4780,atk:311,hp_:46.6,atk_:46.6,def_:58.3,critRate_:31.1,critDMG_:62.2,enerRech_:51.8,eleMas:187,physical_dmg_:58.3,anemo_dmg_:46.6,geo_dmg_:46.6,electro_dmg_:46.6,hydro_dmg_:46.6,pyro_dmg_:46.6,cryo_dmg_:46.6,dendro_dmg_:46.6,heal_:35.9},4:{hp:3571,atk:232,hp_:34.8,atk_:34.8,def_:43.5,critRate_:23.2,critDMG_:46.4,enerRech_:38.7,eleMas:139,physical_dmg_:43.5,anemo_dmg_:34.8,geo_dmg_:34.8,electro_dmg_:34.8,hydro_dmg_:34.8,pyro_dmg_:34.8,cryo_dmg_:34.8,dendro_dmg_:34.8,heal_:26.8},3:{hp:2587,atk:169,hp_:25.2,atk_:25.2,def_:31.5,critRate_:16.8,critDMG_:33.6,enerRech_:28,eleMas:100,physical_dmg_:42.8,anemo_dmg_:25.2,geo_dmg_:25.2,electro_dmg_:25.2,hydro_dmg_:25.2,pyro_dmg_:25.2,cryo_dmg_:25.2,dendro_dmg_:25.2,heal_:19.4}};
const SET_2PC={NighttimeWhispersInTheEchoingWoods:{atk_:18},FragmentOfHarmonicWhimsy:{atk_:18},UnfinishedReverie:{atk_:18},SilkenMoonsSerenade:{enerRech_:20},AubadeOfMorningstarAndMoon:{eleMas:80},GladiatorsFinale:{atk_:18},ShimenawasReminiscence:{atk_:18},VermillionHereafter:{atk_:18},EchoesOfAnOffering:{atk_:18},TenacityOfTheMillelith:{hp_:20},VourukashasGlow:{hp_:20},HuskOfOpulentDreams:{def_:30},EmblemOfSeveredFate:{enerRech_:20},WanderersTroupe:{eleMas:80},GildedDreams:{eleMas:80},FlowerOfParadiseLost:{eleMas:80},CrimsonWitchOfFlames:{pyro_dmg_:15},ThunderingFury:{electro_dmg_:15},BlizzardStrayer:{cryo_dmg_:15},ViridescentVenerer:{anemo_dmg_:15},ArchaicPetra:{geo_dmg_:15},HeartOfDepth:{hydro_dmg_:15},NymphsDream:{hydro_dmg_:15},DeepwoodMemories:{dendro_dmg_:15},BloodstainedChivalry:{physical_dmg_:25},PaleFlame:{physical_dmg_:25},NoblesseOblige:{burst_dmg_:20},GoldenTroupe:{skill_dmg_:20},MarechausseeHunter:{normal_charged_dmg_:15},LongNightsOath:{plunge_dmg_:25},FinaleOfTheDeepGalleries:{cryo_dmg_:15}};
function artifactSetKey(a){const raw=a.setKey||a.set||"";if(SET_2PC[raw])return raw;const found=Object.entries(SET_NAMES).find(([k,v])=>v===raw);if(found)return found[0];const loaded=(state.artifactSets||[]).find(s=>s.name===raw||String(s.id)===String(a.setId||""));return loaded?loaded.slug:raw;}
function artifactSetSlug(a){const raw=a.setKey||a.set||"";const loaded=(state.artifactSets||[]).find(s=>s.slug.toLowerCase()===String(raw).toLowerCase()||s.name===raw||String(s.id)===String(a.setId||""));return loaded?loaded.slug:raw;}
function artifactSetDisplayName(a){const raw=a.set||a.setKey||"";const loaded=(state.artifactSets||[]).find(s=>s.slug.toLowerCase()===String(a.setKey||"").toLowerCase()||s.name===raw||String(s.id)===String(a.setId||""));return loaded?.name||SET_NAMES[a.setKey]||raw;}
function parseSetBonusText(text){
 const t=String(text||"");const bonus={};
 const rules=[[/攻撃力\+([\d.]+)%/,"atk_"],[/HP(?:上限)?\+([\d.]+)%/,"hp_"],[/防御力\+([\d.]+)%/,"def_"],[/元素熟知\+([\d.]+)/,"eleMas"],[/元素チャージ効率\+([\d.]+)%/,"enerRech_"],[/会心率\+([\d.]+)%/,"critRate_"],[/会心ダメージ\+([\d.]+)%/,"critDMG_"],[/元素ダメージ\+([\d.]+)%/,"elemental_dmg_"],[/炎元素ダメージ\+([\d.]+)%/,"pyro_dmg_"],[/水元素ダメージ\+([\d.]+)%/,"hydro_dmg_"],[/雷元素ダメージ\+([\d.]+)%/,"electro_dmg_"],[/氷元素ダメージ\+([\d.]+)%/,"cryo_dmg_"],[/風元素ダメージ\+([\d.]+)%/,"anemo_dmg_"],[/岩元素ダメージ\+([\d.]+)%/,"geo_dmg_"],[/草元素ダメージ\+([\d.]+)%/,"dendro_dmg_"],[/物理ダメージ\+([\d.]+)%/,"physical_dmg_"],[/全元素ダメージ\+([\d.]+)%/,"elemental_dmg_"],[/通常攻撃と重撃ダメージ\+([\d.]+)%/,"normal_charged_dmg_"],[/通常攻撃ダメージ\+([\d.]+)%/,"normal_dmg_"],[/重撃ダメージ\+([\d.]+)%/,"charged_dmg_"],[/落下攻撃(?:の与える)?ダメージ\+([\d.]+)%/,"plunge_dmg_"],[/元素スキル(?:の)?ダメージ\+([\d.]+)%/,"skill_dmg_"],[/元素爆発(?:の)?ダメージ\+([\d.]+)%/,"burst_dmg_"],[/与える治療効果\+([\d.]+)%/,"heal_"],[/シールド強化\+([\d.]+)%/,"shield_"]];
 for(const [regex,key] of rules){const m=t.match(regex);if(m)bonus[key]=Number(m[1]);}
 return Object.keys(bonus).length?bonus:null;
}
function setBonusScore(counts,p){
 let score=0;
 for(const [key,count] of Object.entries(counts)){
  if(count<2)continue;
  let bonus=SET_2PC[key]||Object.entries(SET_2PC).find(([k])=>k.toLowerCase()===String(key).toLowerCase())?.[1];
  if(!bonus){const set=(state.artifactSets||[]).find(s=>s.slug.toLowerCase()===String(key).toLowerCase());bonus=parseSetBonusText(set?.effect2Pc);}
  if(!bonus)continue;
  for(const [stat,value] of Object.entries(bonus))score+=(Number(p.weights?.[stat])||0)*value;
 }
 return score;
}
function statScore(a,p){let score=0;for(const s of a.substats||[]){const k=statKey(s.key);score+=(Number(p.weights?.[k])||0)*numericStat(k,s.value);}const main=statKey(a.mainKey);const cap=MAIN_MAX[Number(a.rarity)]?.[main]||0;const maxLevel=Number(a.rarity)===5?20:Number(a.rarity)===4?16:Number(a.rarity)===3?12:Math.max(1,Number(a.rarity)*4);const levelRatio=Math.min(1,Math.max(0,Number(a.level)||0)/maxLevel);score+=(Number(p.weights?.[main])||0)*cap*(0.15+0.85*levelRatio);return score;}
function profileSelectOptions(){return state.profiles.map((p,i)=>'<option value="'+i+'">'+safe(p.name)+'</option>').join("")||'<option value="">プロファイルなし</option>';}
function render(){
 $("artifactCount").textContent=state.artifacts.length.toLocaleString("ja-JP");$("characterCount").textContent=state.profiles.length;$("storageState").textContent=(new Blob([JSON.stringify(state)]).size/1024).toFixed(1)+" KB";$("importStatus").textContent=state.artifacts.length+"件を端末内に保存中";
 const q=$("searchInput").value.toLowerCase(),slot=$("slotFilter").value,rarity=$("rarityFilter").value,lock=$("lockFilter").value;const selectedSet=$("artifactSetFilter").value;const previousSet=selectedSet;$("artifactSetFilter").innerHTML='<option value="">全セット</option>'+(state.artifactSets||[]).map(s=>'<option value="'+safe(s.slug)+'">'+safe(s.name)+'</option>').join("");if(previousSet&&[...(state.artifactSets||[])].some(s=>s.slug===previousSet))$("artifactSetFilter").value=previousSet;
 const rows=state.artifacts.filter(a=>(!q||(a.set+" "+a.setKey+" "+a.main+" "+(a.substats||[]).map(s=>statLabel(s.key)).join(" ")).toLowerCase().includes(q))&&(!slot||a.slot===slot)&&(!selectedSet||artifactSetSlug(a)===selectedSet)&&(!rarity||String(a.rarity)===rarity)&&(!lock||String(Boolean(a.lock))===lock));
 $("artifactRows").innerHTML=rows.map(a=>'<tr><td>'+safe(artifactSetDisplayName(a))+'</td><td>'+safe(SLOT_NAMES[a.slot]||a.slot)+'</td><td>'+safe(a.main||statLabel(a.mainKey))+'</td><td>'+safe((a.legacySubstatsText||"")+(a.substats||[]).map(s=>statLabel(s.key)+" "+formatStat(s.key,s.value)).join(" / "))+'</td><td>+'+safe(a.level)+'</td><td>★'+safe(a.rarity)+'</td><td>'+(a.lock?"🔒":"—")+'</td><td><button data-edit="'+safe(a.id)+'">編集</button> <button data-delete="'+safe(a.id)+'" class="danger">削除</button></td></tr>').join("")||'<tr><td colspan="8">該当する聖遺物はありません。</td></tr>';
 const setInfo=(state.artifactSets||[]).find(s=>s.slug===$("artifactSetFilter").value);$("artifactSetInfo").innerHTML=setInfo?'<b>'+safe(setInfo.name)+'</b><br>2セット：'+safe(setInfo.effect2Pc||"効果情報なし")+'<br>4セット：'+safe(setInfo.effect4Pc||"効果情報なし"):((state.artifactSets||[]).length?"セットを選ぶと効果を表示します。":"セット情報を読み込むと、ここに効果が表示されます。");
 const oldProfile=$("optimizerProfile").value;$("optimizerProfile").innerHTML=profileSelectOptions();if(oldProfile!==""&&state.profiles[Number(oldProfile)])$("optimizerProfile").value=oldProfile;else if(state.profiles.length)$("optimizerProfile").value="0";
 const selectedProfile=state.profiles[Number($("optimizerProfile").value)];const oldBuild=$("optimizerBuild").value;const profileBuilds=(state.recommendedBuilds||[]).filter(b=>selectedProfile?.characterSlug&&b.characterSlug===selectedProfile.characterSlug);$("optimizerBuild").innerHTML='<option value="">制限なし</option>'+profileBuilds.map(b=>'<option value="'+safe(b.buildSlug)+'">'+safe(b.buildSlug.replaceAll("-"," "))+'</option>').join("");if(profileBuilds.some(b=>b.buildSlug===oldBuild))$("optimizerBuild").value=oldBuild;
 $("profileList").innerHTML=state.profiles.map((p,i)=>'<article class="profile-card"><div><b>'+safe(p.name)+'</b><p class="muted">'+safe([p.element,p.weapon].filter(Boolean).join("・"))+'　重視: '+safe(Object.entries(p.weights||{}).filter(x=>x[1]>0).map(x=>statLabel(x[0])).join("・"))+'</p></div><div><button data-profile-edit="'+i+'">編集</button> <button class="danger" data-profile-delete="'+i+'">削除</button></div></article>').join("")||'<p class="muted">プロファイルはまだありません。</p>';
$("uidInput").value=state.uid||"";
 const oldWeapon=$("weaponCatalog").value;const weaponQuery=$("weaponSearch").value.trim().toLowerCase();const weaponMatches=(state.weapons||[]).filter(w=>!weaponQuery||(w.name+" "+w.weaponText+" "+w.effectName+" "+w.slug).toLowerCase().includes(weaponQuery));$("weaponCatalog").innerHTML='<option value="">武器を選択</option>'+weaponMatches.map(w=>'<option value="'+safe(w.slug)+'">'+safe(w.name)+'（★'+safe(w.rarity)+'・'+safe(w.weaponText)+'）</option>').join("");if(weaponMatches.some(w=>w.slug===oldWeapon))$("weaponCatalog").value=oldWeapon;updateWeaponInfo();$("weaponDbStatus").textContent=state.weapons?.length?state.weapons.length+"件を端末内に保存済み":"未読み込み";$("enkaLink").href=state.uid?"https://enka.network/api/uid/"+encodeURIComponent(state.uid)+"/":"#";$("enkaLink").classList.toggle("hidden",!state.uid);
 const selected=$("characterCatalog").value;const query=$("characterSearch").value.trim().toLowerCase();const filtered=(state.characters||[]).filter(c=>!query||(c.name+" "+c.title+" "+c.elementText+" "+c.weaponText+" "+c.slug).toLowerCase().includes(query));$("characterCatalog").innerHTML='<option value="">キャラクターを選択</option>'+filtered.map(c=>'<option value="'+safe(c.slug)+'">'+safe(c.name)+'（'+safe(c.elementText)+'・'+safe(c.weaponText)+'）</option>').join("");if(filtered.some(c=>c.slug===selected))$("characterCatalog").value=selected;updateCharacterInfo();renderRecommendedBuilds(selected);$("characterDbStatus").textContent=state.characters?.length?state.characters.length+"件を端末内に保存済み":"未読み込み";$("artifactSetDbStatus").textContent=state.artifactSets?.length?state.artifactSets.length+"セットを端末内に保存済み":"未読み込み";
}
function openEditor(a){
 editing=a?.id||null;const v=a?{...a,set:artifactSetDisplayName(a)}:{setKey:"",set:"",slot:"flower",mainKey:"hp",main:"HP",level:0,rarity:5,substats:[],lock:false};
 $("artifactEditor").classList.remove("hidden");
 $("artifactEditor").innerHTML='<h3>'+(a?"聖遺物を編集":"聖遺物を登録")+'</h3><div class="form-grid"><label>セット名<input id="eSet" list="artifactSetList" value="'+safe(v.set||v.setKey)+'"><datalist id="artifactSetList">'+(state.artifactSets||[]).map(s=>'<option value="'+safe(s.name)+'">').join("")+'</datalist></label><label>部位<select id="eSlot">'+SLOTS.map(s=>'<option value="'+s+'" '+(v.slot===s?"selected":"")+'>'+SLOT_NAMES[s]+'</option>').join("")+'</select></label><label>メインOP<select id="eMain">'+Object.entries(STAT_NAMES).map(([k,n])=>'<option value="'+k+'" '+(statKey(v.mainKey||v.main)===k?"selected":"")+'>'+n+'</option>').join("")+'</select></label><label>レアリティ<select id="eRarity">'+[5,4,3,2,1].map(n=>'<option '+(Number(v.rarity)===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label><label>強化値<input id="eLevel" type="number" min="0" max="20" step="1" value="'+safe(v.level)+'"></label><label class="check"><input id="eLock" type="checkbox" '+(v.lock?"checked":"")+'> ロック済み</label></div><h4>サブOP（最大4つ）</h4><div id="subEditors">'+[0,1,2,3].map(i=>{const s=v.substats?.[i]||{};return '<div class="sub-edit"><select class="sub-key"><option value="">未設定</option>'+Object.entries(STAT_NAMES).map(([k,n])=>'<option value="'+k+'" '+(statKey(s.key)===k?"selected":"")+'>'+n+'</option>').join("")+'</select><input class="sub-value" type="number" step="0.1" placeholder="数値" value="'+safe(s.value??"")+'"></div>';}).join("")+'</div><div class="actions"><button id="saveArtifact" class="primary">保存</button><button id="cancelArtifact">キャンセル</button></div>';
 $("saveArtifact").onclick=()=>{
  const set=$("eSet").value.trim();if(!set){alert("セット名を入力してください。");return;}
  const subs=[...document.querySelectorAll(".sub-edit")].map(x=>({key:x.querySelector(".sub-key").value,value:Number(x.querySelector(".sub-value").value)})).filter(x=>x.key&&Number.isFinite(x.value));
  const item={id:editing||"manual:"+Date.now()+":"+Math.random().toString(36).slice(2),setKey:set,set,slot:$("eSlot").value,mainKey:$("eMain").value,main:statLabel($("eMain").value),rarity:Number($("eRarity").value),level:Math.max(0,Math.min(20,Number($("eLevel").value)||0)),substats:subs,lock:$("eLock").checked};
  const ix=state.artifacts.findIndex(x=>x.id===editing);if(ix>=0)state.artifacts[ix]=item;else state.artifacts.push(item);
  $("artifactEditor").classList.add("hidden");save();
 };
 $("cancelArtifact").onclick=()=>$("artifactEditor").classList.add("hidden");
}
function editProfile(i){
 const p=i===null?{name:"",weights:{...DEFAULT_WEIGHTS}}:state.profiles[i];
 $("profileEditor").classList.remove("hidden");
 $("profileEditor").innerHTML='<h3>評価プロファイル設定</h3><label>キャラクター名<input id="pName" value="'+safe(p.name)+'" placeholder="例：胡桃"></label><p class="muted">各ステータスの重みを調整します。0は評価対象外。重みは相対値です。</p><div class="weight-grid">'+Object.entries(STAT_NAMES).map(([k,n])=>'<label>'+n+'<input type="number" step="0.05" min="0" max="10" data-weight="'+k+'" value="'+safe(p.weights?.[k]??0)+'"></label>').join("")+'</div><div class="actions"><button id="saveProfile" class="primary">保存</button><button id="cancelProfile">キャンセル</button></div>';
 $("saveProfile").onclick=()=>{const name=$("pName").value.trim();if(!name){alert("キャラクター名を入力してください。");return;}const weights={};document.querySelectorAll("[data-weight]").forEach(x=>weights[x.dataset.weight]=Math.max(0,Number(x.value)||0));const next={...p,name,weights};if(i===null)state.profiles.push(next);else state.profiles[i]=next;$("profileEditor").classList.add("hidden");save();};
 $("cancelProfile").onclick=()=>$("profileEditor").classList.add("hidden");
}

function updateCharacterInfo(){
 const c=(state.characters||[]).find(x=>x.slug===$("characterCatalog").value);
 $("characterInfo").innerHTML=c?'<b>'+safe(c.name)+'</b>　'+safe(c.title)+'<br>元素：'+safe(c.elementText)+' ／ 武器：'+safe(c.weaponText)+' ／ レアリティ：★'+safe(c.rarity)+'<br>所属：'+safe(c.region||"不明")+' ／ 突破ステータス：'+safe(c.substatText||"なし")+(c.talents?.length?'<details><summary>天賦・固有天賦の説明</summary>'+c.talents.map(t=>'<p><b>'+safe(t.name)+'</b><br>'+safe(t.description).replaceAll("\\n","<br>")+'</p>').join("")+'</details>':''):'キャラクターを選択すると基本情報を表示します。';
}
async function loadArtifactSetDatabase(){
 const btn=$("loadArtifactSets");btn.disabled=true;$("artifactSetDbStatus").textContent="セット一覧を取得中…";
 try{
  const index=await fetch("./data/artifact-sets-index.json").then(r=>{if(!r.ok)throw Error("セット索引を取得できません。");return r.json();});
  const slugs=index.slugs;if(!Array.isArray(slugs)||!slugs.length)throw Error("セット索引の形式が不正です。");
  const out=new Array(slugs.length);let cursor=0,done=0,failed=0;
  async function worker(){while(true){const i=cursor++;if(i>=slugs.length)return;const slug=slugs[i];try{const res=await fetch("https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/Japanese/artifacts/"+encodeURIComponent(slug)+".json");if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();out[i]={slug,id:d.id,name:d.name,effect2Pc:d.effect2Pc||"",effect4Pc:d.effect4Pc||"",rarityList:d.rarityList||[]};}catch(e){failed++;}done++;if(done%10===0||done===slugs.length)$("artifactSetDbStatus").textContent="読み込み中 "+done+"/"+slugs.length+"（失敗 "+failed+"）";}}
  await Promise.all(Array.from({length:8},()=>worker()));
  state.artifactSets=out.filter(Boolean);save();
  $("artifactSetDbStatus").textContent=state.artifactSets.length+"セットを読み込みました。失敗："+failed+"件。";
 }catch(e){$("artifactSetDbStatus").textContent="読み込み失敗："+e.message;}
 finally{btn.disabled=false;}
}
async function loadCharacterDatabase(){
 const btn=$("loadCharacters");btn.disabled=true;$("characterDbStatus").textContent="データ一覧を取得中…";
 try{
  const index=await fetch("./data/characters-index.json").then(r=>{if(!r.ok)throw Error("キャラクター索引を取得できません。");return r.json();});
  const slugs=index.slugs;if(!Array.isArray(slugs)||!slugs.length)throw Error("キャラクター索引の形式が不正です。");
  const out=new Array(slugs.length);let cursor=0,done=0,failed=0;
  async function worker(){while(true){const i=cursor++;if(i>=slugs.length)return;const slug=slugs[i];try{const [res,tres]=await Promise.all([fetch("https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/Japanese/characters/"+encodeURIComponent(slug)+".json"),fetch("https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/Japanese/talents/"+encodeURIComponent(slug)+".json")]);if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();let talents=[];if(tres.ok){try{const t=await tres.json();talents=["combat1","combat2","combat3","passive1","passive2","passive3"].filter(k=>t[k]?.name).map(k=>({type:k,name:t[k].name,description:t[k].description||""}));}catch(e){}}out[i]={slug,id:d.id,name:d.name,title:d.title||"",rarity:d.rarity,weaponType:d.weaponType,weaponText:d.weaponText||"",elementType:d.elementType,elementText:d.elementText||"",region:d.region||"",substatType:d.substatType||"",substatText:d.substatText||"",qualityType:d.qualityType||"",talents};}catch(e){failed++;}done++;if(done%10===0||done===slugs.length)$("characterDbStatus").textContent="読み込み中 "+done+"/"+slugs.length+"（失敗 "+failed+"）";}}
  await Promise.all(Array.from({length:8},()=>worker()));
  state.characters=out.filter(Boolean);save();
  $("characterDbStatus").textContent=state.characters.length+"件を読み込みました。失敗："+failed+"件。";
 }catch(e){$("characterDbStatus").textContent="読み込み失敗："+e.message;}
 finally{btn.disabled=false;}
}
const OCR_STATS=[
 {key:"hp_",label:"HP%",names:["HP上限","HP%"]},{key:"atk_",label:"攻撃力%",names:["攻撃力%"]},{key:"def_",label:"防御力%",names:["防御力%"]},
 {key:"critRate_",label:"会心率",names:["会心率"]},{key:"critDMG_",label:"会心ダメージ",names:["会心ダメージ"]},{key:"enerRech_",label:"元素チャージ効率",names:["元素チャージ効率"]},{key:"eleMas",label:"元素熟知",names:["元素熟知"]},
 {key:"physical_dmg_",label:"物理ダメージ",names:["物理ダメージ"]},{key:"pyro_dmg_",label:"炎元素ダメージ",names:["炎元素ダメージ"]},{key:"hydro_dmg_",label:"水元素ダメージ",names:["水元素ダメージ"]},{key:"electro_dmg_",label:"雷元素ダメージ",names:["雷元素ダメージ"]},{key:"cryo_dmg_",label:"氷元素ダメージ",names:["氷元素ダメージ"]},{key:"anemo_dmg_",label:"風元素ダメージ",names:["風元素ダメージ"]},{key:"geo_dmg_",label:"岩元素ダメージ",names:["岩元素ダメージ"]},{key:"dendro_dmg_",label:"草元素ダメージ",names:["草元素ダメージ"]},
 {key:"hp",label:"HP",names:["HP"]},{key:"atk",label:"攻撃力",names:["攻撃力"]},{key:"def",label:"防御力",names:["防御力"]}
];
async function runArtifactOCR(){
 const file=$("artifactImage").files?.[0];if(!file){$("ocrStatus").textContent="先に画像を選択してください。";return;}
 if(!window.Tesseract){$("ocrStatus").textContent="OCRエンジンを読み込めません。通信状態を確認してください。";return;}
 const btn=$("runArtifactOcr");btn.disabled=true;let worker=null;
 try{
  $("ocrStatus").textContent="OCRエンジンを準備中…";
  worker=await window.Tesseract.createWorker("jpn+eng",1,{workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js",langPath:"https://tessdata.projectnaptha.com/4.0.0",corePath:"https://cdn.jsdelivr.net/npm/tesseract.js-core@5",logger:m=>{if(m.status)$("ocrStatus").textContent=m.status+(m.progress!==undefined?" "+Math.round(m.progress*100)+"%":"");}});
  const result=await worker.recognize(file);$("ocrText").value=result.data.text||"";$("ocrStatus").textContent="読み取り完了。文字を確認し「下書き作成」を押してください。";
 }catch(e){$("ocrStatus").textContent="OCR失敗："+e.message;}
 finally{if(worker)try{await worker.terminate();}catch(e){}btn.disabled=false;}
}
function normalizedKey(v){return String(v||"").toLowerCase().replace(/[^a-z0-9]/g,"");}
function recommendationStatLabel(k){const map={"cr/cd":"会心率・会心ダメージ",em:"元素熟知","hp%":"HP%","atk%":"攻撃力%","def%":"防御力%",er:"元素チャージ効率","pyro-dmg":"炎元素ダメージ","hydro-dmg":"水元素ダメージ","electro-dmg":"雷元素ダメージ","cryo-dmg":"氷元素ダメージ","anemo-dmg":"風元素ダメージ","geo-dmg":"岩元素ダメージ","dendro-dmg":"草元素ダメージ","physical-dmg":"物理ダメージ"};return map[k]||k;}
function recommendationSetName(k){const n=normalizedKey(k);const loaded=(state.artifactSets||[]).find(s=>normalizedKey(s.slug)===n||normalizedKey(s.name)===n);if(loaded)return loaded.name;const known=Object.entries(SET_NAMES).find(([key,name])=>normalizedKey(key)===n||normalizedKey(name)===n);return known?known[1]:k;}
function renderRecommendedBuilds(slug){
 const host=$("recommendedBuilds");if(!host)return;
 const items=(state.recommendedBuilds||[]).filter(b=>b.characterSlug===slug);
 if(!slug||!items.length){host.innerHTML="";return;}
 host.innerHTML='<h3>コミュニティ推奨ビルド</h3>'+items.map(b=>{
  const mains=Object.entries(b.mainStats?.main_stats||{}).map(([slot,values])=>(SLOT_NAMES[slot]||slot)+"："+(values||[]).map(recommendationStatLabel).join(" / ")).join("　｜　");
  const priority=(b.substats?.substats_priority||[]).map(x=>typeof x==="string"?recommendationStatLabel(x):recommendationStatLabel(x.name)).join(" ＞ ");
  const sets=b.sets?.artifact_sets||[];
  const setText=sets.map(g=>(g.groups||[]).map(group=>(group.items||[]).map(it=>recommendationSetName(it.name)+" "+it.pieces+"セット").join(" ＋ ")).join(" ／ ")).join("　｜　");
  const conditional=(b.sets?.conditional||[]).map(g=>(g.groups||[]).map(group=>(group.items||[]).map(it=>recommendationSetName(it.name)+" "+it.pieces+"セット").join(" ＋ ")).join(" ／ ")).join("　｜　");
  const notes=(b.substats?.substats_priority||[]).filter(x=>typeof x==="object"&&x.note?.en).map(x=>x.note.en).join(" ");
  return '<article class="recommend-card"><b>'+safe(b.buildSlug.replaceAll("-"," "))+'</b><p><b>メインOP：</b>'+safe(mains||"記載なし")+'</p><p><b>サブOP優先度：</b>'+safe(priority||"記載なし")+'</p><p><b>聖遺物セット：</b>'+safe(setText||"記載なし")+'</p>'+(conditional?'<p><b>条件付き候補：</b>'+safe(conditional)+'</p>':"")+(notes?'<p class="muted">'+safe(notes)+'</p>':"")+'<button data-apply-build="'+safe(b.buildSlug)+'">この優先度を評価に適用</button><p class="muted">優先順位を仮の数値重みに変換します。適用後に調整してください。</p></article>';
 }).join("");
}
function applyRecommendedWeights(buildSlug){
 const c=(state.characters||[]).find(x=>x.slug===$("characterCatalog").value);
 const b=(state.recommendedBuilds||[]).find(x=>x.characterSlug===c?.slug&&x.buildSlug===buildSlug);
 if(!c||!b){alert("キャラクターまたは推奨ビルドが見つかりません。");return;}
 const priority=b.substats?.substats_priority||[];
 const map={"cr/cd":["critRate_","critDMG_"],em:["eleMas"],"hp%":["hp_"],"atk%":["atk_"],"def%":["def_"],er:["enerRech_"],atk:["atk"],hp:["hp"],def:["def"]};
 const weights={};Object.keys(STAT_NAMES).forEach(k=>weights[k]=0);
 let rank=0;
 for(const item of priority){const key=typeof item==="string"?item:item.name;const targets=map[key];if(!targets)continue;const weight=Math.max(0.25,1.2-rank*0.2);targets.forEach(k=>weights[k]=weight);rank++;}
 if(!rank){alert("この推奨データからサブOP優先度を数値化できませんでした。");return;}
 let i=state.profiles.findIndex(p=>p.characterSlug===c.slug||p.name===c.name);
 const next={name:c.name,characterSlug:c.slug,element:c.elementText,weapon:c.weaponText,weights};
 if(i<0){state.profiles.push(next);i=state.profiles.length-1;}else state.profiles[i]={...state.profiles[i],...next};
 save();editProfile(i);
}
async function loadRecommendedBuilds(){
 const c=(state.characters||[]).find(x=>x.slug===$("characterCatalog").value);if(!c){$("recommendedBuilds").textContent="先にキャラクターを選択してください。";return;}
 const btn=$("loadRecommendedBuilds");btn.disabled=true;$("recommendedBuilds").textContent="推奨ビルドを取得中…";
 try{
  const index=await fetch("./data/recommended-builds-index.json").then(r=>{if(!r.ok)throw Error("推奨ビルド索引を取得できません。");return r.json();});
  const builds=(index.builds||[]).filter(b=>normalizedKey(b.characterSlug)===normalizedKey(c.slug));
  if(!builds.length){$("recommendedBuilds").textContent="このキャラクターの推奨ビルドデータは見つかりませんでした。";return;}
  const cached=(state.recommendedBuilds||[]).filter(b=>b.characterSlug===c.slug);
  const missing=builds.filter(b=>!cached.some(x=>x.buildSlug===b.buildSlug));
  const loaded=await Promise.all(missing.map(async b=>{
   const base="https://raw.githubusercontent.com/Genshin-Impact-Helper-Team/genshin-builds/main/"+b.basePath+"/";
   try{const [sub,main,sets]=await Promise.all(["artifacts-substats.json","artifacts-mainstats.json","artifacts-sets.json"].map(file=>fetch(base+file).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();})));return{characterSlug:c.slug,buildSlug:b.buildSlug,substats:sub,mainStats:main,sets};}catch(e){return null;}
  }));
  state.recommendedBuilds=[...(state.recommendedBuilds||[]).filter(b=>b.characterSlug!==c.slug),...cached,...loaded.filter(Boolean)];
  save();renderRecommendedBuilds(c.slug);
  if(!loaded.some(Boolean)&&!cached.length)$("recommendedBuilds").textContent="推奨ビルドの取得に失敗しました。通信状態を確認してください。";
 }catch(e){$("recommendedBuilds").textContent="読み込み失敗："+e.message;}
 finally{btn.disabled=false;}
}
function updateWeaponInfo(){
 const w=(state.weapons||[]).find(x=>x.slug===$("weaponCatalog").value);
 const rank=Number($("weaponRefinement").value)||1;
 const passive=w?.refinements?.[rank-1]||w?.passive;
 $("weaponInfo").innerHTML=w?'<b>'+safe(w.name)+'</b>　★'+safe(w.rarity)+' ／ '+safe(w.weaponText)+'<br>レベル1基礎攻撃力：'+safe(w.baseAtkValue)+' ／ サブステータス：'+safe(w.mainStatText||"なし")+' '+safe(w.baseStatText||"")+'<br>精錬ランク'+rank+'効果：'+safe(passive||"効果データなし"):'武器を選択すると情報を表示します。';
}
async function loadWeaponDatabase(){
 const btn=$("loadWeapons");btn.disabled=true;$("weaponDbStatus").textContent="武器一覧を取得中…";
 try{
  const index=await fetch("./data/weapons-index.json").then(r=>{if(!r.ok)throw Error("武器索引を取得できません。");return r.json();});
  const slugs=index.slugs;if(!Array.isArray(slugs)||!slugs.length)throw Error("武器索引の形式が不正です。");
  const out=new Array(slugs.length);let cursor=0,done=0,failed=0;
  async function worker(){while(true){const i=cursor++;if(i>=slugs.length)return;const slug=slugs[i];try{const res=await fetch("https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/Japanese/weapons/"+encodeURIComponent(slug)+".json");if(!res.ok)throw Error("HTTP "+res.status);const d=await res.json();out[i]={slug,id:d.id,name:d.name,rarity:d.rarity,weaponType:d.weaponType,weaponText:d.weaponText||"",baseAtkValue:d.baseAtkValue,mainStatType:d.mainStatType||"",mainStatText:d.mainStatText||"",baseStatText:d.baseStatText||"",effectName:d.effectName||"",passive:d.r1?.description||"",refinements:[d.r1?.description,d.r2?.description,d.r3?.description,d.r4?.description,d.r5?.description]};}catch(e){failed++;}done++;if(done%20===0||done===slugs.length)$("weaponDbStatus").textContent="読み込み中 "+done+"/"+slugs.length+"（失敗 "+failed+"）";}}
  await Promise.all(Array.from({length:8},()=>worker()));
  state.weapons=out.filter(Boolean);save();
  $("weaponDbStatus").textContent=state.weapons.length+"件を読み込みました。失敗："+failed+"件。";
 }catch(e){$("weaponDbStatus").textContent="読み込み失敗："+e.message;}
 finally{btn.disabled=false;}
}
function parseArtifactOCR(){
 const text=$("ocrText").value||"";if(!text.trim()){alert("先に画像を読み取ってください。");return;}
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),found=[];
 for(const line of lines){for(const item of OCR_STATS){if(found.some(x=>x.key===item.key))continue;for(const name of item.names){const m=line.match(new RegExp(name+"\\s*[:：]?\\s*([+-]?\\d+(?:\\.\\d+)?)\\s*(?:%|％)?"));if(m){found.push({key:item.key,value:Number(m[1])});break;}}}}
 if(!found.length){alert("ステータスを読み取れませんでした。文字を修正するか手動登録してください。");return;}
 const set=(state.artifactSets||[]).find(s=>text.includes(s.name));
 const slot=Object.entries(SLOT_NAMES).find(([k,n])=>text.includes(n))?.[0]||"flower";
 const main=found[0],substats=found.slice(1,5);
 const levelMatch=text.match(/\+(\d{1,2})\b/);
 const rarityMatch=text.match(/(?:★\s*|☆\s*)([1-5])|([1-5])\s*★/);
 const rarity=Number(rarityMatch?.[1]||rarityMatch?.[2]||5);
 const name=set?.name||"セット名を選択してください";
 openEditor({id:null,setKey:set?.slug||name,set:name,slot,mainKey:main.key,main:statLabel(main.key),level:Math.min(20,Number(levelMatch?.[1]??20)),rarity,substats,lock:false});
 $("ocrStatus").textContent="下書きを作成しました。セット名・部位・メインOP・サブOPを確認して保存してください。";
}
function recommendedSetKeys(build){
 const allowed=new Set();const aliases={mh:["marechausseehunter"],"em-set":["wandererstroupe","gildeddreams","flowerofparadiselost"],"hp-set":["tenacityofthemillelith","vourukashasglow"],"atk-set":["gladiatorsfinale","shimenawasreminiscence","vermillionhereafter","echoesofanoffering","nighttimewhispersintheechoingwoods","fragmentofharmonicwhimsy","unfinishedreverie"],"er-set":["emblemofseveredfate","silkenmoonsserenade"],"physical-set":["bloodstainedchivalry","paleFlame"]};
 for(const entry of build?.sets?.artifact_sets||[])for(const group of entry.groups||[])for(const item of group.items||[]){const key=normalizedKey(item.name);if(aliases[key])aliases[key].forEach(x=>allowed.add(normalizedKey(x)));else allowed.add(key);}
 return allowed;
}
function recommendedMainStatKeys(build,slot){
 const values=build?.mainStats?.main_stats?.[slot];if(!Array.isArray(values)||!values.length)return null;
 const map={"hp%":["hp_"],"atk%":["atk_"],"def%":["def_"],em:["eleMas"],er:["enerRech_"],"cr/cd":["critRate_","critDMG_"],"pyro-dmg":["pyro_dmg_"],"hydro-dmg":["hydro_dmg_"],"electro-dmg":["electro_dmg_"],"cryo-dmg":["cryo_dmg_"],"anemo-dmg":["anemo_dmg_"],"geo-dmg":["geo_dmg_"],"dendro-dmg":["dendro_dmg_"],"physical-dmg":["physical_dmg_"],"healing-bonus":["heal_"],hp:["hp"],atk:["atk"],def:["def"]};
 const keys=new Set(values.flatMap(v=>map[v]||[]));return keys.size?keys:null;
}
function recommendedSetPatternsSatisfied(counts,build){
 const aliases={mh:["marechausseehunter"],"em-set":["wandererstroupe","gildeddreams","flowerofparadiselost"],"hp-set":["tenacityofthemillelith","vourukashasglow"],"atk-set":["gladiatorsfinale","shimenawasreminiscence","vermillionhereafter","echoesofanoffering","nighttimewhispersintheechoingwoods","fragmentofharmonicwhimsy","unfinishedreverie"],"er-set":["emblemofseveredfate","silkenmoonsserenade"],"physical-set":["bloodstainedchivalry","paleFlame"]};
 const hasPieces=(name,pieces)=>{const n=normalizedKey(name);const keys=aliases[n]||[n];return keys.some(k=>Object.entries(counts).some(([set,count])=>normalizedKey(set)===normalizedKey(k)&&count>=Number(pieces||2)));};
 const patterns=build?.sets?.artifact_sets||[];if(!patterns.length)return true;
 return patterns.some(pattern=>(pattern.groups||[]).every(group=>{
  const items=group.items||[];if(!items.length)return true;
  if(group.choose){const needed=Math.min(2,items.length);return items.filter(item=>hasPieces(item.name,item.pieces)).length>=needed;}
  return items.every(item=>hasPieces(item.name,item.pieces));
 }));
}
function optimize(){
 const ix=Number($("optimizerProfile").value),p=state.profiles[ix];if(!p){$("optimizerStatus").textContent="先にキャラ設定を作成してください。";return;}
 const limit=Number($("candidateLimit").value)||12;
 const buildSlug=$("optimizerBuild").value;const recommended=(state.recommendedBuilds||[]).find(b=>b.characterSlug===p.characterSlug&&b.buildSlug===buildSlug);const allowedSets=buildSlug&&recommended?recommendedSetKeys(recommended):new Set();
 const bySlot=SLOTS.map(slot=>{
  const allowedMain=recommended?recommendedMainStatKeys(recommended,slot):null;
  const candidates=state.artifacts.filter(a=>a.slot===slot&&(!allowedMain||allowedMain.has(statKey(a.mainKey||a.main)))).map(a=>({...a,_score:statScore(a,p)})).sort((a,b)=>b._score-a._score);
  if(!allowedSets.size)return candidates.slice(0,limit);
  const matching=candidates.filter(a=>allowedSets.has(normalizedKey(artifactSetKey(a)))).slice(0,Math.max(1,limit-1));
  const other=candidates.find(a=>!allowedSets.has(normalizedKey(artifactSetKey(a))));
  return [...matching,...(other?[other]:[])].sort((a,b)=>b._score-a._score).slice(0,limit);
 });
 if(bySlot.some(a=>!a.length)){$("optimizerStatus").textContent=(buildSlug?"推奨ビルドのセット条件を満たす聖遺物が不足しています。":"5部位すべてに聖遺物が必要です。")+"足りない部位: "+SLOTS.filter((s,i)=>!bySlot[i].length).map(s=>SLOT_NAMES[s]).join("、");$("optimizerResults").innerHTML="";return;}
 const results=[],picked=[],setCounts=new Map();let visited=0;
 function walk(depth,score){
  if(depth===5){
   visited++;
   const counts=Object.fromEntries(setCounts);
   if(recommended&&!recommendedSetPatternsSatisfied(counts,recommended))return;
   const total=score+setBonusScore(counts,p);
   if(results.length<30||total>results[results.length-1].score){
    const result={score:total,items:[...picked],sets:counts};
    if(results.length<30)results.push(result);else results[29]=result;
    results.sort((a,b)=>b.score-a.score);
   }
   return;
  }
  for(const a of bySlot[depth]){
   picked.push(a);
   const key=artifactSetKey(a);
   setCounts.set(key,(setCounts.get(key)||0)+1);
   walk(depth+1,score+a._score);
   const next=setCounts.get(key)-1;if(next===0)setCounts.delete(key);else setCounts.set(key,next);
   picked.pop();
  }
 }
 const started=performance.now();walk(0,0);const elapsed=((performance.now()-started)/1000).toFixed(2);
 $("optimizerStatus").textContent=results.length?("探索完了："+visited.toLocaleString()+"通りを評価（各部位上位"+limit+"件・"+elapsed+"秒）。"+(buildSlug?"推奨ビルド "+buildSlug+" のメインOP・セット候補・必要個数を適用。":"")+"対応する2セット効果を含みます。4セット固有効果・キャラ固有効果は未対応です。"):"重複しない5部位の組み合わせがありません。";
 $("optimizerResults").innerHTML=results.map((r,i)=>'<article class="result-card"><div class="result-top"><b>#'+(i+1)+'　'+safe(p.name)+'</b><strong>'+r.score.toFixed(2)+' pt</strong></div><div class="result-pieces">'+r.items.map(a=>'<div><b>'+SLOT_NAMES[a.slot]+'</b><span>'+safe(a.set)+'</span><small>'+safe(a.main)+' · +'+a.level+'</small></div>').join("")+'</div><p class="muted">メインOP・サブOP・対応2セット効果の重み付け評価。4セット固有効果や実ダメージ順位は保証しません。</p></article>').join("");
}

const DAMAGE_FIELDS=["dAtk","dMultiplier","dFlat","dBonus","dElementalMastery","dReactionBonus","dCritRate","dCritDmg","dCharLevel","dEnemyLevel","dRes","dDefShred","dDefIgnore","dReaction"];
const DAMAGE_DEFAULTS={dAtk:2000,dMultiplier:200,dFlat:0,dBonus:46.6,dElementalMastery:0,dReactionBonus:0,dCritRate:70,dCritDmg:140,dCharLevel:90,dEnemyLevel:90,dRes:10,dDefShred:0,dDefIgnore:0,dReaction:1};
function calculateDamage(){
 const v={};for(const id of DAMAGE_FIELDS){const el=$(id);v[id]=Number(el.value);if(!Number.isFinite(v[id]))v[id]=DAMAGE_DEFAULTS[id];}
 const atk=Math.max(0,v.dAtk),mult=Math.max(0,v.dMultiplier)/100,flat=Math.max(0,v.dFlat);
 const cr=Math.min(1,Math.max(0,v.dCritRate/100)),cd=Math.max(0,v.dCritDmg/100);
 const charLv=Math.min(100,Math.max(1,v.dCharLevel)),enemyLv=Math.min(200,Math.max(1,v.dEnemyLevel));
 const shred=Math.min(1,Math.max(0,v.dDefShred/100)),ignore=Math.min(1,Math.max(0,v.dDefIgnore/100));
 const res=v.dRes/100;
 const defense=(charLv+100)/((charLv+100)+(enemyLv+100)*(1-shred)*(1-ignore));
 const resistance=res<0?1-res/2:res<0.75?1-res:1/(4*res+1);
 const reactionBase=Math.max(0,v.dReaction);const em=Math.max(0,v.dElementalMastery);const reaction=reactionBase>1?reactionBase*(1+(2.78*em/(em+1400))+Math.max(0,v.dReactionBonus)/100):1;
 const before=(atk*mult+flat)*(1+v.dBonus/100)*reaction;
 const normal=before*defense*resistance;
 const crit=normal*(1+cd),average=normal*(1+cr*cd);
 $("damageResults").innerHTML='<div class="damage-summary"><div><span>非会心ダメージ</span><strong>'+Math.round(normal).toLocaleString("ja-JP")+'</strong></div><div><span>会心ダメージ</span><strong>'+Math.round(crit).toLocaleString("ja-JP")+'</strong></div><div><span>期待値（平均）</span><strong>'+Math.round(average).toLocaleString("ja-JP")+'</strong></div></div><p class="muted">防御補正 '+(defense*100).toFixed(2)+'% ／ 耐性補正 '+(resistance*100).toFixed(2)+'% ／ 反応倍率 ×'+reaction.toFixed(2)+'（基礎×'+reactionBase.toFixed(2)+'・元素熟知 '+em.toFixed(0)+'）</p><p class="muted">会心率は'+(cr*100).toFixed(1)+'%として期待値に反映。会心率100%を超える分は切り捨てています。</p>';
 state.calculator=v;save();
}
function restoreDamage(){
 const v={...DAMAGE_DEFAULTS,...(state.calculator||{})};
 for(const id of DAMAGE_FIELDS)if($(id))$(id).value=v[id];
}

$("loadWeapons").onclick=loadWeaponDatabase;$("loadRecommendedBuilds").onclick=loadRecommendedBuilds;$("weaponSearch").addEventListener("input",render);$("weaponCatalog").addEventListener("change",updateWeaponInfo);$("weaponRefinement").addEventListener("change",updateWeaponInfo);$("runArtifactOcr").onclick=runArtifactOCR;$("parseArtifactOcr").onclick=parseArtifactOCR;$("artifactImage").addEventListener("change",()=>{$("ocrStatus").textContent=$("artifactImage").files?.[0]?.name||"画像未選択";});$("loadCharacters").onclick=loadCharacterDatabase;$("loadArtifactSets").onclick=loadArtifactSetDatabase;$("characterSearch").addEventListener("input",render);$("characterCatalog").addEventListener("change",updateCharacterInfo);$("addCharacterProfile").onclick=()=>{const c=(state.characters||[]).find(x=>x.slug===$("characterCatalog").value);if(!c){alert("キャラクターを選択してください。");return;}let i=state.profiles.findIndex(p=>p.name===c.name);if(i<0){state.profiles.push({name:c.name,weights:{...DEFAULT_WEIGHTS},characterSlug:c.slug,element:c.elementText,weapon:c.weaponText});i=state.profiles.length-1;save();}editProfile(i);};
$("calculateDamage").onclick=calculateDamage;$("resetDamage").onclick=()=>{state.calculator={...DAMAGE_DEFAULTS};restoreDamage();$("damageResults").innerHTML="<p class=muted>初期値に戻しました。計算を実行してください。</p>";save();};restoreDamage();
$("importGood").onclick=()=>$("goodFile").click();$("goodFile").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const parsed=normalizeGood(JSON.parse(await f.text()));if(!parsed.items.length)throw Error("聖遺物が0件です。");const map=new Map(state.artifacts.map(a=>[a.id,a]));parsed.items.forEach(a=>map.set(a.id,a));state.artifacts=[...map.values()];if(parsed.source==="本アプリのバックアップ"){state.profiles=parsed.profiles;state.uid=parsed.backup.uid;state.calculator=parsed.backup.calculator;state.characters=parsed.backup.characters;state.artifactSets=parsed.backup.artifactSets;state.weapons=parsed.backup.weapons;state.recommendedBuilds=parsed.backup.recommendedBuilds;}save();alert(parsed.items.length+"件を読み込みました（"+parsed.source+"）。");}catch(err){alert("読み込みエラー：\n"+err.message);}e.target.value="";};
function exportBackup(){const blob=new Blob([JSON.stringify({format:"GAM_LOCAL_EXPORT_V2",...state},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="genshin-artifact-master-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("exportData").onclick=exportBackup;$("importBackup").onclick=()=>$("goodFile").click();$("addArtifact").onclick=()=>openEditor(null);$("newProfile").onclick=()=>editProfile(null);$("runOptimizer").onclick=optimize;$("optimizerProfile").addEventListener("change",render);
$("saveUid").onclick=()=>{const uid=$("uidInput").value.trim();if(uid&&!/^\d{9,10}$/.test(uid)){alert("UIDは9〜10桁の数字で入力してください。");return;}state.uid=uid;save();$("uidStatus").textContent=uid?"UIDを端末内に保存しました。":"UIDを削除しました。";};
$("resetData").onclick=()=>{if(confirm("聖遺物・プロファイル・UIDをすべて削除します。この操作は元に戻せません。")){state=fresh();restoreDamage();save();$("damageResults").innerHTML="<p class=muted>数値を入力して計算してください。</p>";$("optimizerResults").innerHTML="";$("uidStatus").textContent="全データを削除しました。";}};
$("clearFilters").onclick=()=>{$("searchInput").value="";$("artifactSetFilter").value="";$("slotFilter").value="";$("rarityFilter").value="";$("lockFilter").value="";render();};
["searchInput","artifactSetFilter","slotFilter","rarityFilter","lockFilter"].forEach(id=>$(id).addEventListener("input",render));
document.addEventListener("click",e=>{
 const ed=e.target.closest("[data-edit]");if(ed){const a=state.artifacts.find(x=>x.id===ed.dataset.edit);if(a)openEditor(a);}
 const del=e.target.closest("[data-delete]");if(del&&confirm("この聖遺物を削除しますか？")){state.artifacts=state.artifacts.filter(x=>x.id!==del.dataset.delete);save();}
 const pe=e.target.closest("[data-profile-edit]");if(pe)editProfile(Number(pe.dataset.profileEdit));
 const pd=e.target.closest("[data-profile-delete]");if(pd&&confirm("このプロファイルを削除しますか？")){state.profiles.splice(Number(pd.dataset.profileDelete),1);save();}
 const ab=e.target.closest("[data-apply-build]");if(ab)applyRecommendedWeights(ab.dataset.applyBuild);
});
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===t));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("hidden",x.id!=="view-"+t.dataset.view));});
render();