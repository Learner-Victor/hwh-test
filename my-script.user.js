// ==UserScript==
// @name         HeroWars Brawl CombatTraining Helper
// @name:zh-CN   HeroWars 乱斗作战训练助手
// @namespace    brawl.training.tools
// @version      1.0.5
// @description  Adds MAX Combat Training (auto-filling heroes/titans, main pet, patron pets, war flag/patterns, and totem fusion skills) to Brawls & Epic Brawls in Hero Wars.
// @description:en  Adds MAX Combat Training (auto-filling heroes/titans, main pet, patron pets, war flag/patterns, and totem fusion skills) to Brawls & Epic Brawls in Hero Wars.
// @description:zh-CN  为 Hero Wars 的「乱斗 / 史诗乱斗」添加一键 MAX 作战训练，自动填充敌方英雄/泰坦、主宠物、庇护宠物、战旗/花纹与泰坦图腾融合技能。
// @author       brawl-helper
// @match        https://www.hero-wars.com/*
// @match        https://apps-1701433570146040.apps.fbsbx.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const VERSION = '1.0.5';
  const HOST_ID = 'hw-brawl-training-host';
  const UI_STORAGE_KEY = 'hw.brawl.training.ui.v1';
  const SAVED_ATTACK_STORAGE_KEY = 'hw.brawl.training.savedAttack.v1';
  const POLL_MS = 650;
  const WAIT_STEP_MS = 80;
  const WAIT_TIMEOUT_MS = 6000;

  const CLASS = Object.freeze({
    popupManager: 'game.mediator.gui.popup.GamePopupManager',
    listCollection: 'feathers.data.ListCollection',
    intMap: 'haxe.ds.IntMap',
    booleanPropertyWriteable: 'engine.core.utils.property.BooleanPropertyWriteable',
    objectPropertyWriteable: 'engine.core.utils.property.ObjectPropertyWriteable',
    mechanicDescription: 'game.data.storage.mechanic.MechanicDescription',
    player: 'game.model.user.Player',
    gameModel: 'game.model.GameModel',
    dataStorage: 'game.data.storage.DataStorage',
    heroDescriptionStorage: 'game.data.storage.hero.HeroDescriptionStorage',
    heroDescription: 'game.data.storage.hero.HeroDescription',
    titanDescription: 'game.data.storage.titan.TitanDescription',
    petDescription: 'game.data.storage.pet.PetDescription',
    bannerDescriptionStorage: 'game.data.storage.banner.BannerDescriptionStorage',
    bannerDescription: 'game.data.storage.banner.BannerDescription',
    inventoryItemType: 'game.data.storage._enum.lib.InventoryItemType',
    bannerStoneStorage: 'game.data.storage.resource.BannerStoneDescriptionStorage',
    bannerStoneDescription: 'game.data.storage.resource.BannerStoneDescription',
    playerBannerEntry: 'game.model.user.banner.PlayerBannerEntry',
    playerBannerVO: 'game.mediator.gui.popup.banner.PlayerBannerEntryValueObject',
    battleTeam: 'game.data.storage.battle.BattleTeam',
    unitEntryVO: 'game.mediator.gui.popup.hero.UnitEntryValueObject',
    petEntryVO: 'game.mediator.gui.popup.pet.PetEntryValueObject',
    playerTitanData: 'game.model.user.hero.PlayerTitanData',
    playerTitanSpiritArtifact: 'game.model.user.hero.PlayerTitanSpiritArtifact',
    playerTitanSpiritSkill: 'game.model.user.hero.PlayerTitanSpiritSkill',
    titanArtifactDescription: 'game.data.storage.artifact.TitanArtifactDescription',
    spiritVO: 'game.mediator.gui.popup.team.SpiritValueObject',
    teamGatherHeroVO: 'game.mediator.gui.popup.team.TeamGatherPopupHeroValueObject',
    teamGatherBannerVO: 'game.mediator.gui.popup.team.TeamGatherPopupBannerValueObject',
    multiTeamGatherHeroVO: 'game.mediator.gui.popup.team.MultiTeamGatherPopupHeroValueObject',
    multiTeamGatherBannerVO: 'game.mediator.gui.popup.team.MultiTeamGatherPopupBannerValueObject',
    teamGatherMediator: 'game.mediator.gui.popup.team.TeamGatherPopupMediator',
    demoTotemSkillVO: 'game.view.popup.demoBattle.teamGather.TeamGatherTotemSkillVO',
    demoPopup: 'game.view.popup.demoBattle.DemoBattleCreatePopup',
    demoMediator: 'game.view.popup.demoBattle.DemoBattleCreatePopupMediator',
    demoPresets: 'game.view.popup.demoBattle.DemoBattlePresets',
    demoDefenseGatherPopup: 'game.view.popup.demoBattle.teamGather.DemoBattleDefenseTeamGatherPopup',
    demoDefenseGatherMediator: 'game.view.popup.demoBattle.teamGather.DemoBattleDefenseTeamGatherPopupMediator',
    demoAttackGatherPopup: 'game.view.popup.demoBattle.teamGather.DemoBattleAttackTeamGatherPopup',
    demoAttackGatherMediator: 'game.view.popup.demoBattle.teamGather.DemoBattleAttackTeamGatherPopupMediator',
    commandDemoBattleStart: 'game.command.rpc.demoBattle.CommandDemoBattleStart',
    battlePreloaderPopup: 'game.view.popup.battle.BattlePreloaderPopup',
    battleViewScreen: 'game.mediator.gui.popup.battle.BattleViewScreen',

    // Epic Brawl
    epicBrawlPopup: 'game.mechanics.epic_brawl.popup.EpicBrawlPopup',
    epicBrawlMediator: 'game.mechanics.epic_brawl.mediator.EpicBrawlPopupMediator',
    epicBrawlEnemyBlock: 'game.mechanics.epic_brawl.popup.EpicBrawlEnemyBlockClip',
    epicBrawlAttackGatherPopup: 'game.mechanics.epic_brawl.popup.teamGather.EpicBrawlAttackTeamGatherPopup',
    epicBrawlAttackGatherMediator: 'game.mechanics.epic_brawl.mediator.EpicBrawlAttackTeamGatherPopupMediator',
    playerEpicBrawlEnemy: 'game.model.user.epicbrawl.PlayerEpicBrawlEnemy',

    // Normal Brawl
    brawlPopup: 'game.mechanics.brawl.popup.BrawlPopup',
    brawlMediator: 'game.mechanics.brawl.mediator.BrawlPopupMediator',
    brawlAttackGatherPopup: 'game.mechanics.brawl.popup.BrawlAttackTeamGatherPopup',
    brawlAttackGatherMediator: 'game.mechanics.brawl.mediator.BrawlAttackTeamGatherPopupMediator',
    playerBrawlEnemy: 'game.model.user.brawl.PlayerBrawlEnemy',
  });

  const classCache = new Map();
  const mechanicCache = new Map();
  const resolverCache = new WeakMap();
  let popupManagerCache = null;
  let popupManagerCacheAt = 0;
  let absolutePatternCache = null;
  let unitDescStorageCache = null;
  let unitDescLookupMethodCache = null;
  let bannerDescStorageCache = null;
  let titanSpiritSkillRolesCache = null;

  function fail(code, detail = '') {
    const err = new Error(detail ? `${code}: ${detail}` : code);
    err.code = code;
    err.detail = detail;
    throw err;
  }

  function log(...args) {
    console.log('[HW-BrawlTraining]', ...args);
  }

  function warn(...args) {
    console.warn('[HW-BrawlTraining]', ...args);
  }

  function sleep(ms) {
    return new Promise(resolve => window.setTimeout(resolve, ms));
  }

  async function waitFor(predicate, { timeout = WAIT_TIMEOUT_MS, step = WAIT_STEP_MS, code = 'WAIT_TIMEOUT' } = {}) {
    const deadline = Date.now() + timeout;
    while (true) {
      const value = predicate();
      if (value) return value;
      if (Date.now() >= deadline) fail(code);
      await sleep(step);
    }
  }

  function uniqueRefs(values) {
    return [...new Set((values ?? []).filter(Boolean))];
  }

  function className(value) {
    return value?.__class__?.j ?? null;
  }

  function directValuesByClass(obj, fullName) {
    try {
      return uniqueRefs(Object.values(obj ?? {}).filter(value => className(value) === fullName));
    } catch {
      return [];
    }
  }

  function getHaxeRoot() {
    const root = window.$haxe;
    if (!root || typeof root !== 'object') fail('HAXE_NOT_READY');
    return root;
  }

  function findClass(fullName, { optional = false } = {}) {
    if (classCache.has(fullName)) return classCache.get(fullName);
    const matches = Object.values(getHaxeRoot()).filter(
      value => typeof value === 'function' && value.j === fullName
    );
    if (matches.length === 1) {
      classCache.set(fullName, matches[0]);
      return matches[0];
    }
    if (optional && matches.length === 0) return null;
    if (matches.length === 0) fail('CLASS_NOT_FOUND', fullName);
    fail('CLASS_AMBIGUOUS', `${fullName} (${matches.length})`);
  }

  function findSemanticKey(properties, semanticName) {
    if (!properties) return null;
    for (const key in properties) {
      if (properties[key] === semanticName) return key;
    }
    return null;
  }

  function findGetter(ClassObject, semanticName, { isStatic = false, optional = false } = {}) {
    const properties = isStatic
      ? ClassObject?.__properties__
      : ClassObject?.prototype?.__properties__;
    const key = findSemanticKey(properties, semanticName);
    if (key) return key;
    if (optional) return null;
    fail('GETTER_NOT_FOUND', `${ClassObject?.j ?? '(unknown)'} -> ${semanticName}`);
  }

  function findSetter(ClassObject, semanticName, { isStatic = false, optional = false } = {}) {
    return findGetter(ClassObject, semanticName, { isStatic, optional });
  }

  function callSemantic(obj, semanticName, { optional = false } = {}) {
    if (!obj?.__class__) {
      if (optional) return undefined;
      fail('OBJECT_CLASS_MISSING', semanticName);
    }
    const method = findGetter(obj.__class__, semanticName, { optional });
    if (!method) return undefined;
    if (typeof obj[method] !== 'function') {
      if (optional) return undefined;
      fail('SEMANTIC_METHOD_MISSING', `${obj.__class__.j} -> ${semanticName}`);
    }
    return obj[method]();
  }

  function setSemantic(obj, semanticName, value) {
    if (!obj?.__class__) fail('OBJECT_CLASS_MISSING', semanticName);
    const method = findSetter(obj.__class__, semanticName);
    if (typeof obj[method] !== 'function') fail('SEMANTIC_METHOD_MISSING', semanticName);
    return obj[method](value);
  }

  function prototypeMethodsDeep(valueOrClass) {
    const start = typeof valueOrClass === 'function'
      ? valueOrClass.prototype
      : valueOrClass?.__class__?.prototype ?? Object.getPrototypeOf(valueOrClass ?? null);
    const rows = [];
    const seen = new Set();
    let proto = start;
    while (proto && proto !== Object.prototype) {
      for (const name of Object.getOwnPropertyNames(proto)) {
        if (name === 'constructor' || seen.has(name)) continue;
        const fn = proto[name];
        if (typeof fn !== 'function') continue;
        seen.add(name);
        rows.push({ name, fn, source: String(fn) });
      }
      proto = Object.getPrototypeOf(proto);
    }
    return rows;
  }

  function findUniqueSourceMethodOrNull(valueOrClass, predicate) {
    const matches = prototypeMethodsDeep(valueOrClass).filter(row => {
      try { return predicate(row.source, row.fn, row.name); } catch { return false; }
    });
    return matches.length === 1 ? matches[0].name : null;
  }

  function findMethodBySource(valueOrClass, predicate, code) {
    const matches = prototypeMethodsDeep(valueOrClass).filter(row => {
      try { return predicate(row.source, row.fn, row.name); } catch { return false; }
    });
    if (matches.length === 1) return matches[0].name;
    if (matches.length === 0) fail(code ?? 'SOURCE_METHOD_NOT_FOUND');
    fail(`${code ?? 'SOURCE_METHOD'}_AMBIGUOUS`, String(matches.length));
  }

  function getPopupManager() {
    const Manager = findClass(CLASS.popupManager);
    const getInstance = findGetter(Manager, 'get_instance', { isStatic: true });
    let manager = null;
    try {
      manager = Manager[getInstance]?.();
    } catch {}
    if (manager) {
      popupManagerCache = manager;
      popupManagerCacheAt = Date.now();
      return manager;
    }
    if (popupManagerCache?.__class__ === Manager && Date.now() - popupManagerCacheAt <= 2000) {
      return popupManagerCache;
    }
    fail('POPUP_MANAGER_NOT_FOUND');
  }

  function getOpenPopupsByClass(fullName) {
    const manager = getPopupManager();
    return uniqueRefs(
      Object.values(manager)
        .filter(Array.isArray)
        .flat()
        .filter(value => value?.__class__?.j === fullName)
    );
  }

  function getMediatorFromPopup(popup, mediatorClass) {
    const semantic = callSemantic(popup, 'get_popupMediator', { optional: true });
    if (className(semantic) === mediatorClass) return semantic;
    const matches = uniqueRefs(
      Object.values(popup ?? {}).filter(value => value?.__class__?.j === mediatorClass)
    );
    if (matches.length === 1) return matches[0];
    if (matches.length === 0) fail('MEDIATOR_NOT_FOUND', mediatorClass);
    fail('MEDIATOR_AMBIGUOUS', `${mediatorClass} (${matches.length})`);
  }

  function getCollectionData(collection) {
    if (Array.isArray(collection)) return collection;
    if (!collection || className(collection) !== CLASS.listCollection) return null;
    const getData = findGetter(collection.__class__, 'get_data', { optional: true });
    const data = getData ? collection[getData]?.() : null;
    return Array.isArray(data) ? data : null;
  }

  function hasOpenDemoBattle() {
    try { return getOpenPopupsByClass(CLASS.demoPopup).length > 0; } catch { return false; }
  }

  function hasOpenDefenseEditor() {
    try { return getOpenPopupsByClass(CLASS.demoDefenseGatherPopup).length > 0; } catch { return false; }
  }

  function hasOpenAttackEditor() {
    try { return getOpenPopupsByClass(CLASS.demoAttackGatherPopup).length > 0; } catch { return false; }
  }

  function hasOpenBattleScreen() {
    try {
      return (
        getOpenPopupsByClass(CLASS.battlePreloaderPopup).length > 0 ||
        getOpenPopupsByClass(CLASS.battleViewScreen).length > 0
      );
    } catch {
      return false;
    }
  }

  function hasAnyBlockingTrainingOrBattleUi() {
    return hasOpenDemoBattle() || hasOpenDefenseEditor() || hasOpenAttackEditor() || hasOpenBattleScreen();
  }

  function findObjectsByClassLimited(roots, targetClass, { maxDepth = 6, maxNodes = 900 } = {}) {
    const queue = (Array.isArray(roots) ? roots : [roots])
      .filter(Boolean)
      .map(value => ({ value, depth: 0 }));
    const seen = new Set();
    const found = [];
    let scanned = 0;
    while (queue.length && scanned < maxNodes) {
      const { value, depth } = queue.shift();
      if (!value || (typeof value !== 'object' && typeof value !== 'function') || seen.has(value)) continue;
      seen.add(value);
      scanned += 1;
      if (className(value) === targetClass) {
        found.push(value);
        continue;
      }
      if (depth >= maxDepth) continue;
      if (typeof Node !== 'undefined' && value instanceof Node) continue;
      if (typeof ArrayBuffer !== 'undefined' && (ArrayBuffer.isView(value) || value instanceof ArrayBuffer)) continue;
      let children = [];
      try {
        children = Array.isArray(value) ? value : Object.values(value);
      } catch {
        continue;
      }
      for (const child of children) {
        if (child && (typeof child === 'object' || typeof child === 'function')) {
          queue.push({ value: child, depth: depth + 1 });
        }
      }
    }
    return uniqueRefs(found);
  }

  // ==================== Descriptions & Unit / Banner / Spirit Readers ====================

  function getHeroDescriptionStorage() {
    if (unitDescStorageCache) return unitDescStorageCache;
    const DataStorage = findClass(CLASS.dataStorage);
    const storages = uniqueRefs(
      Object.values(DataStorage).filter(value => className(value) === CLASS.heroDescriptionStorage)
    );
    if (storages.length !== 1) fail('HERO_DESCRIPTION_STORAGE_NOT_FOUND');
    unitDescStorageCache = storages[0];
    return unitDescStorageCache;
  }

  function getUnitDescriptionLookupMethod(storage) {
    if (unitDescLookupMethodCache) return unitDescLookupMethodCache;
    unitDescLookupMethodCache = findMethodBySource(
      storage,
      (source, fn) => {
        if (fn.length !== 1) return false;
        const compact = source.replace(/\s+/g, '');
        return /^function\(([$\w]+)\)\{returnthis\.[$\w]+\.[$\w]+\[null==\1\?"null":""\+\1\]\}$/.test(compact);
      },
      'HERO_DESCRIPTION_ID_LOOKUP_NOT_FOUND'
    );
    return unitDescLookupMethodCache;
  }

  function getUnitDescription(id) {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) return null;
    try {
      const storage = getHeroDescriptionStorage();
      const lookupMethod = getUnitDescriptionLookupMethod(storage);
      return storage[lookupMethod](numericId) ?? null;
    } catch {
      return null;
    }
  }

  function getUnitDisplayName(id) {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) return '';
    try {
      const desc = getUnitDescription(numericId);
      if (!desc) return '';
      const name = callSemantic(desc, 'get_name', { optional: true });
      if (name != null && String(name).trim()) return String(name).trim();
    } catch {}
    return '';
  }

  function getBannerDescriptionName(id) {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) return '';
    try {
      if (!bannerDescStorageCache) {
        const DataStorage = findClass(CLASS.dataStorage, { optional: true });
        if (!DataStorage) return '';
        bannerDescStorageCache = Object.values(DataStorage).find(v => className(v) === CLASS.bannerDescriptionStorage) ?? null;
      }
      const BannerDesc = findClass(CLASS.bannerDescription, { optional: true });
      if (!bannerDescStorageCache || !BannerDesc) return '';
      const descs = findObjectsByClassLimited(bannerDescStorageCache, CLASS.bannerDescription, { maxDepth: 4, maxNodes: 2000 });
      const match = descs.find(d => Number(callSemantic(d, 'get_id', { optional: true })) === numericId);
      if (!match) return '';
      const name = callSemantic(match, 'get_name', { optional: true });
      return name != null ? String(name).trim() : '';
    } catch {
      return '';
    }
  }

  function readUnitId(unit) {
    if (!unit) return null;
    const direct = Number(callSemantic(unit, 'get_id', { optional: true }));
    if (Number.isSafeInteger(direct) && direct > 0) return direct;
    for (const semantic of ['get_hero', 'get_titan', 'get_pet', 'get_unit', 'get_heroEntry', 'get_titanEntry', 'get_unitEntry']) {
      const sub = callSemantic(unit, semantic, { optional: true });
      if (!sub) continue;
      const subId = Number(callSemantic(sub, 'get_id', { optional: true }));
      if (Number.isSafeInteger(subId) && subId > 0) return subId;
    }
    return null;
  }

  function readUnitName(unit, id) {
    const direct = callSemantic(unit, 'get_name', { optional: true });
    if (direct != null && String(direct).trim()) return String(direct).trim();
    const byId = getUnitDisplayName(id);
    if (byId) return byId;
    return id ? `#${id}` : '?';
  }

  function readHeroPatron(unit) {
    const heroEntry = callSemantic(unit, 'get_heroEntry', { optional: true })
      ?? callSemantic(unit, 'get_unitEntry', { optional: true });
    if (!heroEntry) return { state: 'unknown', id: null, name: '', petEntryVO: null };
    const favor = callSemantic(heroEntry, 'get_favor', { optional: true });
    if (favor === null) return { state: 'none', id: null, name: '', petEntryVO: null };
    if (favor === undefined) return { state: 'unknown', id: null, name: '', petEntryVO: null };
    const favorPetEntry = callSemantic(favor, 'get_petEntry', { optional: true });
    const pet = callSemantic(favor, 'get_pet', { optional: true }) ?? favorPetEntry;
    const rawId = Number(
      (pet ? callSemantic(pet, 'get_id', { optional: true }) : null)
      ?? favor._id
    );
    if (!Number.isSafeInteger(rawId) || rawId <= 0) return { state: 'unknown', id: null, name: '', petEntryVO: null };
    const petName = (pet ? callSemantic(pet, 'get_name', { optional: true }) : null) || getUnitDisplayName(rawId) || `#${rawId}`;
    return {
      state: 'known',
      id: rawId,
      name: String(petName).trim(),
      petEntryVO: className(favorPetEntry) === CLASS.petEntryVO ? favorPetEntry : null,
    };
  }

  function readBannerInfo(rawBanner) {
    if (!rawBanner) return { vo: null, entry: null, id: null, name: '' };
    let vo = null;
    let entry = null;
    const cn = className(rawBanner);
    if (cn === CLASS.playerBannerVO) {
      vo = rawBanner;
      entry = directValuesByClass(vo, CLASS.playerBannerEntry)[0] ?? null;
    } else if (cn === CLASS.playerBannerEntry) {
      entry = rawBanner;
      const BannerVO = findClass(CLASS.playerBannerVO, { optional: true });
      const desc = callSemantic(entry, 'get_desc', { optional: true });
      if (BannerVO && desc) {
        try {
          vo = new BannerVO(desc, entry, null, false);
        } catch {}
      }
    }
    const desc = entry ? callSemantic(entry, 'get_desc', { optional: true }) : null;
    const idRaw = desc ? Number(callSemantic(desc, 'get_id', { optional: true })) : NaN;
    const id = Number.isSafeInteger(idRaw) && idRaw > 0 ? idRaw : null;
    const name = (desc ? String(callSemantic(desc, 'get_name', { optional: true }) ?? '').trim() : '')
      || (id ? getBannerDescriptionName(id) : '');
    return { vo, entry, id, name };
  }

  // ==================== Haxe IntMap & Max Banner Builder ====================

  function getHaxeMapBackingObject(map) {
    if (!map || typeof map !== 'object') return null;
    const candidates = Object.values(map).filter(value =>
      value && typeof value === 'object' && !Array.isArray(value) &&
      (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
    );
    return candidates.length === 1 ? candidates[0] : null;
  }

  function getCurrentBannerEntry(bannerVO) {
    if (!bannerVO) return null;
    if (className(bannerVO) === CLASS.playerBannerEntry) return bannerVO;
    const matches = directValuesByClass(bannerVO, CLASS.playerBannerEntry);
    if (matches.length === 1) return matches[0];
    fail('BANNER_ENTRY_NOT_FOUND');
  }

  function getIntMapFromBannerEntry(entry) {
    const matches = directValuesByClass(entry, CLASS.intMap);
    if (matches.length === 1) return matches[0];
    fail('PATTERN_MAP_NOT_FOUND');
  }

  function getIntMapBackingForPatterns(map) {
    const candidates = Object.values(map ?? {}).filter(value => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      const proto = Object.getPrototypeOf(value);
      return proto === Object.prototype || proto === null;
    });
    if (candidates.length === 1) return candidates[0];
    const likely = candidates.filter(value => {
      const vals = Object.values(value);
      return vals.length === 0 || vals.every(v => className(v) === CLASS.bannerStoneDescription);
    });
    if (likely.length === 1) return likely[0];
    fail('INTMAP_BACKING_NOT_FOUND');
  }

  function getPatternEntries(map) {
    const backing = getIntMapBackingForPatterns(map);
    return Object.entries(backing ?? {}).map(([slot, pattern]) => [Number(slot), pattern]);
  }

  function setIntMapValue(map, key, value) {
    if (typeof map?.set === 'function') {
      map.set(Number(key), value);
      return;
    }
    const backing = getIntMapBackingForPatterns(map);
    backing[String(key)] = value;
  }

  function getAbsolutePatterns() {
    if (absolutePatternCache) return absolutePatternCache;
    const InventoryItemType = findClass(CLASS.inventoryItemType);
    const typeMatches = uniqueRefs(
      Object.values(InventoryItemType).filter(v => v && typeof v === 'object' && v.type === 'bannerStone')
    );
    if (typeMatches.length !== 1) fail('BANNER_STONE_TYPE_NOT_FOUND');
    const storage = typeMatches[0].storage;
    if (className(storage) !== CLASS.bannerStoneStorage) fail('BANNER_STONE_STORAGE_NOT_FOUND');
    const Stone = findClass(CLASS.bannerStoneDescription);
    const getAbsolute = findGetter(Stone, 'get_isAbsoluteColor');
    const matches = [];
    for (const name of Object.getOwnPropertyNames(storage.__class__.prototype)) {
      if (name === 'constructor') continue;
      const fn = storage.__class__.prototype[name];
      if (typeof fn !== 'function' || fn.length !== 0) continue;
      const source = Function.prototype.toString.call(fn);
      if (source.includes(`.${getAbsolute}()`) && source.includes('.push(')) matches.push(fn);
    }
    if (matches.length !== 1) fail('ABSOLUTE_PATTERN_LIST_NOT_FOUND');
    const result = matches[0].call(storage);
    if (!Array.isArray(result) || !result.length) fail('ABSOLUTE_PATTERN_LIST_NOT_FOUND');
    absolutePatternCache = result;
    return absolutePatternCache;
  }

  function getPatternTypeKey(pattern) {
    const name = callSemantic(pattern, 'get_name', { optional: true });
    if (name != null && String(name).trim()) return `name:${String(name).trim()}`;
    fail('PATTERN_TYPE_NOT_FOUND');
  }

  function buildMaxBanner(currentBanner) {
    if (!currentBanner) return null;
    const currentEntry = getCurrentBannerEntry(currentBanner);
    const currentMap = getIntMapFromBannerEntry(currentEntry);
    const currentEntries = getPatternEntries(currentMap);
    const MapClass = currentMap.__class__;
    const maxMap = new MapClass();
    if (currentEntries.length > 0) {
      const absolutePatterns = getAbsolutePatterns();
      for (const [slot, currentPattern] of currentEntries) {
        if (!currentPattern) continue;
        const typeKey = getPatternTypeKey(currentPattern);
        const matches = absolutePatterns.filter(p => getPatternTypeKey(p) === typeKey);
        if (matches.length !== 1) fail('MAX_PATTERN_MATCH_FAILED', typeKey);
        setIntMapValue(maxMap, slot, matches[0]);
      }
    }
    const EntryClass = currentEntry.__class__;
    const bannerDesc = callSemantic(currentEntry, 'get_desc');
    const maxEntry = new EntryClass(bannerDesc, maxMap);
    const BannerVOClass = findClass(CLASS.playerBannerVO);
    return new BannerVOClass(bannerDesc, maxEntry, null, false);
  }

  // ==================== Titan Totem & Fusion Skills ====================

  function getTitanSpiritArtifact(spirit) {
    let artifact = directValuesByClass(spirit, CLASS.playerTitanSpiritArtifact)[0] ?? null;
    if (artifact) return artifact;
    try {
      for (const child of Object.values(spirit ?? {})) {
        if (!child || typeof child !== 'object') continue;
        artifact = directValuesByClass(child, CLASS.playerTitanSpiritArtifact)[0] ?? null;
        if (artifact) return artifact;
      }
    } catch {}
    return null;
  }

  function getTitanSpiritDescription(spirit, artifact = null) {
    return directValuesByClass(artifact, CLASS.titanArtifactDescription)[0]
      ?? directValuesByClass(spirit, CLASS.titanArtifactDescription)[0]
      ?? null;
  }

  function getAssignedFieldBeforeLiteral(source, literal) {
    const quoted = [`"${literal}"`, `'${literal}'`];
    let pos = -1;
    for (const token of quoted) {
      const found = source.indexOf(token);
      if (found >= 0 && (pos < 0 || found < pos)) pos = found;
    }
    if (pos < 0) return '';
    const prefix = source.slice(0, pos);
    const matches = [...prefix.matchAll(/this\.([A-Za-z_$][\w$]*)\s*=/g)];
    return matches.length ? matches[matches.length - 1][1] : '';
  }

  function getTitanSpiritSkillFieldRoles() {
    if (titanSpiritSkillRolesCache) return titanSpiritSkillRolesCache;
    const Artifact = findClass(CLASS.playerTitanSpiritArtifact, { optional: true });
    if (!Artifact) return null;
    const candidates = [];
    for (const { source } of prototypeMethodsDeep(Artifact)) {
      if (!source.includes('elementalSkill') || !source.includes('primalSkill')) continue;
      const elementalField = getAssignedFieldBeforeLiteral(source, 'elementalSkill');
      const primalField = getAssignedFieldBeforeLiteral(source, 'primalSkill');
      if (!elementalField || !primalField || elementalField === primalField) continue;
      candidates.push({ elementalField, primalField });
    }
    const unique = [...new Map(candidates.map(r => [`${r.elementalField}|${r.primalField}`, r])).values()];
    if (unique.length !== 1) return null;
    titanSpiritSkillRolesCache = unique[0];
    return titanSpiritSkillRolesCache;
  }

  function getTitanSpiritStar(artifact) {
    for (const name of ['get_evolution', 'get_evolutionLevel', 'get_star', 'get_stars']) {
      const raw = callSemantic(artifact, name, { optional: true });
      if (raw != null && Number.isFinite(Number(raw))) return Number(raw);
    }
    return null;
  }

  function summarizeSpirit(spirit) {
    if (!spirit) return null;
    const id = Number(callSemantic(spirit, 'get_id', { optional: true }));
    if (!Number.isSafeInteger(id) || id <= 0) return null;
    const artifact = getTitanSpiritArtifact(spirit);
    const desc = getTitanSpiritDescription(spirit, artifact);
    const element = String(
      (desc ? callSemantic(desc, 'get_element', { optional: true }) : null) ?? spirit.element ?? ''
    ).trim().toLowerCase();
    const level = Number(callSemantic(artifact, 'get_level', { optional: true }));
    const star = getTitanSpiritStar(artifact);
    const roles = getTitanSpiritSkillFieldRoles();
    const skills = [];
    if (artifact && roles) {
      for (const [type, field] of [['Elemental', roles.elementalField], ['Primal', roles.primalField]]) {
        const skill = artifact[field];
        if (skill == null) {
          skills.push({ type, state: 'empty', id: null, rank: null });
        } else if (className(skill) === CLASS.playerTitanSpiritSkill) {
          const skillId = Number(skill.id);
          const rank = Number(skill.level);
          skills.push({
            type,
            state: Number.isSafeInteger(skillId) && skillId > 0 ? 'known' : 'empty',
            id: Number.isSafeInteger(skillId) ? skillId : null,
            rank: Number.isFinite(rank) ? rank : null,
          });
        }
      }
    }
    const unownedPlaceholder = level === 0 && star === 0 && !skills.some(s => s.state === 'known');
    if (unownedPlaceholder) return null;
    return { spirit, artifact, id, element, level: Number.isFinite(level) ? level : null, star, skills };
  }

  function readSpiritList(collection) {
    if (!collection) return [];
    let values = [];
    if (Array.isArray(collection)) values = collection.slice();
    else if (className(collection) === CLASS.listCollection) values = getCollectionData(collection) ?? [];
    else {
      try {
        values = Object.values(collection).find(
          v => Array.isArray(v) && v.every(item => !item || className(item) === CLASS.spiritVO)
        ) ?? [];
      } catch {}
    }
    return values.map(summarizeSpirit).filter(Boolean).slice(0, 2);
  }

  function resolveNativeFusionSelectContract() {
    const VO = findClass(CLASS.demoTotemSkillVO);
    const Base = findClass(CLASS.teamGatherMediator);
    const select = VO.prototype.select;
    if (typeof select !== 'function' || select.length !== 0) fail('AUTO_FUSION_NATIVE_SELECT_UNRESOLVED');
    const body = Function.prototype.toString.call(select);
    const call = /this\.([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\(this\)/.exec(body);
    if (!call || typeof Base.prototype[call[2]] !== 'function') fail('AUTO_FUSION_NATIVE_HANDLER_UNRESOLVED');
    const handlerBody = Function.prototype.toString.call(Base.prototype[call[2]]);
    const references = [...handlerBody.matchAll(/\ba\.([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\(\)/g)].map(m => [m[1], m[2]]);
    if (references.length < 2) fail('AUTO_FUSION_NATIVE_HANDLER_CONTRACT_CHANGED');
    const [descriptionField, idGetter] = references[0];
    return { ownerField: call[1], handlerKey: call[2], descriptionField, idGetter };
  }

  function resolveNativeFusionSetters(fields) {
    const contract = resolveNativeFusionSelectContract();
    const handler = findClass(CLASS.teamGatherMediator).prototype[contract.handlerKey];
    const Artifact = findClass(CLASS.playerTitanSpiritArtifact);
    const sourceOf = fn => Function.prototype.toString.call(fn);
    const esc = text => text.replace(/\$/g, '\\$');
    const callRe = new RegExp(
      `\\.([A-Za-z_$][\\w$]*)\\(a\\.${esc(contract.descriptionField)}\\.${esc(contract.idGetter)}\\(\\),\\s*a\\.level\\)`,
      'g'
    );
    const names = [...new Set([...sourceOf(handler).matchAll(callRe)].map(m => m[1]))];
    const setterFor = field => {
      const writes = new RegExp(`this\\.${esc(field)}\\s*=[^=]`);
      const matches = names.filter(name => {
        const fn = Artifact.prototype[name];
        return typeof fn === 'function' && fn.length === 2 && writes.test(sourceOf(fn));
      });
      if (matches.length !== 1) fail('AUTO_FUSION_NATIVE_SETTER_UNRESOLVED', field);
      return matches[0];
    };
    return {
      Elemental: setterFor(fields.elementalField),
      Primal: setterFor(fields.primalField),
    };
  }

  function resolveDemoFusionOwnerContract(Owner, Artifact, Description) {
    const idPat = '[A-Za-z_$][\\w$]*';
    const lookup = new RegExp([
      `^function(?:${idPat})?\\((?<element>${idPat})\\)\\{`,
      `for\\((?:var|let)(?<map>${idPat})=this\\.(?<mapField>${idPat}),`,
      `(?<cursor>${idPat})=\\k<map>\\.keys\\(\\);\\k<cursor>\\.${idPat}\\(\\);\\)\\{`,
      `(?:var|let)(?<entry>${idPat})=\\k<cursor>\\.next\\(\\);`,
      '\\k<entry>=\\k<map>\\.get\\(\\k<entry>\\);',
      `if\\(\\k<entry>\\.(?<descriptionGetter>${idPat})\\(\\)\\.`,
      `(?<elementGetter>${idPat})\\(\\)={2,3}\\k<element>\\)`,
      'return\\k<entry>;?\\}returnnull;?\\}$',
    ].join(''));
    const candidates = [];
    for (const property of Object.values(Object.getOwnPropertyDescriptors(Owner.prototype))) {
      const fn = property.value;
      if (typeof fn !== 'function' || fn.length !== 1) continue;
      const match = lookup.exec(Function.prototype.toString.call(fn).replace(/\s+/g, ''));
      if (match) candidates.push(match.groups);
    }
    if (candidates.length !== 1) fail('AUTO_FUSION_OWNER_LOOKUP_UNRESOLVED');
    const fieldForGetter = (ClassObj, name) => {
      for (let proto = ClassObj.prototype; proto; proto = Object.getPrototypeOf(proto)) {
        const prop = Object.getOwnPropertyDescriptor(proto, name);
        if (!prop || typeof prop.value !== 'function') continue;
        const src = Function.prototype.toString.call(prop.value);
        return /^function(?:\s+[\w$]+)?\s*\(\s*\)\s*\{\s*return\s+this\.([A-Za-z_$][\w$]*)\s*;?\s*\}$/.exec(src)?.[1] ?? null;
      }
      return null;
    };
    const { mapField, descriptionGetter } = candidates[0];
    const descriptionField = fieldForGetter(Artifact, descriptionGetter);
    return { mapField, descriptionField };
  }

  function getPlayerTitanArtifacts(player) {
    if (className(player) !== CLASS.player) return [];
    const owner = directValuesByClass(player, CLASS.playerTitanData)[0];
    if (!owner) return [];
    const Owner = findClass(CLASS.playerTitanData);
    const Artifact = findClass(CLASS.playerTitanSpiritArtifact);
    const Description = findClass(CLASS.titanArtifactDescription);
    const { mapField } = resolveDemoFusionOwnerContract(Owner, Artifact, Description);
    const map = owner[mapField];
    const backing = className(map) === CLASS.intMap ? getHaxeMapBackingObject(map) : null;
    return backing ? Object.values(backing).filter(a => className(a) === CLASS.playerTitanSpiritArtifact) : [];
  }

  function applyBrawlFusionSkills(demo, spirits, player) {
    if (!Array.isArray(spirits) || !spirits.length) return 0;
    const plan = new Map();
    for (const row of spirits) {
      if (!row.element || !row.skills.length) continue;
      const roles = {};
      for (const skill of row.skills) {
        if (skill.state === 'known' && skill.id) roles[skill.type] = { state: 'known', id: skill.id, level: 6 };
      }
      if (Object.keys(roles).length) plan.set(row.element, roles);
    }
    if (!plan.size) return 0;

    const fields = getTitanSpiritSkillFieldRoles();
    if (!fields) fail('AUTO_FUSION_ROLES_UNRESOLVED');
    const setters = resolveNativeFusionSetters(fields);
    const demoSpirits = uniqueRefs(
      Object.values(demo ?? {}).filter(v =>
        Array.isArray(v) && v.length >= 1 && v.length <= 2 && v.every(item => className(item) === CLASS.spiritVO)
      )
    )[0];
    if (!demoSpirits) fail('AUTO_FUSION_DEMO_SPIRITS_NOT_READY');

    const sourceArtifacts = spirits.map(s => s.artifact).filter(Boolean);
    const playerArtifacts = getPlayerTitanArtifacts(player);
    let appliedCount = 0;

    for (const spirit of demoSpirits) {
      const totemId = Number(callSemantic(spirit, 'get_id', { optional: true }));
      if (!Number.isSafeInteger(totemId) || totemId <= 0) continue;
      const artifact = directValuesByClass(spirit, CLASS.playerTitanSpiritArtifact)[0];
      if (!artifact) continue;
      if (sourceArtifacts.includes(artifact) || playerArtifacts.includes(artifact)) {
        fail('AUTO_FUSION_SOURCE_ALIAS');
      }
      const sourceMatch = spirits.find(s => s.id === totemId);
      if (!sourceMatch) continue;
      const desired = plan.get(sourceMatch.element);
      if (!desired) continue;
      for (const [role, field] of [['Elemental', fields.elementalField], ['Primal', fields.primalField]]) {
        const target = desired[role];
        if (!target || target.state !== 'known') continue;
        if (artifact[field] != null) continue;
        artifact[setters[role]](target.id, 6);
        appliedCount += 1;
      }
    }
    return appliedCount;
  }

  // ==================== Brawl Context Detection ====================

  function resolvePlayerFromMediator(mediator) {
    if (className(mediator?.player) === CLASS.player) return mediator.player;
    const direct = directValuesByClass(mediator, CLASS.player)[0];
    if (direct) return direct;
    try {
      const GameModel = findClass(CLASS.gameModel, { optional: true });
      if (GameModel) {
        for (const owner of Object.values(getHaxeRoot())) {
          if (owner?.__class__ === GameModel) {
            const p = callSemantic(owner, 'get_player', { optional: true });
            if (className(p) === CLASS.player) return p;
          }
          if (owner && typeof owner === 'object') {
            for (const sub of Object.values(owner)) {
              if (sub?.__class__ === GameModel) {
                const p = callSemantic(sub, 'get_player', { optional: true });
                if (className(p) === CLASS.player) return p;
              }
            }
          }
        }
      }
    } catch {}
    return null;
  }

  function extractTargetFromBattleTeam(enemy, battleTeam, { sourceKind, eventName, spirits = [], gatherPopup = null, gatherMediator = null, mediator = null } = {}) {
    if (!battleTeam) return null;
    const unitsRaw = callSemantic(battleTeam, 'get_units', { optional: true });
    const units = Array.isArray(unitsRaw) ? unitsRaw.filter(Boolean) : [];
    if (!units.length) return null;

    const isTitanTeam = Boolean(callSemantic(battleTeam, 'get_isTitanTeam', { optional: true }));
    const isHero = !isTitanTeam;
    const pet = callSemantic(battleTeam, 'get_pet', { optional: true }) ?? null;
    const rawBanner = callSemantic(battleTeam, 'get_bannerVO', { optional: true })
      ?? callSemantic(battleTeam, 'get_banner', { optional: true })
      ?? null;
    const banner = readBannerInfo(rawBanner);
    const powerRaw = Number(
      callSemantic(battleTeam, 'get_power', { optional: true })
      ?? (enemy ? callSemantic(enemy, 'get_power', { optional: true }) : NaN)
    );

    return buildTargetPayload({
      sourceKind,
      eventName,
      enemy,
      units,
      isHero,
      pet,
      banner,
      spirits,
      power: Number.isFinite(powerRaw) ? powerRaw : null,
      gatherPopup,
      gatherMediator,
      player: resolvePlayerFromMediator(gatherMediator ?? mediator),
    });
  }

  function buildTargetPayload({
    sourceKind,
    eventName,
    enemy,
    units,
    isHero,
    pet,
    banner,
    spirits,
    power,
    gatherPopup,
    gatherMediator,
    player,
  }) {
    const unitSummaries = units.map(unit => {
      const id = readUnitId(unit);
      const name = readUnitName(unit, id);
      const patron = isHero ? readHeroPatron(unit) : null;
      return { id, name, patron };
    });

    const petId = pet ? readUnitId(pet) : null;
    const petName = pet ? readUnitName(pet, petId) : '';
    const enemyName = enemy
      ? String(callSemantic(enemy, 'get_nickname', { optional: true }) ?? callSemantic(enemy, 'get_name', { optional: true }) ?? '').trim()
      : '';
    const enemyLevel = enemy ? Number(callSemantic(enemy, 'get_level', { optional: true })) : NaN;
    const enemyId = enemy ? String(callSemantic(enemy, 'get_id', { optional: true }) ?? '') : '';

    return {
      key: `${sourceKind}:${enemyId || enemyName}:${unitSummaries.map(u => u.id ?? u.name).join(',')}`,
      sourceKind,
      eventName: eventName || '',
      enemy,
      enemyId,
      enemyName: enemyName || '未知对手',
      enemyLevel: Number.isFinite(enemyLevel) ? enemyLevel : null,
      power,
      isHero,
      units,
      unitSummaries,
      pet,
      petId,
      petName,
      bannerVO: banner.vo,
      bannerId: banner.id,
      bannerName: banner.name,
      spirits,
      gatherPopup,
      gatherMediator,
      player,
    };
  }

  function readGatherMediatorTarget(popup, mediatorClass, sourceKind) {
    const mediator = getMediatorFromPopup(popup, mediatorClass);
    const enemy = callSemantic(mediator, 'get_enemy', { optional: true }) ?? null;
    const rawTeam = callSemantic(mediator, 'get_enemyTeam', { optional: true });
    const units = Array.isArray(rawTeam) ? rawTeam.filter(Boolean) : [];
    if (!units.length) return null;

    const isTitanTeam = Boolean(callSemantic(mediator, 'get_isTitanTeam', { optional: true }));
    const isHero = !isTitanTeam;
    const pet = callSemantic(mediator, 'get_enemyPet', { optional: true }) ?? null;
    const rawBanner = callSemantic(mediator, 'get_enemyBanner', { optional: true }) ?? null;
    const banner = readBannerInfo(rawBanner);
    const rawSpirits = callSemantic(mediator, 'get_enemySpiritList', { optional: true });
    const spirits = readSpiritList(rawSpirits);
    const powerRaw = Number(callSemantic(mediator, 'get_enemyTeamPower', { optional: true }));

    return buildTargetPayload({
      sourceKind,
      eventName: sourceKind.includes('EPIC') ? '史诗乱斗 · 战斗编队' : '乱斗 · 战斗编队',
      enemy,
      units,
      isHero,
      pet,
      banner,
      spirits,
      power: Number.isFinite(powerRaw) ? powerRaw : null,
      gatherPopup: popup,
      gatherMediator: mediator,
      player: resolvePlayerFromMediator(mediator),
    });
  }

  function detectBrawlContext() {
    if (!window.$haxe) return null;
    if (hasAnyBlockingTrainingOrBattleUi()) return null;

    // Priority 1: Open Epic Brawl Attack Team Gather (after clicking Battle)
    try {
      const epicGather = getOpenPopupsByClass(CLASS.epicBrawlAttackGatherPopup);
      if (epicGather.length === 1) {
        const target = readGatherMediatorTarget(epicGather[0], CLASS.epicBrawlAttackGatherMediator, 'EPIC_GATHER');
        if (target) return { targets: [target], screenKind: 'EPIC_GATHER', title: target.eventName };
      }
    } catch {}

    // Priority 2: Open Normal Brawl Attack Team Gather (after clicking Battle)
    try {
      const brawlGather = getOpenPopupsByClass(CLASS.brawlAttackGatherPopup);
      if (brawlGather.length === 1) {
        const target = readGatherMediatorTarget(brawlGather[0], CLASS.brawlAttackGatherMediator, 'BRAWL_GATHER');
        if (target) return { targets: [target], screenKind: 'BRAWL_GATHER', title: target.eventName };
      }
    } catch {}

    // Priority 3: Epic Brawl Main Popup
    try {
      const epicPopups = getOpenPopupsByClass(CLASS.epicBrawlPopup);
      if (epicPopups.length === 1) {
        const popup = epicPopups[0];
        const mediator = getMediatorFromPopup(popup, CLASS.epicBrawlMediator);
        const epicData = callSemantic(mediator, 'get_epicBrawl', { optional: true });
        const desc = epicData ? Object.values(epicData).find(v => v?.__class__?.j === 'game.data.storage.epicBrawl.EpicBrawlDescription') : null;
        const eventName = desc ? String(callSemantic(desc, 'get_name', { optional: true }) ?? '').trim() : '';

        const enemyClips = findObjectsByClassLimited(popup, CLASS.epicBrawlEnemyBlock, { maxDepth: 6, maxNodes: 600 });
        const targets = [];
        const seenEnemies = new Set();
        for (const clip of enemyClips) {
          const enemy = callSemantic(clip, 'get_data', { optional: true });
          if (!enemy || className(enemy) !== CLASS.playerEpicBrawlEnemy || seenEnemies.has(enemy)) continue;
          seenEnemies.add(enemy);
          const team = directValuesByClass(enemy, CLASS.battleTeam)[0];
          const target = extractTargetFromBattleTeam(enemy, team, {
            sourceKind: 'EPIC_MAIN',
            eventName: eventName || '史诗乱斗',
            mediator,
          });
          if (target) targets.push(target);
        }
        return { targets, screenKind: 'EPIC_MAIN', title: eventName || '史诗乱斗' };
      }
    } catch {}

    // Priority 4: Normal Brawl Main Popup
    try {
      const brawlPopups = getOpenPopupsByClass(CLASS.brawlPopup);
      if (brawlPopups.length === 1) {
        const popup = brawlPopups[0];
        const mediator = getMediatorFromPopup(popup, CLASS.brawlMediator);
        const eventName = String(callSemantic(mediator, 'get_brawlName', { optional: true }) ?? '').trim() || '乱斗';
        const rawEnemies = callSemantic(mediator, 'get_enemies', { optional: true });
        let enemyList = [];
        if (Array.isArray(rawEnemies)) enemyList = rawEnemies;
        else if (className(rawEnemies) === CLASS.listCollection) enemyList = getCollectionData(rawEnemies) ?? [];
        else enemyList = findObjectsByClassLimited(mediator, CLASS.playerBrawlEnemy, { maxDepth: 4, maxNodes: 400 });

        const targets = [];
        const seen = new Set();
        for (const enemy of enemyList) {
          if (!enemy || className(enemy) !== CLASS.playerBrawlEnemy || seen.has(enemy)) continue;
          seen.add(enemy);
          const team = directValuesByClass(enemy, CLASS.battleTeam)[0];
          const target = extractTargetFromBattleTeam(enemy, team, {
            sourceKind: 'BRAWL_MAIN',
            eventName,
            mediator,
          });
          if (target) targets.push(target);
        }
        return { targets, screenKind: 'BRAWL_MAIN', title: eventName };
      }
    } catch {}

    return null;
  }

  // ==================== Demo Launch & MAX Conversion (GW Exact Path) ====================

  function resolveBattleMode(type) {
    if (mechanicCache.has(type)) return mechanicCache.get(type);
    const Mechanic = findClass(CLASS.mechanicDescription);
    const getType = findGetter(Mechanic, 'get_type');
    const matches = [];
    const inspect = value => {
      if (value?.__class__ !== Mechanic) return;
      try {
        if (value[getType]?.() === type) matches.push(value);
      } catch {}
    };
    for (const owner of Object.values(getHaxeRoot())) {
      inspect(owner);
      if (typeof owner === 'function' || (owner && typeof owner === 'object')) {
        try {
          for (const v of Object.values(owner)) inspect(v);
        } catch {}
      }
    }
    const unique = uniqueRefs(matches);
    if (unique.length !== 1) fail('BATTLE_MODE_NOT_FOUND', type);
    mechanicCache.set(type, unique[0]);
    return unique[0];
  }

  function resolveDefenderOverrideField(DemoClass) {
    let cached = resolverCache.get(DemoClass);
    if (!cached) { cached = {}; resolverCache.set(DemoClass, cached); }
    if (cached.defenderField) return cached.defenderField;
    const Command = findClass(CLASS.commandDemoBattleStart);
    const setDefender = findSetter(Command, 'set_defender');
    const setAttacker = findSetter(Command, 'set_attacker');
    const candidates = Object.entries(DemoClass.prototype).filter(([, fn]) => {
      if (typeof fn !== 'function') return false;
      const src = Function.prototype.toString.call(fn);
      return src.includes(`.${setDefender}(`) && src.includes(`.${setAttacker}(`);
    });
    if (candidates.length !== 1) fail('START_METHOD_NOT_FOUND');
    const src = Function.prototype.toString.call(candidates[0][1]);
    const esc = setDefender.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = src.match(new RegExp(`\\.${esc}\\(null!=this\\.([A-Za-z_$][\\w$]*)\\?this\\.\\1:`));
    if (!match) fail('DEFENDER_FIELD_NOT_FOUND');
    cached.defenderField = match[1];
    return cached.defenderField;
  }

  function setDefenderUser(demo, user) {
    if (!user) return;
    const field = resolveDefenderOverrideField(demo.__class__);
    demo[field] = user;
  }

  function resolvePowerControl(demo, semanticGetter) {
    const DemoClass = demo.__class__;
    const getterName = findGetter(DemoClass, semanticGetter);
    const getterSource = Function.prototype.toString.call(DemoClass.prototype[getterName]);
    const fieldMatch = getterSource.match(/this\.([A-Za-z_$][\w$]*)\s*==/);
    if (!fieldMatch) fail('POWER_FIELD_NOT_FOUND', semanticGetter);
    const valueField = fieldMatch[1];
    const selectorMatches = Object.entries(DemoClass.prototype).filter(([, fn]) => {
      if (typeof fn !== 'function' || fn.length !== 1) return false;
      return Function.prototype.toString.call(fn).includes(`this.${valueField}=`);
    });
    if (selectorMatches.length !== 1) fail('POWER_SELECTOR_NOT_FOUND', semanticGetter);
    const selectorSource = Function.prototype.toString.call(selectorMatches[0][1]);
    const listFields = Object.keys(demo).filter(key => {
      const value = demo[key];
      return className(value) === CLASS.listCollection && selectorSource.includes(`this.${key}.`);
    });
    if (listFields.length !== 1) fail('POWER_LIST_NOT_FOUND', semanticGetter);
    const options = getCollectionData(demo[listFields[0]]) ?? [];
    if (options.length !== 2) fail('POWER_OPTIONS_INVALID', semanticGetter);
    return {
      getterName,
      selector: selectorMatches[0][1],
      currentOption: options[0],
      maxOption: options[1],
    };
  }

  function setOptionSelected(option, selected) {
    const prop = directValuesByClass(option, CLASS.booleanPropertyWriteable)[0];
    if (!prop) fail('POWER_OPTION_SELECTED_PROP_NOT_FOUND');
    setSemantic(prop, 'set_value', Boolean(selected));
  }

  function selectPowerOption(demo, control, useMax) {
    const option = useMax ? control.maxOption : control.currentOption;
    control.selector.call(demo, option);
    setOptionSelected(control.currentOption, !useMax);
    setOptionSelected(control.maxOption, useMax);
  }

  function findPresetApplyMethod(DemoClass) {
    let cached = resolverCache.get(DemoClass);
    if (!cached) { cached = {}; resolverCache.set(DemoClass, cached); }
    if (cached.applyPreset) return cached;
    const globalGetter = findGetter(DemoClass, 'get_isClanGlobalPvpPreset');
    const matches = Object.values(DemoClass.prototype).filter(fn => {
      if (typeof fn !== 'function' || fn.length !== 0) return false;
      const src = Function.prototype.toString.call(fn);
      return src.includes(`this.${globalGetter}()`) && src.includes('this.player') && src.includes('"hero"') && src.includes('"pet"');
    });
    if (matches.length !== 1) fail('PRESET_APPLY_METHOD_NOT_FOUND');
    cached.globalPresetGetter = globalGetter;
    cached.applyPreset = matches[0];
    return cached;
  }

  function getDefenseBattleTeam(demo, expectedCount) {
    const BattleTeam = findClass(CLASS.battleTeam);
    const getLength = findGetter(BattleTeam, 'get_length');
    const matches = uniqueRefs(
      Object.values(demo).filter(v =>
        v?.__class__ === BattleTeam && typeof v[getLength] === 'function' && v[getLength]() === expectedCount
      )
    );
    if (matches.length === 1) return matches[0];
    return null;
  }

  async function forceGwMaxDisplay(demo, expectedCount) {
    const { globalPresetGetter, applyPreset } = findPresetApplyMethod(demo.__class__);
    const control = resolvePowerControl(demo, 'get_defenderMaxPowerMode');
    selectPowerOption(demo, control, true);

    const applyOnce = () => {
      const hadOwn = Object.prototype.hasOwnProperty.call(demo, globalPresetGetter);
      const old = demo[globalPresetGetter];
      demo[globalPresetGetter] = () => true;
      try {
        applyPreset.call(demo);
      } finally {
        if (hadOwn) demo[globalPresetGetter] = old;
        else delete demo[globalPresetGetter];
      }
    };

    const deadline = Date.now() + 3000;
    while (true) {
      try {
        applyOnce();
        break;
      } catch (err) {
        const msg = String(err?.message ?? err ?? '');
        const transient = /Cannot read properties of undefined.*reading ['"]length['"]/i.test(msg) || /undefined.*length/i.test(msg);
        if (!transient || Date.now() >= deadline) throw err;
        await sleep(100);
      }
    }

    const team = await waitFor(() => getDefenseBattleTeam(demo, expectedCount), { code: 'MAX_TEAM_TIMEOUT' });
    const sig = callSemantic(demo, 'get_signal_defenderTeamChange', { optional: true });
    if (typeof sig?.S === 'function') sig.S();
    return { team, control };
  }

  function applyDemoMaxPatterns(demo, bannerVO, expectedCount) {
    if (!bannerVO) return false;
    const team = getDefenseBattleTeam(demo, expectedCount);
    if (!team) return false;
    const maxBanner = buildMaxBanner(bannerVO);
    const before = callSemantic(team, 'get_bannerVO');
    const sig = callSemantic(demo, 'get_signal_defenderTeamChange', { optional: true });
    if (!sig || typeof sig.S !== 'function') return false;
    try {
      setSemantic(team, 'set_bannerVO', maxBanner);
      sig.S();
      return true;
    } catch (err) {
      try { setSemantic(team, 'set_bannerVO', before); } catch {}
      throw err;
    }
  }

  // ==================== Defense Editor & Patron Auto-Fill ====================

  function findDefenseEditorOpenMethod(demo) {
    const defMaxGetter = findGetter(demo.__class__, 'get_defenderMaxPowerMode', { optional: true });
    const atkMaxGetter = findGetter(demo.__class__, 'get_attackerMaxPowerMode', { optional: true });
    return findUniqueSourceMethodOrNull(demo, (source, fn) => {
      if (fn.length !== 0) return false;
      if (!source.includes('this.player')) return false;
      if (!/new [A-Za-z0-9_$]+\(this\.player,/.test(source)) return false;
      if (!/\.open\(\)/.test(source) || /\.close\(\)/.test(source)) return false;
      if (defMaxGetter && !source.includes(`this.${defMaxGetter}()`)) return false;
      if (atkMaxGetter && source.includes(`this.${atkMaxGetter}()`)) return false;
      return true;
    });
  }

  async function openDefenseEditor(demo) {
    await waitFor(() => hasOpenDemoBattle(), { timeout: 2500, step: 70, code: 'DEMO_POPUP_OPEN_TIMEOUT' });
    const methodName = findDefenseEditorOpenMethod(demo);
    if (!methodName || typeof demo?.[methodName] !== 'function') fail('DEFENSE_EDITOR_METHOD_NOT_FOUND');
    demo[methodName]();
    await waitFor(
      () => getOpenPopupsByClass(CLASS.demoDefenseGatherPopup).length === 1,
      { timeout: 2500, step: 70, code: 'DEFENSE_EDITOR_OPEN_TIMEOUT' }
    );
    return getOpenPopupsByClass(CLASS.demoDefenseGatherPopup)[0];
  }

  function deriveLivePatronContract(select, baseProto) {
    if (typeof select !== 'function' || !baseProto) return null;
    const text = fn => Function.prototype.toString.call(fn).replace(/\s+/g, '');
    const call = /this\.([\w$]+)\.([\w$]+)\(this\)/.exec(text(select));
    if (!call || typeof baseProto[call[2]] !== 'function') return null;
    const handler = text(baseProto[call[2]]);
    const clears = [...handler.matchAll(/this\.([\w$]+)\(a\.[\w$]+\(\)\.[\w$]+\(\),0\)/g)];
    if (clears.length !== 1) return null;
    const setKey = clears[0][1];
    const escaped = setKey.replace(/[$]/g, '\\$&');
    const defaults = [...handler.matchAll(new RegExp(`this\\.${escaped}\\(a\\.[\\w$]+\\(\\)\\.[\\w$]+\\(\\),this\\.([\\w$]+)\\(a\\)\\)`, 'g'))];
    if (defaults.length !== 1) return null;
    const defaultKey = defaults[0][1];
    if (typeof baseProto[setKey] !== 'function' || baseProto[setKey].length !== 2) return null;
    if (typeof baseProto[defaultKey] !== 'function') return null;
    const setter = text(baseProto[setKey]);
    if (!/^function[\w$]*\(a,b\)\{if\(0==b\)this\.([\w$]+)\.remove\(a\)/.test(setter)) return null;
    const candidates = [...text(baseProto[defaultKey]).matchAll(/this\.([\w$]+)\(a\.[\w$]+\(\)\)/g)].map(m => m[1]);
    if (!candidates.length || new Set(candidates).size !== 1) return null;
    const candidatesKey = candidates[0];
    if (typeof baseProto[candidatesKey] !== 'function' || baseProto[candidatesKey].length !== 1) return null;
    return Object.freeze({ setPatronKey: setKey, patronCandidatesKey: candidatesKey });
  }

  function resolveLivePatronContract() {
    try {
      const Slot = findClass(CLASS.teamGatherHeroVO, { optional: true });
      const Base = findClass(CLASS.teamGatherMediator, { optional: true });
      return deriveLivePatronContract(Slot?.prototype?.select, Base?.prototype);
    } catch {
      return null;
    }
  }

  function collectEditorSlots(mediator) {
    const units = new Map();
    const pets = new Map();
    const banners = new Map();
    let bannerTab = false;
    const HERO_ROWS = [CLASS.teamGatherHeroVO, CLASS.multiTeamGatherHeroVO];
    const BANNER_ROWS = [CLASS.teamGatherBannerVO, CLASS.multiTeamGatherBannerVO];
    const add = (map, id, slot) => {
      if (!map.has(id)) map.set(id, new Set());
      map.get(id).add(slot);
    };
    const lists = uniqueRefs(Object.values(mediator ?? {}).filter(v => className(v) === CLASS.listCollection));
    for (const list of lists) {
      const rows = getCollectionData(list);
      if (!Array.isArray(rows) || !rows.length) continue;
      if (rows.every(row => HERO_ROWS.includes(className(row)))) {
        for (const row of rows) {
          if (callSemantic(row, 'get_isEmpty', { optional: true }) !== false) continue;
          const id = Number(callSemantic(row, 'get_id', { optional: true }));
          if (!Number.isSafeInteger(id) || id <= 0) continue;
          const isPet = callSemantic(row, 'get_isPet', { optional: true }) === true;
          add(isPet ? pets : units, id, row);
        }
      } else if (rows.every(row => BANNER_ROWS.includes(className(row)))) {
        bannerTab = true;
        for (const row of rows) {
          if (callSemantic(row, 'get_isEmpty', { optional: true }) !== false) continue;
          const entry = callSemantic(row, 'get_banner', { optional: true });
          const desc = className(entry) === CLASS.playerBannerEntry ? callSemantic(entry, 'get_desc', { optional: true }) : null;
          const id = desc ? Number(callSemantic(desc, 'get_id', { optional: true })) : NaN;
          if (Number.isSafeInteger(id) && id > 0) add(banners, id, row);
        }
      }
    }
    const single = map => new Map([...map].map(([id, set]) => [id, set.size === 1 ? [...set][0] : null]));
    return { units: single(units), pets: single(pets), banners: single(banners), bannerTab };
  }

  function readEditorTeamCount(mediator) {
    try {
      const n = callSemantic(mediator, 'get_heroesSelected', { optional: true });
      return Number.isSafeInteger(n) ? n : 0;
    } catch {
      return 0;
    }
  }

  function readEditorMainPetId(mediator) {
    try {
      if (callSemantic(mediator, 'get_isPetSelected', { optional: true }) !== true) return null;
      const slots = uniqueRefs(Object.values(mediator).filter(v =>
        [CLASS.teamGatherHeroVO, CLASS.multiTeamGatherHeroVO].includes(className(v)) &&
        callSemantic(v, 'get_isPet', { optional: true }) === true
      ));
      if (slots.length !== 1) return null;
      const id = Number(callSemantic(slots[0], 'get_id', { optional: true }));
      return Number.isSafeInteger(id) && id > 0 ? id : null;
    } catch {
      return null;
    }
  }

  function readEditorBannerId(mediator) {
    try {
      const selected = callSemantic(mediator, 'get_selectedBanner', { optional: true });
      if (!selected) return null;
      const entry = callSemantic(selected, 'get_banner', { optional: true });
      const desc = entry ? callSemantic(entry, 'get_desc', { optional: true }) : null;
      const id = desc ? Number(callSemantic(desc, 'get_id', { optional: true })) : NaN;
      return Number.isSafeInteger(id) && id > 0 ? id : null;
    } catch {
      return null;
    }
  }

  function readSlotPatronId(slot) {
    if (!slot) return undefined;
    try {
      const favorPet = callSemantic(slot, 'get_favorPet', { optional: true });
      if (favorPet === null) return 0;
      if (favorPet && typeof favorPet === 'object') {
        const fid = Number(callSemantic(favorPet, 'get_id', { optional: true }));
        if (Number.isSafeInteger(fid) && fid > 0) return fid;
      }
      const props = directValuesByClass(slot, CLASS.objectPropertyWriteable);
      if (props.length !== 1) return undefined;
      const type = callSemantic(props[0], 'get_type', { optional: true });
      if (type?.j !== CLASS.unitEntryVO && type?.j !== CLASS.petEntryVO) return undefined;
      const pet = callSemantic(props[0], 'get_value', { optional: true });
      if (pet == null) return 0;
      const id = Number(callSemantic(pet, 'get_id', { optional: true }));
      return Number.isSafeInteger(id) && id > 0 ? id : undefined;
    } catch {
      return undefined;
    }
  }

  function resolveHeroSlotPatronProp(slot) {
    if (!slot) return null;
    try {
      const props = directValuesByClass(slot, CLASS.objectPropertyWriteable);
      if (props.length !== 1) return null;
      const type = callSemantic(props[0], 'get_type', { optional: true });
      return type?.j === CLASS.unitEntryVO || type?.j === CLASS.petEntryVO ? props[0] : null;
    } catch {
      return null;
    }
  }

  function resolvePetEntryVOForEditor(petSlot, candidates, desiredPetId, fallbackVO) {
    const fromSlot = petSlot ? callSemantic(petSlot, 'get_unitEntryVo', { optional: true }) : null;
    if (className(fromSlot) === CLASS.petEntryVO) return fromSlot;

    if (Array.isArray(candidates)) {
      const cand = candidates.find(c => Number(callSemantic(c, 'get_id', { optional: true })) === desiredPetId) ?? null;
      if (className(cand) === CLASS.petEntryVO) return cand;
      if (cand) {
        try {
          const PetEntryVO = findClass(CLASS.petEntryVO, { optional: true });
          if (PetEntryVO) {
            const built = new PetEntryVO(cand);
            if (className(built) === CLASS.petEntryVO) return built;
          }
        } catch {}
      }
    }

    if (className(fallbackVO) === CLASS.petEntryVO) return fallbackVO;
    return null;
  }

  function syncSingleChoice(desiredId, slotMap, currentId, allowUnowned = true) {
    if (!slotMap || !Number.isSafeInteger(desiredId) || desiredId <= 0) return;
    if (currentId === desiredId) return;
    const targetSlot = slotMap.get(desiredId);
    if (!targetSlot || typeof targetSlot.select !== 'function') return;
    if (!allowUnowned && callSemantic(targetSlot, 'get_isOwned', { optional: true }) === false) return;
    if (Number.isSafeInteger(currentId) && currentId > 0) {
      const oldSlot = slotMap.get(currentId);
      if (oldSlot && oldSlot !== targetSlot && callSemantic(oldSlot, 'get_selected', { optional: true }) === true && typeof oldSlot.select === 'function') {
        oldSlot.select();
      }
    }
    if (callSemantic(targetSlot, 'get_selected', { optional: true }) !== true) {
      targetSlot.select();
    }
  }

  let lastPatronDebugResult = null;

  function applyDefenseEditorDetails(editor, target) {
    const slots = collectEditorSlots(editor);
    const maxFlag = callSemantic(editor, 'get_maxUpgrade', { optional: true });
    const isMax = maxFlag !== false;

    // 1. Sync Main Pet & War Flag if needed
    syncSingleChoice(target.petId, slots.pets, readEditorMainPetId(editor), isMax);
    if (slots.bannerTab) {
      syncSingleChoice(target.bannerId, slots.banners, readEditorBannerId(editor), true);
    }

    // 2. Auto-fill Patron Pets
    const contract = resolveLivePatronContract();
    const canSelectFavor = callSemantic(editor, 'get_canSelectFavor', { optional: true }) === true;
    if (!contract || !canSelectFavor) {
      lastPatronDebugResult = {
        ok: false,
        reason: !contract ? 'PATRON_CONTRACT_NULL' : 'CAN_SELECT_FAVOR_FALSE',
        hasContract: Boolean(contract),
        canSelectFavor,
        maxFlag,
        unitSlotsCount: slots.units.size,
        petSlotsCount: slots.pets.size,
        filled: 0,
        total: target.unitSummaries.length,
      };
      warn('PATRON_UNAVAILABLE', lastPatronDebugResult);
      return lastPatronDebugResult;
    }

    let matched = 0;
    let totalWithTarget = 0;
    const failedHeroes = [];
    const details = [];

    for (const unit of target.unitSummaries) {
      const heroId = unit.id;
      const patron = unit.patron;
      if (!heroId || !patron || (patron.state !== 'known' && patron.state !== 'none')) continue;

      const heroSlot = slots.units.get(heroId);
      if (!heroSlot || callSemantic(heroSlot, 'get_selected', { optional: true }) !== true) {
        failedHeroes.push(unit.name);
        details.push({ heroId, reason: 'HERO_SLOT_NOT_SELECTED' });
        continue;
      }

      const desiredPetId = patron.state === 'known' ? patron.id : 0;
      totalWithTarget += 1;

      const currentPatronId = readSlotPatronId(heroSlot);
      if (currentPatronId === desiredPetId) {
        matched += 1;
        details.push({ heroId, desiredPetId, status: 'already_matched' });
        continue;
      }

      const patronProp = resolveHeroSlotPatronProp(heroSlot);

      if (desiredPetId === 0) {
        editor[contract.setPatronKey](heroId, 0);
        if (patronProp && readSlotPatronId(heroSlot) !== 0) {
          try { setSemantic(patronProp, 'set_value', null); } catch {}
        }
      } else {
        const heroDesc = callSemantic(heroSlot, 'get_desc', { optional: true });
        const candidates = heroDesc ? editor[contract.patronCandidatesKey](heroDesc) : null;
        const petSlot = slots.pets.get(desiredPetId);
        const unitEntryVo = petSlot ? callSemantic(petSlot, 'get_unitEntryVo', { optional: true }) : null;
        const petEntry = unitEntryVo ? callSemantic(unitEntryVo, 'get_petEntry', { optional: true }) : null;

        const allowedByRef = Array.isArray(candidates) && petEntry && candidates.includes(petEntry);
        const allowedById = Array.isArray(candidates) && candidates.some(
          c => Number(callSemantic(c, 'get_id', { optional: true })) === desiredPetId
        );
        const ownedOk = isMax || (petSlot && callSemantic(petSlot, 'get_isOwned', { optional: true }) === true);

        if (!ownedOk || (!allowedByRef && !allowedById)) {
          failedHeroes.push(`${unit.name}(${patron.name})`);
          details.push({
            heroId,
            desiredPetId,
            reason: !ownedOk ? 'PET_NOT_OWNED' : 'NOT_IN_CANDIDATES',
            candidatesLen: Array.isArray(candidates) ? candidates.length : -1,
            hasPetSlot: Boolean(petSlot),
          });
          continue;
        }

        // Write mediator favorMap AND sync the slot's ObjectPropertyWriteable for UI & readback
        editor[contract.setPatronKey](heroId, desiredPetId);

        if (patronProp && readSlotPatronId(heroSlot) !== desiredPetId) {
          const petVO = resolvePetEntryVOForEditor(petSlot, candidates, desiredPetId, patron.petEntryVO);
          if (petVO) {
            try { setSemantic(patronProp, 'set_value', petVO); } catch (e) { warn('PATRON_PROP_SET_ERR', e); }
          }
        }
      }

      const verifyId = readSlotPatronId(heroSlot);
      if (verifyId === desiredPetId) {
        matched += 1;
        details.push({ heroId, desiredPetId, status: 'set_ok' });
      } else {
        failedHeroes.push(unit.name);
        details.push({ heroId, desiredPetId, verifyId, reason: 'READBACK_MISMATCH' });
      }
    }

    try {
      const sig = callSemantic(editor, 'get_signal_tabUpdate', { optional: true });
      if (typeof sig?.S === 'function') sig.S();
    } catch {}

    lastPatronDebugResult = {
      ok: failedHeroes.length === 0 && matched === totalWithTarget,
      reason: failedHeroes.length ? 'PARTIAL_OR_FAILED' : '',
      hasContract: true,
      canSelectFavor,
      isMax,
      maxFlag,
      unitSlotsCount: slots.units.size,
      petSlotsCount: slots.pets.size,
      filled: matched,
      total: totalWithTarget,
      failedHeroes,
      details,
    };
    log('Patron apply result', lastPatronDebugResult);
    return lastPatronDebugResult;
  }

  // ==================== Save & Apply Attack Team (Training -> Brawl) ====================

  function loadSavedAttackStore() {
    try {
      const raw = window.localStorage.getItem(SAVED_ATTACK_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function loadSavedAttack(isHero) {
    const store = loadSavedAttackStore();
    const entry = store?.[isHero ? 'hero' : 'titan'] ?? null;
    if (!entry || !Array.isArray(entry.units) || !entry.units.length) return null;
    return entry;
  }

  function persistSavedAttack(setup) {
    const store = loadSavedAttackStore();
    store[setup.isHero ? 'hero' : 'titan'] = setup;
    window.localStorage.setItem(SAVED_ATTACK_STORAGE_KEY, JSON.stringify(store));
  }

  function formatSavedAttackSummary(setup) {
    if (!setup?.units?.length) return '';
    const names = setup.units.map(u => {
      if (setup.isHero && u.patronName) return `${u.name}(${u.patronName})`;
      return u.name;
    });
    const extras = [];
    if (setup.isHero) {
      if (setup.petName) extras.push(`主宠:${setup.petName}`);
      if (setup.bannerName) extras.push(`旗:${setup.bannerName}`);
    }
    return `${names.join(' / ')}${extras.length ? ` · ${extras.join(' · ')}` : ''}`;
  }

  function findDemoAttackTeamField(demo) {
    if (!demo?.__class__) return null;
    const defTeamChangeGetter = findGetter(demo.__class__, 'get_signal_defenderTeamChange', { optional: true });
    const methodName = findUniqueSourceMethodOrNull(demo, (source, fn) => {
      if (fn.length !== 1) return false;
      if (defTeamChangeGetter && source.includes(`this.${defTeamChangeGetter}(`)) return false;
      return (
        /\.oq\(\)/.test(source) &&
        /\.RN\./.test(source) &&
        /\.close\(\)/.test(source) &&
        /this\.[A-Za-z0-9_$]+\(!1,this\.[A-Za-z0-9_$]+\)/.test(source)
      );
    });
    if (!methodName) return null;
    const source = Function.prototype.toString.call(demo.__class__.prototype[methodName]);
    const match = source.match(/this\.([A-Za-z0-9_$]+)=[A-Za-z0-9_$]+\.oq\(\)/);
    return match ? match[1] : null;
  }

  function hasDemoSavedAttackTeam(demo) {
    try {
      const field = findDemoAttackTeamField(demo);
      const team = field ? demo?.[field] : null;
      if (!team || className(team) !== CLASS.battleTeam) return false;
      const len = Number(callSemantic(team, 'get_length', { optional: true }));
      return Number.isSafeInteger(len) && len > 0;
    } catch {
      return false;
    }
  }

  function readAttackSetupFromAttackEditor(editor) {
    const isHero = callSemantic(editor, 'get_isTitanTeam', { optional: true }) !== true;
    const slots = collectEditorSlots(editor);
    const units = [];
    for (const [id, slot] of slots.units) {
      if (!slot || callSemantic(slot, 'get_selected', { optional: true }) !== true) continue;
      const patronId = isHero ? readSlotPatronId(slot) : null;
      const validPatronId = Number.isSafeInteger(patronId) && patronId > 0 ? patronId : 0;
      units.push({
        id,
        name: getUnitDisplayName(id) || `#${id}`,
        patronId: isHero ? validPatronId : null,
        patronName: isHero && validPatronId ? (getUnitDisplayName(validPatronId) || `#${validPatronId}`) : '',
      });
    }
    if (!units.length) fail('ATTACK_TEAM_EMPTY');

    const petId = isHero ? readEditorMainPetId(editor) : null;
    const bannerId = isHero ? readEditorBannerId(editor) : null;
    return {
      version: 1,
      isHero,
      units,
      petId: Number.isSafeInteger(petId) && petId > 0 ? petId : null,
      petName: Number.isSafeInteger(petId) && petId > 0 ? (getUnitDisplayName(petId) || `#${petId}`) : '',
      bannerId: Number.isSafeInteger(bannerId) && bannerId > 0 ? bannerId : null,
      bannerName: Number.isSafeInteger(bannerId) && bannerId > 0 ? (getBannerDescriptionName(bannerId) || `#${bannerId}`) : '',
      savedAt: Date.now(),
    };
  }

  function readAttackSetupFromDemoMediator(demo) {
    const field = findDemoAttackTeamField(demo);
    const team = field ? demo?.[field] : null;
    if (!team || className(team) !== CLASS.battleTeam) fail('DEMO_ATTACK_TEAM_EMPTY');

    const unitsRaw = callSemantic(team, 'get_units', { optional: true });
    const rawUnits = Array.isArray(unitsRaw) ? unitsRaw.filter(Boolean) : [];
    if (!rawUnits.length) fail('DEMO_ATTACK_TEAM_EMPTY');

    const isHero = callSemantic(team, 'get_isTitanTeam', { optional: true }) !== true;
    const units = rawUnits.map(unit => {
      const id = readUnitId(unit);
      const patron = isHero ? readHeroPatron(unit) : null;
      const validPatronId = patron?.state === 'known' && Number.isSafeInteger(patron.id) ? patron.id : 0;
      return {
        id,
        name: readUnitName(unit, id) || `#${id}`,
        patronId: isHero ? validPatronId : null,
        patronName: isHero && validPatronId ? (patron.name || getUnitDisplayName(validPatronId) || `#${validPatronId}`) : '',
      };
    }).filter(u => Number.isSafeInteger(u.id) && u.id > 0);
    if (!units.length) fail('DEMO_ATTACK_TEAM_EMPTY');

    const petDesc = isHero
      ? (callSemantic(team, 'get_petDescription', { optional: true }) ?? callSemantic(team, 'get_pet', { optional: true }))
      : null;
    const petIdRaw = petDesc ? Number(callSemantic(petDesc, 'get_id', { optional: true })) : NaN;
    const petId = Number.isSafeInteger(petIdRaw) && petIdRaw > 0 ? petIdRaw : null;

    const rawBanner = isHero
      ? (callSemantic(team, 'get_bannerVO', { optional: true }) ?? callSemantic(team, 'get_banner', { optional: true }))
      : null;
    const banner = readBannerInfo(rawBanner);

    return {
      version: 1,
      isHero,
      units,
      petId,
      petName: petId ? (getUnitDisplayName(petId) || `#${petId}`) : '',
      bannerId: banner.id,
      bannerName: banner.name || '',
      savedAt: Date.now(),
    };
  }

  function saveCurrentAttackSetup() {
    if (hasOpenAttackEditor()) {
      const popup = getOpenPopupsByClass(CLASS.demoAttackGatherPopup)[0];
      const editor = popup ? getMediatorFromPopup(popup, CLASS.demoAttackGatherMediator) : null;
      if (!editor) fail('ATTACK_EDITOR_NOT_FOUND');
      const setup = readAttackSetupFromAttackEditor(editor);
      persistSavedAttack(setup);
      return setup;
    }
    if (hasOpenDemoBattle()) {
      const demo = getOpenDemoMediator();
      if (!demo) fail('DEMO_MEDIATOR_NOT_FOUND');
      const setup = readAttackSetupFromDemoMediator(demo);
      persistSavedAttack(setup);
      return setup;
    }
    fail('NO_ACTIVE_ATTACK_SETUP');
  }

  function applySavedAttackToBrawlGather(gatherMediator, saved) {
    if (!gatherMediator) fail('BRAWL_GATHER_NOT_FOUND');
    if (!saved?.units?.length) fail('SAVED_ATTACK_EMPTY');

    const editorIsHero = callSemantic(gatherMediator, 'get_isTitanTeam', { optional: true }) !== true;
    if (editorIsHero !== Boolean(saved.isHero)) {
      fail('ATTACK_MODE_MISMATCH', editorIsHero ? '当前是英雄乱斗，但保存的是泰坦阵容' : '当前是泰坦乱斗，但保存的是英雄阵容');
    }

    const slots = collectEditorSlots(gatherMediator);
    const maxLen = Number(callSemantic(gatherMediator, 'get_maxTeamLength', { optional: true })) || 5;
    const maxFlag = callSemantic(gatherMediator, 'get_maxUpgrade', { optional: true });
    const isMax = maxFlag === true;

    const lockedSelectedIds = new Set();
    for (const [id, slot] of slots.units) {
      if (!slot) continue;
      if (callSemantic(slot, 'get_selected', { optional: true }) === true &&
          callSemantic(slot, 'get_isLocked', { optional: true }) === true) {
        lockedSelectedIds.add(id);
      }
    }

    const usable = [];
    const skippedUnits = [];
    for (const u of saved.units) {
      const slot = slots.units.get(u.id);
      if (!slot) {
        skippedUnits.push(`${u.name}(未拥有)`);
        continue;
      }
      const isSelected = callSemantic(slot, 'get_selected', { optional: true }) === true;
      const isLocked = callSemantic(slot, 'get_isLocked', { optional: true }) === true;
      if (isLocked && isSelected) {
        usable.push({ unit: u, slot });
        continue;
      }
      if (isLocked) {
        skippedUnits.push(`${u.name}(禁用)`);
        continue;
      }
      if (!isMax && callSemantic(slot, 'get_isOwned', { optional: true }) !== true) {
        skippedUnits.push(`${u.name}(未拥有)`);
        continue;
      }
      if (callSemantic(slot, 'get_isAvailable', { optional: true }) === false) {
        skippedUnits.push(`${u.name}(不可用)`);
        continue;
      }
      usable.push({ unit: u, slot });
    }

    if (!usable.length) {
      fail('NO_USABLE_SAVED_UNIT', skippedUnits.join('、'));
    }

    const usableIds = new Set(usable.map(x => x.unit.id));
    // 1. Remove any removable currently-selected units not in saved team
    for (const [id, slot] of slots.units) {
      if (!slot || usableIds.has(id)) continue;
      if (callSemantic(slot, 'get_selected', { optional: true }) === true &&
          callSemantic(slot, 'get_isLocked', { optional: true }) !== true &&
          typeof slot.select === 'function') {
        slot.select();
      }
    }

    // 2. Add saved units up to maxLen (respecting locked Brawl hero if one exists outside saved list)
    const placed = [];
    for (const item of usable) {
      const already = callSemantic(item.slot, 'get_selected', { optional: true }) === true;
      if (already) {
        placed.push(item);
        continue;
      }
      if (readEditorTeamCount(gatherMediator) >= maxLen) {
        skippedUnits.push(`${item.unit.name}(满员/有锁定英雄)`);
        continue;
      }
      if (typeof item.slot.select === 'function') {
        item.slot.select();
        if (callSemantic(item.slot, 'get_selected', { optional: true }) === true) {
          placed.push(item);
        } else {
          skippedUnits.push(`${item.unit.name}(无法选中)`);
        }
      }
    }

    let petOk = true;
    let bannerOk = true;
    let patronMatched = 0;
    let patronTotal = 0;
    const patronSkipped = [];

    if (saved.isHero) {
      // 3. Main Pet
      if (saved.petId) {
        const petSlot = slots.pets.get(saved.petId);
        const petUsable = Boolean(
          petSlot &&
          (isMax || callSemantic(petSlot, 'get_isOwned', { optional: true }) === true) &&
          callSemantic(petSlot, 'get_isAvailable', { optional: true }) !== false &&
          callSemantic(petSlot, 'get_isLocked', { optional: true }) !== true
        );
        if (petUsable) {
          syncSingleChoice(saved.petId, slots.pets, readEditorMainPetId(gatherMediator), isMax);
          petOk = readEditorMainPetId(gatherMediator) === saved.petId;
        } else {
          petOk = false;
        }
      } else {
        const curPet = readEditorMainPetId(gatherMediator);
        if (curPet) {
          const oldPet = slots.pets.get(curPet);
          if (oldPet && typeof oldPet.select === 'function') oldPet.select();
        }
      }

      // 4. War Flag
      if (slots.bannerTab) {
        if (saved.bannerId) {
          const bannerSlot = slots.banners.get(saved.bannerId);
          if (bannerSlot && callSemantic(bannerSlot, 'get_isAvailable', { optional: true }) !== false) {
            syncSingleChoice(saved.bannerId, slots.banners, readEditorBannerId(gatherMediator), true);
            bannerOk = readEditorBannerId(gatherMediator) === saved.bannerId;
          } else {
            bannerOk = false;
          }
        } else {
          const curBanner = readEditorBannerId(gatherMediator);
          if (curBanner) {
            const oldBanner = slots.banners.get(curBanner);
            if (oldBanner && typeof oldBanner.select === 'function') oldBanner.select();
          }
        }
      }

      // 5. Hero Patron Pets
      const contract = resolveLivePatronContract();
      const canSelectFavor = callSemantic(gatherMediator, 'get_canSelectFavor', { optional: true }) === true;
      if (contract && canSelectFavor) {
        for (const { unit, slot } of placed) {
          const desiredPetId = Number.isSafeInteger(unit.patronId) && unit.patronId > 0 ? unit.patronId : 0;
          patronTotal += 1;
          if (readSlotPatronId(slot) === desiredPetId) {
            patronMatched += 1;
            continue;
          }
          const patronProp = resolveHeroSlotPatronProp(slot);
          if (desiredPetId === 0) {
            gatherMediator[contract.setPatronKey](unit.id, 0);
            if (patronProp && readSlotPatronId(slot) !== 0) {
              try { setSemantic(patronProp, 'set_value', null); } catch {}
            }
          } else {
            const heroDesc = callSemantic(slot, 'get_desc', { optional: true });
            const candidates = heroDesc ? gatherMediator[contract.patronCandidatesKey](heroDesc) : null;
            const petSlot = slots.pets.get(desiredPetId);
            const unitEntryVo = petSlot ? callSemantic(petSlot, 'get_unitEntryVo', { optional: true }) : null;
            const petEntry = unitEntryVo ? callSemantic(unitEntryVo, 'get_petEntry', { optional: true }) : null;
            const allowedByRef = Array.isArray(candidates) && petEntry && candidates.includes(petEntry);
            const allowedById = Array.isArray(candidates) && candidates.some(
              c => Number(callSemantic(c, 'get_id', { optional: true })) === desiredPetId
            );
            const ownedOk = isMax || (petSlot && callSemantic(petSlot, 'get_isOwned', { optional: true }) === true);
            if (!ownedOk || (!allowedByRef && !allowedById)) {
              patronSkipped.push(`${unit.name}(${unit.patronName || desiredPetId})`);
              continue;
            }
            gatherMediator[contract.setPatronKey](unit.id, desiredPetId);
            if (patronProp && readSlotPatronId(slot) !== desiredPetId) {
              const petVO = resolvePetEntryVOForEditor(petSlot, candidates, desiredPetId, null);
              if (petVO) {
                try { setSemantic(patronProp, 'set_value', petVO); } catch {}
              }
            }
          }
          if (readSlotPatronId(slot) === desiredPetId) patronMatched += 1;
          else patronSkipped.push(unit.name);
        }
      }
    }

    try {
      const sig = callSemantic(gatherMediator, 'get_signal_tabUpdate', { optional: true });
      if (typeof sig?.S === 'function') sig.S();
    } catch {}

    return {
      placedCount: placed.length,
      expectedCount: saved.units.length,
      skippedUnits,
      petOk,
      bannerOk,
      patronMatched,
      patronTotal,
      patronSkipped,
      hasLockedOther: lockedSelectedIds.size > 0 && [...lockedSelectedIds].some(id => !usableIds.has(id)),
    };
  }

  // ==================== Launch Orchestrator ====================

  let launching = false;
  let activeTrainingTarget = null;
  let activeDemoMediator = null;

  function hasAnyTrainingUi() {
    return hasOpenDemoBattle() || hasOpenDefenseEditor() || hasOpenAttackEditor();
  }

  function getOpenDemoMediator() {
    try {
      const popups = getOpenPopupsByClass(CLASS.demoPopup);
      if (popups.length === 1) return getMediatorFromPopup(popups[0], CLASS.demoMediator);
    } catch {}
    return activeDemoMediator;
  }

  async function confirmDefenseEditor(editor) {
    const sig = callSemantic(editor, 'get_signal_teamGatherComplete', { optional: true });
    if (typeof sig?.S !== 'function') return false;
    sig.S(editor);
    await waitFor(
      () => !hasOpenDefenseEditor(),
      { timeout: 2500, step: 60, code: 'DEFENSE_EDITOR_CLOSE_TIMEOUT' }
    );
    return true;
  }

  async function openAndFillDefensePatrons(demo, target, onProgress = () => {}, { autoConfirm = true } = {}) {
    onProgress('正在打开左侧防守编队填充庇护宠物...', 'info');
    await sleep(80);
    const defensePopup = await openDefenseEditor(demo);
    const editor = getMediatorFromPopup(defensePopup, CLASS.demoDefenseGatherMediator);
    await waitFor(
      () => readEditorTeamCount(editor) >= target.units.length && collectEditorSlots(editor).units.size >= target.units.length,
      { timeout: 3000, step: 70, code: 'DEFENSE_EDITOR_SLOTS_TIMEOUT' }
    );
    await sleep(100);
    const res = applyDefenseEditorDetails(editor, target);
    if (res.reason === 'PATRON_CONTRACT_NULL' || res.reason === 'CAN_SELECT_FAVOR_FALSE') {
      onProgress(`未能自动识别庇护接口（${res.reason}），请对照下方列表手动点英雄「+」号填宠。`, 'warn');
      return res;
    }
    if (res.failedHeroes?.length) {
      onProgress(
        `已填充 ${res.filled}/${res.total} 个庇护宠（未匹配: ${res.failedHeroes.join('、')}），可对照列表手动补齐后点确认。`,
        'warn'
      );
      return res;
    }
    if (autoConfirm) {
      await sleep(60);
      try {
        const closed = await confirmDefenseEditor(editor);
        if (closed) {
          onProgress(`✅ 已一键填满 ${res.filled}/${res.total} 个防守庇护宠并保存！现在可在右侧配进攻队伍开战。`, 'success');
          return res;
        }
      } catch (e) {
        warn('DEFENSE_AUTO_CONFIRM_SKIPPED', e);
      }
    }
    onProgress(`✅ 已自动填满 ${res.filled}/${res.total} 个英雄庇护宠！请核对后点击下方绿色「确认」保存。`, 'success');
    return res;
  }

  async function launchBrawlTraining(target, { autoFillPatrons = true, onProgress = () => {} } = {}) {
    if (launching) return;
    if (!target || !target.units?.length) fail('TARGET_TEAM_EMPTY');
    if (!target.player) fail('PLAYER_NOT_FOUND');

    launching = true;
    activeTrainingTarget = target;
    try {
      // Close Brawl AttackTeamGather first so Demo popup opens cleanly and battle_zh_en.user.js
      // does not see a live TeamGather popup alongside Training.
      if (target.gatherPopup && target.gatherMediator) {
        onProgress('正在关闭乱斗选人界面并准备作战训练...', 'info');
        if (typeof target.gatherMediator.close === 'function') target.gatherMediator.close();
        else target.gatherPopup.close?.();

        const gatherClass = className(target.gatherPopup);
        await waitFor(
          () => !getOpenPopupsByClass(gatherClass).includes(target.gatherPopup),
          { timeout: 2500, step: 60, code: 'BRAWL_GATHER_CLOSE_TIMEOUT' }
        );
      }

      onProgress('正在启动 MAX 作战训练...', 'info');
      const Presets = findClass(CLASS.demoPresets);
      const Demo = findClass(CLASS.demoMediator);
      const mechanicType = target.isHero ? 'clan_pvp' : 'clan_pvp_titan';
      const battleMode = resolveBattleMode(mechanicType);

      const presets = new Presets([], target.bannerVO, target.pet, target.units.slice());
      const demo = new Demo(target.player, target.isHero, battleMode, 0, 0, presets);
      activeDemoMediator = demo;

      demo.open();
      await waitFor(() => hasOpenDemoBattle(), { timeout: 3000, step: 70, code: 'DEMO_OPEN_TIMEOUT' });

      await forceGwMaxDisplay(demo, target.units.length);
      try { setDefenderUser(demo, target.enemy); } catch (e) { warn('DEFENDER_USER_SKIPPED', e); }
      try { applyDemoMaxPatterns(demo, target.bannerVO, target.units.length); } catch (e) { warn('PATTERNS_SKIPPED', e); }

      let fusionApplied = 0;
      if (!target.isHero && target.spirits?.length) {
        try {
          fusionApplied = applyBrawlFusionSkills(demo, target.spirits, target.player);
        } catch (e) {
          warn('FUSION_SKIPPED', e);
        }
      }

      if (target.isHero && autoFillPatrons) {
        const hasAnyPatronInfo = target.unitSummaries.some(u => u.patron?.state === 'known' || u.patron?.state === 'none');
        if (hasAnyPatronInfo) {
          await openAndFillDefensePatrons(demo, target, onProgress);
          return;
        }
      }

      if (!target.isHero) {
        const msg = fusionApplied > 0
          ? `已按 MAX 打开泰坦作战训练（含 ${fusionApplied} 个融合技能），可开始排阵测试！`
          : '已按 MAX 打开泰坦作战训练（可在「战斗」选人页启动以带入敌方图腾融合技能）。';
        onProgress(msg, 'success');
      } else {
        onProgress('已按 MAX 打开英雄作战训练，面板已保留敌方庇护宠供对照（也可点下方按钮自动打开防守填宠）。', 'success');
      }
    } finally {
      launching = false;
    }
  }

  // ==================== Floating UI ====================

  function loadUiPrefs() {
    try {
      const raw = window.localStorage.getItem(UI_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        minimized: Boolean(parsed.minimized),
        autoFillPatrons: parsed.autoFillPatrons !== false,
        x: Number.isFinite(Number(parsed.x)) ? Number(parsed.x) : 16,
        y: Number.isFinite(Number(parsed.y)) ? Number(parsed.y) : 110,
      };
    } catch {
      return { minimized: false, autoFillPatrons: true, x: 16, y: 110 };
    }
  }

  function saveUiPrefs(prefs) {
    try {
      window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function createUiController() {
    document.getElementById(HOST_ID)?.remove();
    const host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'position:fixed;z-index:2147483644;left:0;top:0;display:none;';

    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
        .panel {
          width: 268px;
          background: rgba(16, 20, 30, 0.94);
          border: 1px solid rgba(238, 193, 108, 0.48);
          border-radius: 10px;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
          color: #f3eee3;
          font-size: 12px;
          line-height: 1.4;
          overflow: hidden;
          backdrop-filter: blur(6px);
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 7px 10px;
          background: linear-gradient(90deg, rgba(238, 193, 108, 0.18), rgba(238, 193, 108, 0.04));
          border-bottom: 1px solid rgba(238, 193, 108, 0.22);
          cursor: move;
          user-select: none;
        }
        .title {
          font-weight: 700;
          font-size: 12px;
          color: #f4d28c;
          letter-spacing: 0.2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .icon-btn {
          border: 1px solid rgba(238, 193, 108, 0.35);
          background: rgba(255, 255, 255, 0.06);
          color: #f3eee3;
          border-radius: 5px;
          width: 22px;
          height: 20px;
          font-size: 11px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }
        .icon-btn:hover { background: rgba(238, 193, 108, 0.22); }
        .body { padding: 9px 10px; display: flex; flex-direction: column; gap: 7px; }
        .enemy-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
        .enemy-tab {
          flex: 1 1 auto;
          padding: 3px 6px;
          border-radius: 5px;
          border: 1px solid rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.05);
          color: #d6d0c4;
          font-size: 11px;
          cursor: pointer;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .enemy-tab.active {
          border-color: #eec16c;
          background: rgba(238, 193, 108, 0.22);
          color: #ffe3a8;
          font-weight: 600;
        }
        .meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #d8d1c5;
        }
        .enemy-name {
          font-weight: 600;
          color: #fff;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .power { color: #f4d28c; font-weight: 600; white-space: nowrap; }
        .roster {
          display: flex;
          flex-direction: column;
          gap: 3px;
          background: rgba(0, 0, 0, 0.28);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          padding: 6px 7px;
          font-size: 11px;
        }
        .unit-row {
          display: flex;
          justify-content: space-between;
          gap: 6px;
          align-items: center;
        }
        .unit-hero { color: #eef2f7; font-weight: 500; }
        .unit-patron { color: #8ad6b0; font-size: 10.5px; }
        .unit-patron.none { color: #7e8596; }
        .extras {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 10.5px;
          color: #b9c2d3;
        }
        .extra-item b { color: #f0d79e; font-weight: 600; }
        .opt-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #d6deeb;
          cursor: pointer;
          user-select: none;
        }
        .opt-row input { accent-color: #eec16c; margin: 0; cursor: pointer; }
        .launch-btn {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid rgba(255, 224, 150, 0.65);
          border-radius: 7px;
          background: linear-gradient(180deg, #e5a93c 0%, #c6831c 100%);
          color: #16120b;
          font-weight: 700;
          font-size: 12.5px;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(229, 169, 60, 0.3);
        }
        .launch-btn:hover:not(:disabled) { filter: brightness(1.08); }
        .launch-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .sec-btn {
          width: 100%;
          padding: 7px 10px;
          border: 1px solid rgba(114, 198, 255, 0.55);
          border-radius: 7px;
          background: linear-gradient(180deg, rgba(48, 114, 168, 0.85) 0%, rgba(31, 81, 128, 0.9) 100%);
          color: #eef6ff;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
        }
        .sec-btn:hover:not(:disabled) { filter: brightness(1.1); }
        .sec-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .saved-info {
          font-size: 10.5px;
          color: #9cd4ff;
          background: rgba(48, 114, 168, 0.16);
          border: 1px solid rgba(114, 198, 255, 0.25);
          border-radius: 5px;
          padding: 4px 6px;
          line-height: 1.35;
          word-break: break-word;
        }
        .status {
          font-size: 11px;
          padding: 5px 7px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.06);
          color: #cfd6e4;
          display: none;
          word-break: break-word;
        }
        .status.show { display: block; }
        .status.success { background: rgba(46, 160, 96, 0.2); color: #9de8bd; border: 1px solid rgba(46, 160, 96, 0.4); }
        .status.warn { background: rgba(230, 162, 60, 0.2); color: #ffd591; border: 1px solid rgba(230, 162, 60, 0.4); }
        .status.error { background: rgba(220, 76, 76, 0.22); color: #ffb3b3; border: 1px solid rgba(220, 76, 76, 0.45); }
        .hint { font-size: 10.5px; color: #9ea8ba; }
        .mini-btn {
          padding: 6px 11px;
          border-radius: 18px;
          border: 1px solid rgba(238, 193, 108, 0.65);
          background: rgba(16, 20, 30, 0.92);
          color: #f4d28c;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          box-shadow: 0 4px 16px rgba(0,0,0,0.45);
          user-select: none;
        }
        .mini-btn:hover { background: rgba(34, 41, 58, 0.96); }
      </style>
      <div class="panel">
        <div class="header" data-drag="1">
          <span class="title">⚔ 乱斗作战训练</span>
          <button class="icon-btn" data-min="1" title="最小化">—</button>
        </div>
        <div class="body">
          <div class="enemy-tabs"></div>
          <div class="meta">
            <span class="enemy-name"></span>
            <span class="power"></span>
          </div>
          <div class="roster"></div>
          <div class="extras"></div>
          <label class="opt-row">
            <input type="checkbox" data-autofill="1" />
            <span>一键填满防守庇护宠并保存</span>
          </label>
          <button class="launch-btn" data-launch="1">⚔ 作战训练 (MAX)</button>
          <button class="sec-btn" data-sec="1" style="display:none;"></button>
          <div class="saved-info" style="display:none;"></div>
          <div class="hint"></div>
          <div class="status"></div>
        </div>
      </div>
      <button class="mini-btn" style="display:none;">⚔ 乱斗训练</button>
    `;

    document.body.appendChild(host);

    const prefs = loadUiPrefs();
    const panelEl = shadow.querySelector('.panel');
    const miniBtn = shadow.querySelector('.mini-btn');
    const headerEl = shadow.querySelector('.header');
    const titleEl = shadow.querySelector('.title');
    const minBtn = shadow.querySelector('[data-min]');
    const tabsEl = shadow.querySelector('.enemy-tabs');
    const enemyNameEl = shadow.querySelector('.enemy-name');
    const powerEl = shadow.querySelector('.power');
    const rosterEl = shadow.querySelector('.roster');
    const extrasEl = shadow.querySelector('.extras');
    const optRow = shadow.querySelector('.opt-row');
    const autoFillCb = shadow.querySelector('[data-autofill]');
    const launchBtn = shadow.querySelector('[data-launch]');
    const secBtn = shadow.querySelector('[data-sec]');
    const savedInfoEl = shadow.querySelector('.saved-info');
    const hintEl = shadow.querySelector('.hint');
    const statusEl = shadow.querySelector('.status');

    autoFillCb.checked = prefs.autoFillPatrons;

    let currentCtx = null;
    let selectedIndex = 0;
    let statusTimer = null;

    function clampPosition(x, y) {
      const maxX = Math.max(8, window.innerWidth - 280);
      const maxY = Math.max(8, window.innerHeight - 80);
      return {
        x: Math.min(Math.max(4, x), maxX),
        y: Math.min(Math.max(4, y), maxY),
      };
    }

    function applyPosition() {
      const pos = clampPosition(prefs.x, prefs.y);
      host.style.left = `${pos.x}px`;
      host.style.top = `${pos.y}px`;
    }

    function setMinimized(val) {
      prefs.minimized = Boolean(val);
      saveUiPrefs(prefs);
      panelEl.style.display = prefs.minimized ? 'none' : 'block';
      miniBtn.style.display = prefs.minimized ? 'inline-block' : 'none';
    }

    function setStatus(text, tone = 'info', persist = false) {
      if (statusTimer) { window.clearTimeout(statusTimer); statusTimer = null; }
      if (!text) {
        statusEl.textContent = '';
        statusEl.className = 'status';
        return;
      }
      statusEl.textContent = text;
      statusEl.className = `status show ${tone}`;
      if (!persist && tone === 'success') {
        statusTimer = window.setTimeout(() => {
          statusEl.className = 'status';
        }, 9000);
      }
    }

    // Dragging support
    const installDrag = handle => {
      handle.addEventListener('pointerdown', e => {
        if (e.target.closest('button, input, label')) return;
        e.preventDefault();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = prefs.x;
        const origY = prefs.y;
        const onMove = ev => {
          const next = clampPosition(origX + ev.clientX - startX, origY + ev.clientY - startY);
          prefs.x = next.x;
          prefs.y = next.y;
          applyPosition();
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          saveUiPrefs(prefs);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    };
    installDrag(headerEl);
    installDrag(miniBtn);

    minBtn.addEventListener('click', () => setMinimized(true));
    miniBtn.addEventListener('click', () => setMinimized(false));
    autoFillCb.addEventListener('change', () => {
      prefs.autoFillPatrons = autoFillCb.checked;
      saveUiPrefs(prefs);
    });

    const handleSaveAttack = () => {
      try {
        const saved = saveCurrentAttackSetup();
        setStatus(`✅ 已保存${saved.isHero ? '英雄' : '泰坦'}进攻阵容: ${formatSavedAttackSummary(saved)}`, 'success', true);
        render(currentCtx);
      } catch (err) {
        warn('SAVE_ATTACK_FAILED', err);
        setStatus(`保存失败: ${err?.message ?? err}`, 'error', true);
      }
    };

    secBtn.addEventListener('click', async () => {
      // Case 1: Inside Brawl Attack Team Gather -> Apply saved attack team
      if (currentCtx && (currentCtx.screenKind === 'EPIC_GATHER' || currentCtx.screenKind === 'BRAWL_GATHER')) {
        const targets = currentCtx.targets ?? [];
        const target = targets[selectedIndex] ?? targets[0];
        if (!target?.gatherMediator) return;
        const saved = loadSavedAttack(target.isHero);
        if (!saved) {
          setStatus('暂无已保存的进攻阵容，请先在作战训练的进攻页面点击「保存当前进攻阵容」。', 'warn', true);
          return;
        }
        secBtn.disabled = true;
        try {
          const r = applySavedAttackToBrawlGather(target.gatherMediator, saved);
          const issues = [];
          if (r.skippedUnits.length) issues.push(`未填入单位: ${r.skippedUnits.join('、')}`);
          if (saved.isHero && saved.petId && !r.petOk) issues.push('主宠未拥有/不可用');
          if (saved.isHero && saved.bannerId && !r.bannerOk) issues.push('战旗不可用');
          if (saved.isHero && r.patronSkipped.length) issues.push(`庇护宠未填: ${r.patronSkipped.join('、')}`);
          if (issues.length) {
            setStatus(`已填入 ${r.placedCount}/${r.expectedCount} 单位（${issues.join('；')}）。`, 'warn', true);
          } else {
            const pText = saved.isHero ? `、${r.patronMatched}/${r.patronTotal} 庇护宠` : '';
            setStatus(`✅ 已一键填入 ${r.placedCount}/${r.expectedCount} 单位${pText}！`, 'success', true);
          }
        } catch (err) {
          warn('APPLY_SAVED_ATTACK_FAILED', err);
          setStatus(`填入失败: ${err?.message ?? err}`, 'error', true);
        } finally {
          secBtn.disabled = false;
        }
        return;
      }

      // Case 2: Inside Combat Training -> Save attack team
      handleSaveAttack();
    });

    launchBtn.addEventListener('click', async () => {
      if (currentCtx) {
        const targets = currentCtx.targets ?? [];
        const target = targets[selectedIndex] ?? targets[0];
        if (!target) return;
        launchBtn.disabled = true;
        try {
          await launchBrawlTraining(target, {
            autoFillPatrons: prefs.autoFillPatrons,
            onProgress: (msg, tone) => setStatus(msg, tone, tone !== 'info'),
          });
        } catch (err) {
          warn('LAUNCH_FAILED', err);
          setStatus(`启动失败: ${err?.message ?? err}`, 'error', true);
        } finally {
          launchBtn.disabled = false;
        }
        return;
      }

      // Standalone Combat Training save without Brawl reference
      if (!activeTrainingTarget) {
        handleSaveAttack();
        return;
      }

      // Sticky reference mode inside Combat Training
      launchBtn.disabled = true;
      try {
        if (hasOpenDefenseEditor()) {
          const popup = getOpenPopupsByClass(CLASS.demoDefenseGatherPopup)[0];
          const editor = popup ? getMediatorFromPopup(popup, CLASS.demoDefenseGatherMediator) : null;
          if (!editor) fail('DEFENSE_EDITOR_NOT_FOUND');
          const res = applyDefenseEditorDetails(editor, activeTrainingTarget);
          if (res.reason === 'PATRON_CONTRACT_NULL' || res.reason === 'CAN_SELECT_FAVOR_FALSE') {
            setStatus(`未能自动识别庇护接口（${res.reason}），请对照列表手动点击英雄下方「+」号填宠。`, 'warn', true);
          } else if (res.failedHeroes?.length) {
            setStatus(`已填充 ${res.filled}/${res.total} 个庇护宠（未匹配: ${res.failedHeroes.join('、')}）。`, 'warn', true);
          } else {
            setStatus(`已自动填满 ${res.filled}/${res.total} 英雄庇护宠！请点绿色「确认」保存。`, 'success', true);
          }
        } else if (hasOpenDemoBattle()) {
          const demo = getOpenDemoMediator();
          if (!demo) fail('DEMO_MEDIATOR_NOT_FOUND');
          await openAndFillDefensePatrons(demo, activeTrainingTarget, (msg, tone) => setStatus(msg, tone, tone !== 'info'), { autoConfirm: true });
        }
      } catch (err) {
        warn('REFILL_FAILED', err);
        setStatus(`操作失败: ${err?.message ?? err}`, 'error', true);
      } finally {
        launchBtn.disabled = false;
      }
    });

    applyPosition();
    setMinimized(prefs.minimized);

    function renderTargetCard(target, screenKind) {
      enemyNameEl.textContent = target.enemyLevel
        ? `${target.enemyName} (Lv.${target.enemyLevel})`
        : target.enemyName;
      powerEl.textContent = target.power ? `战力 ${target.power.toLocaleString()}` : '';

      rosterEl.innerHTML = '';
      for (const u of target.unitSummaries) {
        const row = document.createElement('div');
        row.className = 'unit-row';
        const left = document.createElement('span');
        left.className = 'unit-hero';
        left.textContent = u.name;
        row.appendChild(left);
        if (target.isHero) {
          const right = document.createElement('span');
          const hasP = u.patron?.state === 'known';
          right.className = `unit-patron${hasP ? '' : ' none'}`;
          right.textContent = hasP ? `🐾 ${u.patron.name}` : (u.patron?.state === 'none' ? '无庇护' : '未知');
          row.appendChild(right);
        }
        rosterEl.appendChild(row);
      }

      extrasEl.innerHTML = '';
      const appendExtra = (label, value) => {
        const span = document.createElement('span');
        span.className = 'extra-item';
        span.appendChild(document.createTextNode(`${label}: `));
        const b = document.createElement('b');
        b.textContent = value;
        span.appendChild(b);
        extrasEl.appendChild(span);
      };
      if (target.isHero) {
        appendExtra('主宠', target.petName || '无');
        appendExtra('战旗', target.bannerName || (target.bannerId ? `#${target.bannerId}` : '无'));
      } else {
        const spiritSummary = target.spirits?.length
          ? target.spirits.map(s => `${s.element}(${s.skills.filter(k => k.state === 'known').length}技)`).join(' / ')
          : (String(screenKind).endsWith('_MAIN') ? '需点「战斗」后读取' : '无');
        appendExtra('图腾', spiritSummary);
      }
    }

    function render(ctx) {
      currentCtx = ctx;
      if (!ctx) {
        // Case A: Training with Brawl reference panel
        if (activeTrainingTarget && (hasAnyTrainingUi() || hasOpenBattleScreen())) {
          host.style.display = 'block';
          tabsEl.style.display = 'none';
          tabsEl.innerHTML = '';
          rosterEl.style.display = 'flex';
          extrasEl.style.display = 'flex';
          optRow.style.display = 'none';
          titleEl.textContent = '🐾 乱斗阵容对照 (训练中)';
          renderTargetCard(activeTrainingTarget, 'TRAINING');

          const demo = hasOpenDemoBattle() ? getOpenDemoMediator() : null;
          const canSaveAttack = hasOpenAttackEditor() || (demo && hasDemoSavedAttackTeam(demo));
          const savedSameMode = loadSavedAttack(activeTrainingTarget.isHero);

          if (activeTrainingTarget.isHero && hasOpenDefenseEditor()) {
            launchBtn.style.display = 'block';
            launchBtn.disabled = false;
            launchBtn.textContent = '🐾 一键填充庇护宠物';
            secBtn.style.display = 'none';
            savedInfoEl.style.display = 'none';
            hintEl.style.display = 'block';
            hintEl.textContent = '可对照上方列表核对或手动点选庇护宠，完成后点游戏右下角绿色确认保存。';
          } else if (hasOpenAttackEditor()) {
            launchBtn.style.display = 'none';
            secBtn.style.display = 'block';
            secBtn.disabled = false;
            secBtn.textContent = '💾 保存当前进攻阵容';
            if (savedSameMode) {
              savedInfoEl.style.display = 'block';
              savedInfoEl.textContent = `已存进攻: ${formatSavedAttackSummary(savedSameMode)}`;
            } else {
              savedInfoEl.style.display = 'none';
            }
            hintEl.style.display = 'block';
            hintEl.textContent = '选好要用来打这队的进攻阵容后点击保存，回到乱斗进攻页即可一键填入。';
          } else if (hasOpenDemoBattle()) {
            if (activeTrainingTarget.isHero) {
              launchBtn.style.display = 'block';
              launchBtn.disabled = false;
              launchBtn.textContent = '🐾 一键补填防守庇护宠并保存';
            } else {
              launchBtn.style.display = 'none';
            }
            if (canSaveAttack) {
              secBtn.style.display = 'block';
              secBtn.disabled = false;
              secBtn.textContent = '💾 保存上次试打进攻阵容';
            } else {
              secBtn.style.display = 'none';
            }
            if (savedSameMode) {
              savedInfoEl.style.display = 'block';
              savedInfoEl.textContent = `已存进攻: ${formatSavedAttackSummary(savedSameMode)}`;
            } else {
              savedInfoEl.style.display = 'none';
            }
            hintEl.style.display = 'block';
            hintEl.textContent = canSaveAttack
              ? '可直接保存刚才试打的进攻阵容，回到乱斗点「战斗」后一键填入。'
              : '点击游戏内「战斗」配进攻阵容时，也可在面板保存该进攻阵容。';
          } else {
            launchBtn.style.display = 'none';
            secBtn.style.display = 'none';
            savedInfoEl.style.display = 'none';
            hintEl.style.display = 'none';
          }
          return;
        }

        // Case B: Standalone Combat Training Attack Editor / Demo screen without Brawl target
        const standaloneDemo = hasOpenDemoBattle() ? getOpenDemoMediator() : null;
        if (hasOpenAttackEditor() || (standaloneDemo && hasDemoSavedAttackTeam(standaloneDemo))) {
          host.style.display = 'block';
          tabsEl.style.display = 'none';
          tabsEl.innerHTML = '';
          rosterEl.style.display = 'none';
          extrasEl.style.display = 'none';
          optRow.style.display = 'none';
          secBtn.style.display = 'none';
          titleEl.textContent = '💾 作战训练进攻保存';
          enemyNameEl.textContent = hasOpenAttackEditor() ? '当前进攻编队' : '上次试打进攻阵容';
          powerEl.textContent = '';
          launchBtn.style.display = 'block';
          launchBtn.disabled = false;
          launchBtn.textContent = '💾 保存当前进攻阵容';
          const savedHero = loadSavedAttack(true);
          const savedTitan = loadSavedAttack(false);
          const savedAny = savedHero || savedTitan;
          if (savedAny) {
            savedInfoEl.style.display = 'block';
            savedInfoEl.textContent = `已存: ${formatSavedAttackSummary(savedAny)}`;
          } else {
            savedInfoEl.style.display = 'none';
          }
          hintEl.style.display = 'block';
          hintEl.textContent = '保存后进入乱斗点「战斗」选人页即可一键填入。';
          return;
        }

        host.style.display = 'none';
        return;
      }

      host.style.display = 'block';
      rosterEl.style.display = 'flex';
      extrasEl.style.display = 'flex';
      launchBtn.style.display = 'block';
      launchBtn.textContent = '⚔ 作战训练 (MAX)';

      const targets = ctx.targets ?? [];
      if (selectedIndex >= targets.length) selectedIndex = 0;

      titleEl.textContent = `⚔ ${ctx.title || '乱斗作战训练'}`;

      if (targets.length > 1) {
        tabsEl.style.display = 'flex';
        tabsEl.innerHTML = '';
        targets.forEach((t, idx) => {
          const btn = document.createElement('button');
          btn.className = `enemy-tab${idx === selectedIndex ? ' active' : ''}`;
          btn.textContent = t.enemyName || `对手 ${idx + 1}`;
          btn.addEventListener('click', () => {
            selectedIndex = idx;
            render(currentCtx);
          });
          tabsEl.appendChild(btn);
        });
      } else {
        tabsEl.style.display = 'none';
        tabsEl.innerHTML = '';
      }

      const target = targets[selectedIndex] ?? null;
      if (!target) {
        enemyNameEl.textContent = '暂未检测到敌方阵容';
        powerEl.textContent = '';
        rosterEl.innerHTML = '<div class="hint">请等待匹配对手，或点击「战斗」进入选人页后再试。</div>';
        extrasEl.innerHTML = '';
        optRow.style.display = 'none';
        secBtn.style.display = 'none';
        savedInfoEl.style.display = 'none';
        hintEl.style.display = 'none';
        launchBtn.disabled = true;
        return;
      }

      launchBtn.disabled = false;
      renderTargetCard(target, ctx.screenKind);

      if (target.isHero) {
        optRow.style.display = 'flex';
        hintEl.style.display = 'none';
      } else {
        optRow.style.display = 'none';
        if (ctx.screenKind.endsWith('_MAIN') && !target.spirits?.length) {
          hintEl.style.display = 'block';
          hintEl.textContent = '提示：泰坦乱斗在乱斗主页无法读取图腾技能，点击「战斗」进入选人页后再点此按钮可自动填融合技能。';
        } else {
          hintEl.style.display = 'none';
        }
      }

      const isBrawlGather = ctx.screenKind === 'EPIC_GATHER' || ctx.screenKind === 'BRAWL_GATHER';
      const savedForMode = isBrawlGather ? loadSavedAttack(target.isHero) : null;
      if (isBrawlGather && savedForMode) {
        secBtn.style.display = 'block';
        secBtn.disabled = false;
        secBtn.textContent = '📥 一键填入已保存进攻阵容';
        savedInfoEl.style.display = 'block';
        savedInfoEl.textContent = `已存进攻: ${formatSavedAttackSummary(savedForMode)}`;
      } else {
        secBtn.style.display = 'none';
        savedInfoEl.style.display = 'none';
      }
    }

    return { render, setStatus };
  }

  // ==================== Bootstrap & Polling ====================

  function start() {
    const ui = createUiController();
    let lastSignature = '';

    const tick = () => {
      try {
        const ctx = detectBrawlContext();
        const inTraining = hasAnyTrainingUi() || hasOpenBattleScreen();
        if (!ctx && !inTraining) {
          activeTrainingTarget = null;
          activeDemoMediator = null;
        }
        const demoMed = hasOpenDemoBattle() ? getOpenDemoMediator() : null;
        const hasDemoAtk = demoMed ? hasDemoSavedAttackTeam(demoMed) : false;
        const sig = ctx
          ? `${ctx.screenKind}|${(ctx.targets ?? []).map(t => t.key).join(';')}|${Boolean(loadSavedAttack(ctx.targets?.[0]?.isHero !== false))}`
          : `NONE|${Boolean(activeTrainingTarget)}|${hasOpenDefenseEditor()}|${hasOpenAttackEditor()}|${hasOpenDemoBattle()}|${hasDemoAtk}|${hasOpenBattleScreen()}`;
        if (sig !== lastSignature) {
          lastSignature = sig;
          ui.render(ctx);
        }
      } catch (err) {
        warn('POLL_ERROR', err);
      }
    };

    tick();
    window.setInterval(tick, POLL_MS);

    window.HWBrawlTrainingHelper = Object.freeze({
      version: VERSION,
      refresh: () => { lastSignature = ''; tick(); },
      inspect: () => detectBrawlContext(),
      getLastPatronResult: () => lastPatronDebugResult,
    });

    log(`Loaded v${VERSION}`);
  }

  if (document.body) start();
  else window.addEventListener('DOMContentLoaded', start, { once: true });
})();