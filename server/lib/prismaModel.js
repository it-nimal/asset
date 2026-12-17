import { Prisma } from '@prisma/client';
import { prisma } from '../config/db.js';

const dmmfModels = new Map(
  (Prisma.dmmf?.datamodel?.models || []).map((m) => [m.name, m])
);

const SENSITIVE_HIDDEN = Symbol('hiddenFields');

/**
 * Check if a string contains regex metacharacters beyond basic anchors
 */
function hasRegexMeta(str) {
  return /[\\^$.*+?()[\]{}|]/.test(str);
}

/**
 * Unescape simple escaped characters like \/ or \. if there are no true regex operators
 */
function parseRegexCondition(rawPattern, rawFlags = '') {
  let pattern = '';
  let flags = rawFlags || '';

  if (rawPattern instanceof RegExp) {
    pattern = rawPattern.source;
    flags = rawPattern.flags || flags;
  } else {
    pattern = String(rawPattern ?? '');
  }

  const isInsensitive = flags.includes('i');
  const mode = isInsensitive ? 'insensitive' : 'default';

  // Handle alternation of exact anchors like ^foo$|^bar$
  if (pattern.includes('|')) {
    const parts = pattern.split('|');
    const exactParts = [];
    let allExact = true;
    for (const part of parts) {
      if (part.startsWith('^') && part.endsWith('$')) {
        const inner = part.slice(1, -1);
        if (!hasRegexMeta(inner)) {
          exactParts.push(inner);
          continue;
        }
      }
      allExact = false;
      break;
    }
    if (allExact && exactParts.length > 0) {
      return {
        type: 'or_exact',
        values: exactParts,
        mode,
      };
    }
  }

  // Exact match: ^literal$
  if (pattern.startsWith('^') && pattern.endsWith('$')) {
    const inner = pattern.slice(1, -1);
    if (!hasRegexMeta(inner)) {
      return {
        type: 'prisma',
        condition: { equals: inner, mode },
      };
    }
    // Check if there's a literal prefix like ^VIT-\d+$
    const prefixMatch = inner.match(/^([A-Za-z0-9_-]+)/);
    return {
      type: 'js_regex',
      prismaHint: prefixMatch ? { startsWith: prefixMatch[1], mode } : null,
      regex: new RegExp(pattern, flags),
    };
  }

  // Prefix match: ^literal
  if (pattern.startsWith('^') && !pattern.endsWith('$')) {
    const inner = pattern.slice(1);
    if (!hasRegexMeta(inner)) {
      return {
        type: 'prisma',
        condition: { startsWith: inner, mode },
      };
    }
  }

  // Literal substring search (e.g. search queries from UI)
  if (!hasRegexMeta(pattern)) {
    return {
      type: 'prisma',
      condition: { contains: pattern, mode },
    };
  }

  // Literal search with dots/slashes/hyphens (like IP address "192.168" or tag "AST-VIT") without regex quantifiers
  if (!/[\\^*+?()[\]{}|]/.test(pattern)) {
    return {
      type: 'prisma',
      condition: { contains: pattern, mode },
    };
  }

  return {
    type: 'js_regex',
    prismaHint: null,
    regex: new RegExp(pattern, flags),
  };
}

function getFieldMeta(modelName) {
  const dmmf = dmmfModels.get(modelName);
  const fieldMap = new Map();
  if (dmmf) {
    for (const f of dmmf.fields) {
      fieldMap.set(f.name, f);
    }
  }
  return fieldMap;
}

