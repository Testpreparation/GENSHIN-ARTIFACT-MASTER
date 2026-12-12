import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync("index.html", "utf8");
const app = readFileSync("src/app.js", "utf8");
const requiredFiles = [
  "data/characters-index.json",
  "data/artifact-sets-index.json",
  "data/weapons-index.json",
  "data/recommended-builds-index.json",
];
new vm.Script(app);
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const refs = [...app.matchAll(/\$\("([^"]+)"\)/g)].map(m => m[1]);
const dynamicIds = new Set(["saveArtifact","eSet","eSlot","eMain","eRarity","eLevel","eLock","cancelArtifact","saveProfile","pName","cancelProfile"]);
const missing = [...new Set(refs.filter(id => !ids.has(id) && !dynamicIds.has(id)))];
assert.deepEqual(missing, [], "app.js references missing HTML IDs");

for (const file of requiredFiles) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  assert.ok((data.slugs?.length || data.builds?.length) > 0, file + " index must not be empty");
}

function makeContext(saved = {}) {
  const elements = new Map();
  const makeElement = id => ({
    id, value: "", textContent: "", innerHTML: "", dataset: {}, disabled: false,
    classList: { add(){}, remove(){}, toggle(){} },
    addEventListener(){}, click(){}, onclick: null,
  });
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement(id));
      return elements.get(id);
    },
    querySelectorAll(){ return []; },
    addEventListener(){},
    createElement(){ return makeElement("created"); },
  };
  const store = {
    value: JSON.stringify(saved),
    getItem(){ return this.value; },
    setItem(_key, value){ this.value = value; },
  };
  const context = vm.createContext({
    document, localStorage: store, Blob,
    alert(){}, confirm(){ return true; },
    URL: { createObjectURL(){ return "blob:test"; }, revokeObjectURL(){} },
    performance: { now(){ return 1; } },
    fetch: async () => ({ ok: false, status: 404, json: async () => ({}) }),
  });
  vm.runInContext(app, context);
  return { context, elements, store, document };
}

const catalogState = {
  artifacts: [], profiles: [], uid: "123456789", calculator: { dAtk: 1500 },
  characters: [], artifactSets: [{ slug: "emblemofseveredfate", id: 15020, name: "絶縁の旗印" }],
  weapons: [{ slug: "mistsplitter", name: "霧切の廻光", rarity: 5, weaponText: "片手剣", baseAtkValue: 47.5, mainStatText: "会心ダメージ", baseStatText: "9.6%", refinements: ["R1","R2","R3","R4","R5"] }],
  recommendedBuilds: [{ characterSlug: "hutao", buildSlug: "dps" }],
};
const { context, elements, document } = makeContext(catalogState);

const good = context.normalizeGood({
  format: "GOOD", version: 3,
  artifacts: [{
    setKey: "EmblemOfSeveredFate", slotKey: "EQUIP_BRACER", rarity: 5, level: 20,
    mainStatKey: "hp", substats: [{ key: "critRate_", value: 3.1 }],
  }],
});
assert.equal(good.items.length, 1);
assert.equal(good.items[0].slot, "flower");
assert.equal(good.items[0].substats[0].value, 3.1);

const enka = context.normalizeGood({
  avatarInfoList: [{
    avatarId: 10000021,
    equipList: [{
      itemId: 99, reliquary: { level: 21 },
      flat: {
        icon: "UI_RelicIcon_15020_1", equipType: "EQUIP_BRACER", rankLevel: 5,
        reliquaryMainstat: { mainPropId: "FIGHT_PROP_HP", propValue: 4780 },
        reliquarySubstats: [{ appendPropID: "FIGHT_PROP_CRITICAL", propValue: 3.9 }],
        setNameTextHashMap: {},
      },
    }],
  }],
});
assert.equal(enka.items[0].set, "絶縁の旗印");
assert.equal(enka.items[0].substats[0].value, 3.9);