function coerceFieldValue(val, fieldMeta, isCreate = false) {
  if (!fieldMeta) return val;
  if (val === undefined) return undefined;

  if (fieldMeta.type === 'DateTime') {
    if (val === null || val === '') {
      return fieldMeta.isRequired ? (isCreate ? new Date() : undefined) : null;
    }
    const d = val instanceof Date ? val : new Date(val);
    if (isNaN(d.getTime())) {
      return fieldMeta.isRequired ? (isCreate ? new Date() : undefined) : null;
    }
    return d;
  }

  if (fieldMeta.type === 'Int') {
    if (val === null || val === '') {
      return fieldMeta.isRequired ? 0 : null;
    }
    const n = parseInt(val, 10);
    return isNaN(n) ? (fieldMeta.isRequired ? 0 : null) : n;
  }

  if (fieldMeta.type === 'Float') {
    if (val === null || val === '') {
      return fieldMeta.isRequired ? 0 : null;
    }
    const n = Number(val);
    return isNaN(n) ? (fieldMeta.isRequired ? 0 : null) : n;
  }

  if (fieldMeta.type === 'Boolean') {
    if (val === null || val === '') return fieldMeta.isRequired ? false : null;
    if (typeof val === 'string') return val.toLowerCase() === 'true';
    return Boolean(val);
  }

  if (fieldMeta.type === 'String') {
    if (val === null) {
      if (fieldMeta.isRequired) {
        return typeof fieldMeta.default === 'string' ? fieldMeta.default : '';
      }
      return null;
    }
    if (typeof val === 'object') {
      return String(val);
    }
    return String(val);
  }

  if (fieldMeta.type === 'Json') {
    if (val === null) {
      if (fieldMeta.isRequired) {
        return fieldMeta.default === '[]' ? [] : {};
      }
      return Prisma.JsonNull;
    }
    if (val instanceof Map) {
      return Object.fromEntries(val);
    }
    // Clean undefined inside objects/arrays for Postgres JSONB
    return JSON.parse(JSON.stringify(val));
  }

  return val;
}

function normalizeSort(sortSpec) {
  if (!sortSpec) return undefined;
  if (typeof sortSpec === 'string') {
    const parts = sortSpec.trim().split(/\s+/);
    return parts.map((p) => {
      const desc = p.startsWith('-');
      const rawKey = desc ? p.slice(1) : p;
      const key = rawKey === '_id' ? 'id' : rawKey;
      return { [key]: desc ? 'desc' : 'asc' };
    });
  }
  if (typeof sortSpec === 'object') {
    const out = [];
    for (const [k, dir] of Object.entries(sortSpec)) {
      const key = k === '_id' ? 'id' : k;
      const order = dir === -1 || dir === 'desc' || dir === 'DESC' ? 'desc' : 'asc';
      out.push({ [key]: order });
    }
    return out.length > 0 ? out : undefined;
  }
  return undefined;
}

function parseSelect(selectSpec) {
  if (!selectSpec) return null;
  const exclude = new Set();
  const include = new Set();

  if (typeof selectSpec === 'string') {
    const tokens = selectSpec.trim().split(/\s+/).filter(Boolean);
    for (const t of tokens) {
      if (t.startsWith('-')) {
        exclude.add(t.slice(1));
      } else {
        include.add(t.replace(/^\+/, ''));
      }
    }
  } else if (typeof selectSpec === 'object') {
    for (const [k, v] of Object.entries(selectSpec)) {
      if (v === 0 || v === false) exclude.add(k);
      else if (v === 1 || v === true) include.add(k);
    }
  }

  return { exclude, include };
}

/**
 * Translate a Mongoose-style filter into { where, postFilter }
 */
function translateFilter(filter, fieldMap, supportsExtraFields = false) {
  if (!filter || typeof filter !== 'object' || Object.keys(filter).length === 0) {
    return { where: {}, postFilter: null };
  }

  const andClauses = [];
  const postPredicates = [];

  for (const [rawKey, rawVal] of Object.entries(filter)) {
    if (rawVal === undefined) continue;

    if (rawKey === '$and' && Array.isArray(rawVal)) {
      for (const sub of rawVal) {
        const res = translateFilter(sub, fieldMap, supportsExtraFields);
        if (Object.keys(res.where).length > 0) andClauses.push(res.where);
        if (res.postFilter) postPredicates.push(res.postFilter);
      }
      continue;
    }

    if (rawKey === '$or' && Array.isArray(rawVal)) {
      const orPrisma = [];
      const orPost = [];
      let needsPostOr = false;

      for (const sub of rawVal) {
        if (!sub || typeof sub !== 'object') continue;
        const res = translateFilter(sub, fieldMap, supportsExtraFields);
        if (res.postFilter) {
          needsPostOr = true;
          orPost.push({ where: res.where, postFilter: res.postFilter, raw: sub });
        } else if (Object.keys(res.where).length > 0) {
          orPrisma.push(res.where);
        }
      }

      if (needsPostOr) {
        // Fallback: evaluate whole OR in JS if any branch uses complex JS regex
        postPredicates.push((doc) =>
          rawVal.some((sub) => matchDocInMemory(doc, sub))
        );
      } else if (orPrisma.length > 0) {
        andClauses.push({ OR: orPrisma });
      }
      continue;
    }

    const key = rawKey === '_id' ? 'id' : rawKey;
    const fMeta = fieldMap.get(key);

    if (!fMeta) {
      if (supportsExtraFields) {
        // Match against flattened extraFields in memory
        postPredicates.push((doc) => matchDocInMemory(doc, { [rawKey]: rawVal }));
      }
      continue;
    }

    // Handle null equality on primary key id (never matches)
    if (key === 'id' && rawVal === null) {
      andClauses.push({ id: '__NEVER_MATCH__' });
      continue;
    }

    if (rawVal instanceof RegExp) {
      const parsed = parseRegexCondition(rawVal);
      if (parsed.type === 'prisma') {
        andClauses.push({ [key]: parsed.condition });
      } else if (parsed.type === 'or_exact') {
        andClauses.push({
          OR: parsed.values.map((v) => ({ [key]: { equals: v, mode: parsed.mode } })),
        });
      } else {
        if (parsed.prismaHint) andClauses.push({ [key]: parsed.prismaHint });
        postPredicates.push((doc) => parsed.regex.test(String(doc[key] ?? '')));
      }
      continue;
    }

    if (rawVal !== null && typeof rawVal === 'object' && !(rawVal instanceof Date) && !Array.isArray(rawVal)) {
      const ops = rawVal;
      if ('$regex' in ops) {
        const parsed = parseRegexCondition(ops.$regex, ops.$options || '');
        if (parsed.type === 'prisma') {
          andClauses.push({ [key]: parsed.condition });
        } else if (parsed.type === 'or_exact') {
          andClauses.push({
            OR: parsed.values.map((v) => ({ [key]: { equals: v, mode: parsed.mode } })),
          });
        } else {
          if (parsed.prismaHint) andClauses.push({ [key]: parsed.prismaHint });
          postPredicates.push((doc) => parsed.regex.test(String(doc[key] ?? '')));
        }
        continue;
      }

      const prismaFieldOps = {};
      let handledSpecial = false;

      if ('$in' in ops && Array.isArray(ops.$in)) {
        const nonNulls = ops.$in.filter((v) => v !== null && v !== undefined).map((v) => String(v));
        const hasNull = ops.$in.includes(null);
        const branchOr = [];
        if (nonNulls.length > 0) branchOr.push({ [key]: { in: fMeta.type === 'Int' ? ops.$in.filter((v) => v !== null).map(Number) : nonNulls } });
        if (hasNull && !fMeta.isRequired) branchOr.push({ [key]: null });
        if (branchOr.length === 1) andClauses.push(branchOr[0]);
        else if (branchOr.length > 1) andClauses.push({ OR: branchOr });
        else andClauses.push({ id: '__NEVER_MATCH__' });
        handledSpecial = true;
      }

      if ('$nin' in ops && Array.isArray(ops.$nin)) {
        const nonNulls = ops.$nin.filter((v) => v !== null && v !== undefined);
        const hasNull = ops.$nin.includes(null);
        if (nonNulls.length > 0) {
          andClauses.push({
            [key]: { notIn: fMeta.type === 'Int' ? nonNulls.map(Number) : nonNulls.map(String) },
          });
        }
        if (hasNull && !fMeta.isRequired) {
          andClauses.push({ [key]: { not: null } });
        }
        handledSpecial = true;
      }

      if ('$ne' in ops) {
        if (ops.$ne === null) {
          if (!fMeta.isRequired) andClauses.push({ [key]: { not: null } });
        } else {
          prismaFieldOps.not = coerceFieldValue(ops.$ne, fMeta, false);
        }
        handledSpecial = true;
      }
      if ('$gt' in ops) prismaFieldOps.gt = coerceFieldValue(ops.$gt, fMeta, false);
      if ('$gte' in ops) prismaFieldOps.gte = coerceFieldValue(ops.$gte, fMeta, false);
      if ('$lt' in ops) prismaFieldOps.lt = coerceFieldValue(ops.$lt, fMeta, false);
      if ('$lte' in ops) prismaFieldOps.lte = coerceFieldValue(ops.$lte, fMeta, false);

      if (Object.keys(prismaFieldOps).length > 0) {
        andClauses.push({ [key]: prismaFieldOps });
      } else if (!handledSpecial) {
        andClauses.push({ [key]: ops });
      }
      continue;
    }

    // Simple equality
    if (rawVal === null) {
      if (!fMeta.isRequired) {
        andClauses.push({ [key]: null });
      } else {
        andClauses.push({ id: '__NEVER_MATCH__' });
      }
    } else {
      andClauses.push({ [key]: coerceFieldValue(rawVal, fMeta, false) });
    }
  }

  const where = andClauses.length === 0 ? {} : andClauses.length === 1 ? andClauses[0] : { AND: andClauses };
  const postFilter =
    postPredicates.length === 0
      ? null
      : (doc) => postPredicates.every((fn) => fn(doc));

  return { where, postFilter };
}