const backup = context.normalizeGood({
  format: "GAM_LOCAL_EXPORT_V2", artifacts: [], profiles: [], uid: "123456789",
  calculator: { dAtk: 1500 }, characters: [{ slug: "amber" }],
  artifactSets: [{ slug: "emblemofseveredfate" }], weapons: [{ slug: "mistsplitter" }],
  recommendedBuilds: [{ buildSlug: "dps" }],
});
assert.equal(backup.backup.uid, "123456789");
assert.equal(backup.backup.weapons.length, 1);
assert.equal(backup.backup.recommendedBuilds.length, 1);

elements.get("weaponCatalog").value = "mistsplitter";
elements.get("weaponRefinement").value = "5";
context.updateWeaponInfo();
assert.ok(elements.get("weaponInfo").innerHTML.includes("R5"));

const weightTest = makeContext({
  artifacts: [], profiles: [],
  characters: [{ slug: "hutao", name: "胡桃", elementText: "炎", weaponText: "長柄武器" }],
  recommendedBuilds: [{ characterSlug: "hutao", buildSlug: "dps", substats: { substats_priority: ["cr/cd", { name: "em" }, "hp%", "atk%"] } }],
});
weightTest.document.getElementById("characterCatalog").value = "hutao";
weightTest.context.applyRecommendedWeights("dps");
const generatedProfile = JSON.parse(weightTest.store.value).profiles[0];
assert.equal(generatedProfile.weights.critRate_, 1.2);
assert.equal(generatedProfile.weights.eleMas, 1.0);

const dynamicSetTest = makeContext({ artifacts: [], profiles: [], artifactSets: [{ slug: "newset", id: 1, name: "新セット", effect2Pc: "元素チャージ効率+20%" }] });
assert.equal(dynamicSetTest.context.setBonusScore({ newset: 2 }, { weights: { enerRech_: 0.5 } }), 10);
const parseBonus = context.parseSetBonusText("元素チャージ効率+20%");
assert.equal(parseBonus.enerRech_, 20);

document.getElementById("ocrText").value = "絶縁の旗印\n生の花\nHP 4780\n会心率 3.9%\n会心ダメージ 7.8%\n攻撃力 5.3%\n元素チャージ効率 5.2%\n+20";
context.parseArtifactOCR();
assert.ok(elements.get("artifactEditor").innerHTML.includes("絶縁の旗印"));

elements.get("dAtk").value = "2000";
elements.get("dMultiplier").value = "200";
elements.get("dBonus").value = "46.6";
elements.get("dCritRate").value = "70";
elements.get("dCritDmg").value = "140";
elements.get("dCharLevel").value = "90";
elements.get("dEnemyLevel").value = "90";
elements.get("dRes").value = "10";
elements.get("dReaction").value = "1";
context.calculateDamage();
assert.ok(elements.get("damageResults").innerHTML.includes("期待値"));

const optimizerFixture = {
  artifacts: ["flower","plume","sands","goblet","circlet"].flatMap((slot, i) => [
    ...(i < 4 ? [{ id: "e"+i, setKey: "EmblemOfSeveredFate", set: "絶縁", slot, mainKey: "hp", rarity: 5, level: 20, substats: [{ key: "critRate_", value: 5 }] }] : []),
    { id: "o"+i, setKey: "GladiatorsFinale", set: "剣闘士", slot, mainKey: "hp", rarity: 5, level: 20, substats: [{ key: "critRate_", value: 4 }] },
  ]),
  profiles: [{ name: "胡桃", characterSlug: "hutao", weights: { critRate_: 1 } }],
  recommendedBuilds: [{
    characterSlug: "hutao", buildSlug: "dps",
    sets: { artifact_sets: [{ groups: [{ items: [{ name: "emblem-of-severed-fate", pieces: 4 }] }] }] },
  }],
};
const opt = makeContext(optimizerFixture);
opt.elements.get("optimizerBuild").value = "dps";
opt.context.optimize();
assert.ok(opt.elements.get("optimizerStatus").textContent.includes("探索完了"));
assert.ok(opt.elements.get("optimizerStatus").textContent.includes("必要個数"));

console.log("PASS: syntax, HTML IDs, data indexes, GOOD/Enka/backup parsing, OCR draft, damage formula, weapon refinement, recommended weights and set-constrained optimizer.");