/**
 * In-memory Mongoose filter matcher fallback (used only for complex regex / extraFields branches)
 */
function matchDocInMemory(doc, filter) {
  if (!filter || typeof filter !== 'object') return true;

  for (const [rawKey, rawVal] of Object.entries(filter)) {
    if (rawVal === undefined) continue;
    if (rawKey === '$and' && Array.isArray(rawVal)) {
      if (!rawVal.every((sub) => matchDocInMemory(doc, sub))) return false;
      continue;
    }
    if (rawKey === '$or' && Array.isArray(rawVal)) {
      if (!rawVal.some((sub) => matchDocInMemory(doc, sub))) return false;
      continue;
    }

    const key = rawKey === '_id' ? 'id' : rawKey;
    const val = doc[key];

    if (rawVal instanceof RegExp) {
      if (!rawVal.test(String(val ?? ''))) return false;
      continue;
    }

    if (rawVal !== null && typeof rawVal === 'object' && !(rawVal instanceof Date) && !Array.isArray(rawVal)) {
      if ('$regex' in rawVal) {
        const re = rawVal.$regex instanceof RegExp ? rawVal.$regex : new RegExp(rawVal.$regex, rawVal.$options || '');
        if (!re.test(String(val ?? ''))) return false;
        continue;
      }
      if ('$in' in rawVal && Array.isArray(rawVal.$in)) {
        if (!rawVal.$in.includes(val)) return false;
      }
      if ('$nin' in rawVal && Array.isArray(rawVal.$nin)) {
        if (rawVal.$nin.includes(val)) return false;
      }
      if ('$ne' in rawVal) {
        if (val === rawVal.$ne) return false;
      }
      if ('$gt' in rawVal && !(val > rawVal.$gt)) return false;
      if ('$gte' in rawVal && !(val >= rawVal.$gte)) return false;
      if ('$lt' in rawVal && !(val < rawVal.$lt)) return false;
      if ('$lte' in rawVal && !(val <= rawVal.$lte)) return false;
      continue;
    }

    if (val !== rawVal) return false;
  }
  return true;
}

/**
 * Create a Mongoose-compatible Prisma Model wrapper backed by PostgreSQL
 */
export function createPrismaModel({
  modelName,
  delegateName,
  supportsExtraFields = false,
  preSave = null,
  methods = {},
  populateMap = {},
  defaults = {},
}) {
  const fieldMap = getFieldMeta(modelName);
  const delegate = () => prisma[delegateName];

  function splitInputData(rawObj, isCreate = false) {
    const data = {};
    const extra = {};

    const source = isCreate ? { ...defaults, ...rawObj } : { ...rawObj };

    for (const [rawKey, rawVal] of Object.entries(source)) {
      if (rawKey === '__v' || rawKey === 'extraFields') continue;
      if (rawKey === '_id') {
        if (isCreate && rawVal && typeof rawVal === 'string') {
          data.id = rawVal;
        }
        continue;
      }

      const fMeta = fieldMap.get(rawKey);
      if (fMeta) {
        if (rawKey === 'id' && !isCreate) continue;
        const coerced = coerceFieldValue(rawVal, fMeta, isCreate);
        if (coerced !== undefined) {
          data[rawKey] = coerced;
        }
      } else if (supportsExtraFields && rawVal !== undefined) {
        extra[rawKey] = rawVal;
      }
    }

    if (supportsExtraFields && Object.keys(extra).length > 0) {
      data.extraFields = JSON.parse(JSON.stringify(extra));
    }

    return { data, extra };
  }

  function formatPlainObject(row, selectSpec = null) {
    if (!row) return null;
    const base = { ...row };
    if (supportsExtraFields && base.extraFields && typeof base.extraFields === 'object' && !Array.isArray(base.extraFields)) {
      const extras = { ...base.extraFields };
      delete base.extraFields;
      for (const [k, v] of Object.entries(extras)) {
        if (base[k] === undefined) {
          base[k] = v;
        }
      }
    } else if (supportsExtraFields) {
      delete base.extraFields;
    }

    base._id = base.id;

    // Ensure Json fields have independent clones
    for (const [k, fMeta] of fieldMap.entries()) {
      if (fMeta.type === 'Json' && base[k] !== null && base[k] !== undefined && typeof base[k] === 'object') {
        base[k] = structuredClone(base[k]);
      }
    }

    if (selectSpec) {
      const { exclude, include } = parseSelect(selectSpec);
      if (include.size > 0) {
        const picked = { _id: base._id, id: base.id };
        for (const key of include) {
          if (key in base) picked[key] = base[key];
        }
        return picked;
      }
      if (exclude.size > 0) {
        for (const key of exclude) {
          delete base[key];
        }
      }
    }

    return base;
  }

  class PrismaDocument {
    constructor(data = {}, options = {}) {
      const { isNew = true, selectSpec = null } = options;
      const plain = isNew ? { ...defaults, ...data } : formatPlainObject(data, selectSpec);

      if (isNew && !plain.id && plain._id) {
        plain.id = String(plain._id);
      }
      if (plain.id) {
        plain._id = plain.id;
      }

      Object.defineProperty(this, '_isNew', { value: isNew, writable: true, enumerable: false });
      Object.defineProperty(this, '_selectSpec', { value: selectSpec, writable: true, enumerable: false });
      Object.defineProperty(this, '_originalPassword', {
        value: !isNew && plain.password ? plain.password : null,
        writable: true,
        enumerable: false,
      });

      Object.assign(this, plain);

      // Attach custom instance methods
      for (const [fnName, fn] of Object.entries(methods)) {
        Object.defineProperty(this, fnName, {
          value: fn.bind(this),
          enumerable: false,
          writable: true,
        });
      }
    }

    isModified(field) {
      if (this._isNew) return true;
      if (field === 'password') {
        return this.password !== this._originalPassword;
      }
      return true;
    }

    toObject() {
      const out = {};
      for (const [k, v] of Object.entries(this)) {
        if (typeof v === 'function') continue;
        out[k] = v;
      }
      if (out.id && !out._id) out._id = out.id;
      return out;
    }

    toJSON() {
      return this.toObject();
    }

    async save() {
      if (preSave) {
        await preSave(this, this._isNew);
      }

      const raw = this.toObject();
      if (this._isNew) {
        const { data } = splitInputData(raw, true);
        const created = await delegate().create({ data });
        const fresh = formatPlainObject(created, this._selectSpec);
        Object.assign(this, fresh);
        this._isNew = false;
        this._originalPassword = fresh.password || this._originalPassword;
        return this;
      } else {
        const id = this.id || this._id;
        const { data, extra } = splitInputData(raw, false);
        if (supportsExtraFields) {
          data.extraFields = JSON.parse(JSON.stringify(extra));
        }
        const updated = await delegate().update({
          where: { id },
          data,
        });
        const fresh = formatPlainObject(updated, this._selectSpec);
        Object.assign(this, fresh);
        this._originalPassword = fresh.password || this._originalPassword;
        return this;
      }
    }
  }

  function wrapRow(row, selectSpec = null, useLean = false) {
    if (!row) return null;
    if (useLean) {
      return formatPlainObject(row, selectSpec);
    }
    return new PrismaDocument(row, { isNew: false, selectSpec });
  }

  async function applyPopulations(docs, populations) {
    if (!populations.length || !docs.length) return docs;

    for (const { path: popPath, select: popSelect } of populations) {
      const popCfg = populateMap[popPath];
      if (!popCfg) continue;

      const targetDelegate = prisma[popCfg.delegateName];
      if (!targetDelegate) continue;

      const idsToFetch = new Set();
      for (const d of docs) {
        const val = d[popPath];
        if (popCfg.isArray && Array.isArray(val)) {
          val.forEach((id) => {
            if (typeof id === 'string') idsToFetch.add(id);
            else if (id && id.id) idsToFetch.add(id.id);
          });
        } else if (typeof val === 'string' && val) {
          idsToFetch.add(val);
        }
      }

      if (idsToFetch.size === 0) continue;

      const targetRows = await targetDelegate.findMany({
        where: { id: { in: Array.from(idsToFetch) } },
      });

      const targetMap = new Map();
      for (const r of targetRows) {
        const obj = { ...r, _id: r.id };
        if (popSelect) {
          const { include, exclude } = parseSelect(popSelect);
          if (include.size > 0) {
            const picked = { _id: r.id, id: r.id };
            for (const f of include) {
              if (f in obj) picked[f] = obj[f];
            }
            targetMap.set(r.id, picked);
            continue;
          }
          if (exclude.size > 0) {
            for (const f of exclude) delete obj[f];
          }
        }
        targetMap.set(r.id, obj);
      }

      for (const d of docs) {
        const val = d[popPath];
        if (popCfg.isArray && Array.isArray(val)) {
          d[popPath] = val.map((id) => targetMap.get(typeof id === 'string' ? id : id?.id) || id).filter(Boolean);
        } else if (typeof val === 'string') {
          d[popPath] = targetMap.get(val) || null;
        }
      }
    }

    return docs;
  }

  class QueryBuilder {
    constructor({ isSingle = false, filter = {}, projection = null }) {
      this._isSingle = isSingle;
      this._filter = filter;
      this._selectSpec = projection;
      this._sortSpec = null;
      this._skip = undefined;
      this._limit = undefined;
      this._lean = false;
      this._populations = [];
    }

    sort(sortSpec) {
      this._sortSpec = sortSpec;
      return this;
    }

    skip(n) {
      this._skip = Number(n) || 0;
      return this;
    }

    limit(n) {
      this._limit = Number(n);
      return this;
    }

    select(selectSpec) {
      this._selectSpec = selectSpec;
      return this;
    }

    lean() {
      this._lean = true;
      return this;
    }

    populate(path, select) {
      this._populations.push({ path, select });
      return this;
    }

    async exec() {
      const { where, postFilter } = translateFilter(this._filter, fieldMap, supportsExtraFields);
      const orderBy = normalizeSort(this._sortSpec);

      let rows;
      if (postFilter) {
        rows = await delegate().findMany({
          where,
          orderBy,
        });
        let wrappedAll = rows.map((r) => wrapRow(r, null, true));
        wrappedAll = wrappedAll.filter(postFilter);

        if (this._isSingle) {
          const match = wrappedAll[0];
          if (!match) return null;
          const doc = wrapRow(match, this._selectSpec, this._lean);
          await applyPopulations([doc], this._populations);
          return doc;
        }

        const start = this._skip || 0;
        const end = this._limit !== undefined ? start + this._limit : undefined;
        const sliced = wrappedAll.slice(start, end);
        const docs = sliced.map((r) => wrapRow(r, this._selectSpec, this._lean));
        await applyPopulations(docs, this._populations);
        return docs;
      }

      if (this._isSingle) {
        const row = await delegate().findFirst({
          where,
          orderBy,
        });
        if (!row) return null;
        const doc = wrapRow(row, this._selectSpec, this._lean);
        await applyPopulations([doc], this._populations);
        return doc;
      }

      const queryArgs = { where };
      if (orderBy) queryArgs.orderBy = orderBy;
      if (this._skip !== undefined && this._skip > 0) queryArgs.skip = this._skip;
      if (this._limit !== undefined && this._limit > 0) queryArgs.take = this._limit;

      rows = await delegate().findMany(queryArgs);
      const docs = rows.map((r) => wrapRow(r, this._selectSpec, this._lean));
      await applyPopulations(docs, this._populations);
      return docs;
    }

    then(resolve, reject) {
      return this.exec().then(resolve, reject);
    }

    catch(reject) {
      return this.exec().catch(reject);
    }

    finally(cb) {
      return this.exec().finally(cb);
    }
  }

  async function applyUpdateToExisting(existingRow, updateObj) {
    const currentWrapped = formatPlainObject(existingRow);
    const nextRaw = { ...currentWrapped };

    const applyOps = (obj) => {
      for (const [k, v] of Object.entries(obj)) {
        if (k === '_id' || k === 'id') continue;
        nextRaw[k] = v;
      }
    };

    if (updateObj.$set) applyOps(updateObj.$set);
    if (updateObj.$unset) {
      for (const k of Object.keys(updateObj.$unset)) {
        nextRaw[k] = null;
      }
    }
    if (updateObj.$inc) {
      for (const [k, incVal] of Object.entries(updateObj.$inc)) {
        nextRaw[k] = (Number(nextRaw[k]) || 0) + Number(incVal);
      }
    }
    if (updateObj.$push) {
      for (const [k, pushSpec] of Object.entries(updateObj.$push)) {
        const currentArr = Array.isArray(nextRaw[k]) ? [...nextRaw[k]] : [];
        if (pushSpec && typeof pushSpec === 'object' && Array.isArray(pushSpec.$each)) {
          if (pushSpec.$position === 0) {
            currentArr.unshift(...pushSpec.$each);
          } else {
            currentArr.push(...pushSpec.$each);
          }
        } else {
          currentArr.push(pushSpec);
        }
        nextRaw[k] = currentArr;
      }
    }

    // Also handle root-level direct fields in updateObj (excluding Mongo $-operators)
    for (const [k, v] of Object.entries(updateObj)) {
      if (k.startsWith('$') || k === '_id' || k === 'id') continue;
      nextRaw[k] = v;
    }

    const doc = new PrismaDocument(nextRaw, { isNew: false });
    await doc.save();
    return doc;
  }

  // Static methods on Model class
  PrismaDocument.find = (filter = {}, projection = null) =>
    new QueryBuilder({ isSingle: false, filter, projection });

  PrismaDocument.findOne = (filter = {}, projection = null) =>
    new QueryBuilder({ isSingle: true, filter, projection });

  PrismaDocument.findById = (id, projection = null) => {
    if (!id || typeof id !== 'string') {
      return new QueryBuilder({ isSingle: true, filter: { id: '__NEVER_MATCH__' }, projection });
    }
    return new QueryBuilder({ isSingle: true, filter: { id: String(id) }, projection });
  };

  PrismaDocument.countDocuments = async (filter = {}) => {
    const { where, postFilter } = translateFilter(filter, fieldMap, supportsExtraFields);
    if (!postFilter) {
      return delegate().count({ where });
    }
    const rows = await delegate().findMany({ where });
    return rows.map((r) => wrapRow(r, null, true)).filter(postFilter).length;
  };

  PrismaDocument.create = async (input) => {
    if (Array.isArray(input)) {
      const created = [];
      for (const item of input) {
        const doc = new PrismaDocument(item, { isNew: true });
        await doc.save();
        created.push(doc);
      }
      return created;
    }
    const doc = new PrismaDocument(input, { isNew: true });
    await doc.save();
    return doc;
  };

  PrismaDocument.insertMany = async (items = [], options = {}) => {
    const inserted = [];
    for (const item of items) {
      try {
        const doc = new PrismaDocument(item, { isNew: true });
        await doc.save();
        inserted.push(doc);
      } catch (err) {
        if (options?.ordered !== false) throw err;
      }
    }
    return inserted;
  };

  PrismaDocument.findByIdAndUpdate = async (id, update = {}, options = {}) => {
    if (!id) return null;
    const existing = await delegate().findUnique({ where: { id: String(id) } });
    if (!existing) {
      if (options?.upsert) {
        const created = await PrismaDocument.create({
          ...(update.$setOnInsert || {}),
          ...(update.$set || {}),
          ...Object.fromEntries(Object.entries(update).filter(([k]) => !k.startsWith('$'))),
        });
        return created;
      }
      return null;
    }
    const updated = await applyUpdateToExisting(existing, update);
    return options?.new === false ? wrapRow(existing) : updated;
  };

  PrismaDocument.findOneAndUpdate = async (filter = {}, update = {}, options = {}) => {
    const { where } = translateFilter(filter, fieldMap, supportsExtraFields);
    const existing = await delegate().findFirst({ where });
    if (!existing) {
      if (options?.upsert) {
        const seedData = {};
        for (const [k, v] of Object.entries(filter)) {
          if (!k.startsWith('$') && v !== null && typeof v !== 'object') {
            seedData[k === '_id' ? 'id' : k] = v;
          }
        }
        const created = await PrismaDocument.create({
          ...seedData,
          ...(update.$setOnInsert || {}),
          ...(update.$set || {}),
          ...Object.fromEntries(Object.entries(update).filter(([k]) => !k.startsWith('$'))),
        });
        return created;
      }
      return null;
    }
    const updated = await applyUpdateToExisting(existing, update);
    return options?.new === false ? wrapRow(existing) : updated;
  };

  PrismaDocument.findByIdAndDelete = async (id) => {
    if (!id) return null;
    const existing = await delegate().findUnique({ where: { id: String(id) } });
    if (!existing) return null;
    await delegate().delete({ where: { id: String(id) } });
    return wrapRow(existing);
  };

  PrismaDocument.findOneAndDelete = async (filter = {}) => {
    const { where } = translateFilter(filter, fieldMap, supportsExtraFields);
    const existing = await delegate().findFirst({ where });
    if (!existing) return null;
    await delegate().delete({ where: { id: existing.id } });
    return wrapRow(existing);
  };

  PrismaDocument.updateMany = async (filter = {}, update = {}) => {
    const { where, postFilter } = translateFilter(filter, fieldMap, supportsExtraFields);
    const setObj = {
      ...(update.$set || {}),
      ...Object.fromEntries(Object.entries(update).filter(([k]) => !k.startsWith('$'))),
    };
    const { data } = splitInputData(setObj, false);

    if (!postFilter && !update.$push && !update.$inc && !update.$unset && !supportsExtraFields) {
      const res = await delegate().updateMany({ where, data });
      return { modifiedCount: res.count, matchedCount: res.count };
    }

    const rows = await delegate().findMany({ where });
    const filtered = postFilter ? rows.filter((r) => postFilter(formatPlainObject(r))) : rows;
    let count = 0;
    for (const r of filtered) {
      await applyUpdateToExisting(r, update);
      count++;
    }
    return { modifiedCount: count, matchedCount: count };
  };

  PrismaDocument.deleteMany = async (filter = {}) => {
    const { where, postFilter } = translateFilter(filter, fieldMap, supportsExtraFields);
    if (!postFilter) {
      const res = await delegate().deleteMany({ where });
      return { deletedCount: res.count };
    }
    const rows = await delegate().findMany({ where });
    const filtered = rows.filter((r) => postFilter(formatPlainObject(r)));
    let count = 0;
    for (const r of filtered) {
      await delegate().delete({ where: { id: r.id } });
      count++;
    }
    return { deletedCount: count };
  };

  PrismaDocument.bulkWrite = async (ops = []) => {
    let modifiedCount = 0;
    for (const op of ops) {
      if (op.updateOne) {
        const { filter, update } = op.updateOne;
        await PrismaDocument.findOneAndUpdate(filter, update);
        modifiedCount++;
      } else if (op.insertOne) {
        await PrismaDocument.create(op.insertOne.document);
        modifiedCount++;
      } else if (op.deleteOne) {
        await PrismaDocument.findOneAndDelete(op.deleteOne.filter);
        modifiedCount++;
      }
    }
    return { modifiedCount };
  };

  PrismaDocument.aggregate = async (pipeline = []) => {
    let docs = await PrismaDocument.find({}).lean();
    for (const stage of pipeline) {
      if (stage.$match) {
        docs = docs.filter((d) => matchDocInMemory(d, stage.$match));
      } else if (stage.$group) {
        const groupIdExpr = stage.$group._id;
        const groupKey = typeof groupIdExpr === 'string' && groupIdExpr.startsWith('$') ? groupIdExpr.slice(1) : null;
        const buckets = new Map();
        for (const d of docs) {
          const k = groupKey ? d[groupKey] : null;
          if (!buckets.has(k)) {
            const init = { _id: k };
            for (const [aggField, aggOp] of Object.entries(stage.$group)) {
              if (aggField !== '_id') init[aggField] = 0;
            }
            buckets.set(k, init);
          }
          const b = buckets.get(k);
          for (const [aggField, aggOp] of Object.entries(stage.$group)) {
            if (aggField === '_id') continue;
            if (aggOp && aggOp.$sum !== undefined) {
              if (typeof aggOp.$sum === 'number') b[aggField] += aggOp.$sum;
              else if (typeof aggOp.$sum === 'string' && aggOp.$sum.startsWith('$')) {
                b[aggField] += Number(d[aggOp.$sum.slice(1)]) || 0;
              }
            }
          }
        }
        docs = Array.from(buckets.values());
      } else if (stage.$sort) {
        const [[sk, sdir]] = Object.entries(stage.$sort);
        docs.sort((a, b) => (a[sk] > b[sk] ? 1 : a[sk] < b[sk] ? -1 : 0) * (sdir === -1 ? -1 : 1));
      }
    }
    return docs;
  };

  return PrismaDocument;
}

export default createPrismaModel;
