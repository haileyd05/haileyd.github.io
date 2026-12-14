import { i as __toESM, n as __exportAll, t as __commonJSMin } from "./rolldown-runtime_BuRBZLzk.mjs";
import path from "node:path";
import fs from "node:fs/promises";
import fs$1 from "fs/promises";
import path$1 from "path";
import { t as require_react } from "./react_Y4ne3lO0.mjs";
import { createHash } from "crypto";
import { randomBytes, webcrypto } from "node:crypto";
import { r as setOnSetGetEnv, t as getEnv$1 } from "./runtime_CbHAOOc6.mjs";
// node_modules/superstruct/dist/index.mjs
var import_dist = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.parseCookie = parseCookie;
	exports.parse = parseCookie;
	exports.stringifyCookie = stringifyCookie;
	exports.stringifySetCookie = stringifySetCookie;
	exports.serialize = stringifySetCookie;
	exports.parseSetCookie = parseSetCookie;
	exports.stringifySetCookie = stringifySetCookie;
	exports.serialize = stringifySetCookie;
	/**
	* RegExp to match cookie-name in RFC 6265 sec 4.1.1
	* This refers out to the obsoleted definition of token in RFC 2616 sec 2.2
	* which has been replaced by the token definition in RFC 7230 appendix B.
	*
	* cookie-name       = token
	* token             = 1*tchar
	* tchar             = "!" / "#" / "$" / "%" / "&" / "'" /
	*                     "*" / "+" / "-" / "." / "^" / "_" /
	*                     "`" / "|" / "~" / DIGIT / ALPHA
	*
	* Note: Allowing more characters - https://github.com/jshttp/cookie/issues/191
	* Allow same range as cookie value, except `=`, which delimits end of name.
	*/
	var cookieNameRegExp = /^[\u0021-\u003A\u003C\u003E-\u007E]+$/;
	/**
	* RegExp to match cookie-value in RFC 6265 sec 4.1.1
	*
	* cookie-value      = *cookie-octet / ( DQUOTE *cookie-octet DQUOTE )
	* cookie-octet      = %x21 / %x23-2B / %x2D-3A / %x3C-5B / %x5D-7E
	*                     ; US-ASCII characters excluding CTLs,
	*                     ; whitespace DQUOTE, comma, semicolon,
	*                     ; and backslash
	*
	* Allowing more characters: https://github.com/jshttp/cookie/issues/191
	* Comma, backslash, and DQUOTE are not part of the parsing algorithm.
	*/
	var cookieValueRegExp = /^[\u0021-\u003A\u003C-\u007E]*$/;
	/**
	* RegExp to match domain-value in RFC 6265 sec 4.1.1
	*
	* domain-value      = <subdomain>
	*                     ; defined in [RFC1034], Section 3.5, as
	*                     ; enhanced by [RFC1123], Section 2.1
	* <subdomain>       = <label> | <subdomain> "." <label>
	* <label>           = <let-dig> [ [ <ldh-str> ] <let-dig> ]
	*                     Labels must be 63 characters or less.
	*                     'let-dig' not 'letter' in the first char, per RFC1123
	* <ldh-str>         = <let-dig-hyp> | <let-dig-hyp> <ldh-str>
	* <let-dig-hyp>     = <let-dig> | "-"
	* <let-dig>         = <letter> | <digit>
	* <letter>          = any one of the 52 alphabetic characters A through Z in
	*                     upper case and a through z in lower case
	* <digit>           = any one of the ten digits 0 through 9
	*
	* Keep support for leading dot: https://github.com/jshttp/cookie/issues/173
	*
	* > (Note that a leading %x2E ("."), if present, is ignored even though that
	* character is not permitted, but a trailing %x2E ("."), if present, will
	* cause the user agent to ignore the attribute.)
	*/
	var domainValueRegExp = /^([.]?[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i;
	/**
	* RegExp to match path-value in RFC 6265 sec 4.1.1
	*
	* path-value        = <any CHAR except CTLs or ";">
	* CHAR              = %x01-7F
	*                     ; defined in RFC 5234 appendix B.1
	*/
	var pathValueRegExp = /^[\u0020-\u003A\u003D-\u007E]*$/;
	/**
	* RegExp to match max-age-value in RFC 6265 sec 5.6.2
	*/
	var maxAgeRegExp = /^-?\d+$/;
	var __toString = Object.prototype.toString;
	var NullObject = /* @__PURE__ */ (() => {
		const C = function() {};
		C.prototype = Object.create(null);
		return C;
	})();
	/**
	* Parse a `Cookie` header.
	*
	* Parse the given cookie header string into an object
	* The object has the various cookies as keys(names) => values
	*/
	function parseCookie(str, options) {
		const obj = new NullObject();
		const len = str.length;
		if (len < 2) return obj;
		const dec = options?.decode || decode;
		let index = 0;
		do {
			const eqIdx = eqIndex(str, index, len);
			if (eqIdx === -1) break;
			const endIdx = endIndex(str, index, len);
			if (eqIdx > endIdx) {
				index = str.lastIndexOf(";", eqIdx - 1) + 1;
				continue;
			}
			const key = valueSlice(str, index, eqIdx);
			if (obj[key] === void 0) obj[key] = dec(valueSlice(str, eqIdx + 1, endIdx));
			index = endIdx + 1;
		} while (index < len);
		return obj;
	}
	/**
	* Stringifies an object into an HTTP `Cookie` header.
	*/
	function stringifyCookie(cookie, options) {
		const enc = options?.encode || encodeURIComponent;
		const cookieStrings = [];
		for (const name of Object.keys(cookie)) {
			const val = cookie[name];
			if (val === void 0) continue;
			if (!cookieNameRegExp.test(name)) throw new TypeError(`cookie name is invalid: ${name}`);
			const value = enc(val);
			if (!cookieValueRegExp.test(value)) throw new TypeError(`cookie val is invalid: ${val}`);
			cookieStrings.push(`${name}=${value}`);
		}
		return cookieStrings.join("; ");
	}
	function stringifySetCookie(_name, _val, _opts) {
		const cookie = typeof _name === "object" ? _name : {
			..._opts,
			name: _name,
			value: String(_val)
		};
		const enc = (typeof _val === "object" ? _val : _opts)?.encode || encodeURIComponent;
		if (!cookieNameRegExp.test(cookie.name)) throw new TypeError(`argument name is invalid: ${cookie.name}`);
		const value = cookie.value ? enc(cookie.value) : "";
		if (!cookieValueRegExp.test(value)) throw new TypeError(`argument val is invalid: ${cookie.value}`);
		let str = cookie.name + "=" + value;
		if (cookie.maxAge !== void 0) {
			if (!Number.isInteger(cookie.maxAge)) throw new TypeError(`option maxAge is invalid: ${cookie.maxAge}`);
			str += "; Max-Age=" + cookie.maxAge;
		}
		if (cookie.domain) {
			if (!domainValueRegExp.test(cookie.domain)) throw new TypeError(`option domain is invalid: ${cookie.domain}`);
			str += "; Domain=" + cookie.domain;
		}
		if (cookie.path) {
			if (!pathValueRegExp.test(cookie.path)) throw new TypeError(`option path is invalid: ${cookie.path}`);
			str += "; Path=" + cookie.path;
		}
		if (cookie.expires) {
			if (!isDate(cookie.expires) || !Number.isFinite(cookie.expires.valueOf())) throw new TypeError(`option expires is invalid: ${cookie.expires}`);
			str += "; Expires=" + cookie.expires.toUTCString();
		}
		if (cookie.httpOnly) str += "; HttpOnly";
		if (cookie.secure) str += "; Secure";
		if (cookie.partitioned) str += "; Partitioned";
		if (cookie.priority) switch (typeof cookie.priority === "string" ? cookie.priority.toLowerCase() : void 0) {
			case "low":
				str += "; Priority=Low";
				break;
			case "medium":
				str += "; Priority=Medium";
				break;
			case "high":
				str += "; Priority=High";
				break;
			default: throw new TypeError(`option priority is invalid: ${cookie.priority}`);
		}
		if (cookie.sameSite) switch (typeof cookie.sameSite === "string" ? cookie.sameSite.toLowerCase() : cookie.sameSite) {
			case true:
			case "strict":
				str += "; SameSite=Strict";
				break;
			case "lax":
				str += "; SameSite=Lax";
				break;
			case "none":
				str += "; SameSite=None";
				break;
			default: throw new TypeError(`option sameSite is invalid: ${cookie.sameSite}`);
		}
		return str;
	}
	/**
	* Deserialize a `Set-Cookie` header into an object.
	*
	* deserialize('foo=bar; httpOnly')
	*   => { name: 'foo', value: 'bar', httpOnly: true }
	*/
	function parseSetCookie(str, options) {
		const dec = options?.decode || decode;
		const len = str.length;
		const endIdx = endIndex(str, 0, len);
		const eqIdx = eqIndex(str, 0, endIdx);
		const setCookie = eqIdx === -1 ? {
			name: "",
			value: dec(valueSlice(str, 0, endIdx))
		} : {
			name: valueSlice(str, 0, eqIdx),
			value: dec(valueSlice(str, eqIdx + 1, endIdx))
		};
		let index = endIdx + 1;
		while (index < len) {
			const endIdx = endIndex(str, index, len);
			const eqIdx = eqIndex(str, index, endIdx);
			const attr = eqIdx === -1 ? valueSlice(str, index, endIdx) : valueSlice(str, index, eqIdx);
			const val = eqIdx === -1 ? void 0 : valueSlice(str, eqIdx + 1, endIdx);
			switch (attr.toLowerCase()) {
				case "httponly":
					setCookie.httpOnly = true;
					break;
				case "secure":
					setCookie.secure = true;
					break;
				case "partitioned":
					setCookie.partitioned = true;
					break;
				case "domain":
					setCookie.domain = val;
					break;
				case "path":
					setCookie.path = val;
					break;
				case "max-age":
					if (val && maxAgeRegExp.test(val)) setCookie.maxAge = Number(val);
					break;
				case "expires":
					if (!val) break;
					const date = new Date(val);
					if (Number.isFinite(date.valueOf())) setCookie.expires = date;
					break;
				case "priority":
					if (!val) break;
					const priority = val.toLowerCase();
					if (priority === "low" || priority === "medium" || priority === "high") setCookie.priority = priority;
					break;
				case "samesite":
					if (!val) break;
					const sameSite = val.toLowerCase();
					if (sameSite === "lax" || sameSite === "strict" || sameSite === "none") setCookie.sameSite = sameSite;
			}
			index = endIdx + 1;
		}
		return setCookie;
	}
	/**
	* Find the `;` character between `min` and `len` in str.
	*/
	function endIndex(str, min, len) {
		const index = str.indexOf(";", min);
		return index === -1 ? len : index;
	}
	/**
	* Find the `=` character between `min` and `max` in str.
	*/
	function eqIndex(str, min, max) {
		const index = str.indexOf("=", min);
		return index < max ? index : -1;
	}
	/**
	* Slice out a value between startPod to max.
	*/
	function valueSlice(str, min, max) {
		let start = min;
		let end = max;
		do {
			const code = str.charCodeAt(start);
			if (code !== 32 && code !== 9) break;
		} while (++start < end);
		while (end > start) {
			const code = str.charCodeAt(end - 1);
			if (code !== 32 && code !== 9) break;
			end--;
		}
		return str.slice(start, end);
	}
	/**
	* URL-decode string value. Optimized to skip native call when no %.
	*/
	function decode(str) {
		if (str.indexOf("%") === -1) return str;
		try {
			return decodeURIComponent(str);
		} catch (e) {
			return str;
		}
	}
	/**
	* Determine if value is a Date.
	*/
	function isDate(val) {
		return __toString.call(val) === "[object Date]";
	}
})))(), 1);
/**
* A `StructFailure` represents a single specific failure in validation.
*/
/**
* `StructError` objects are thrown (or returned) when validation fails.
*
* Validation logic is design to exit early for maximum performance. The error
* represents the first error encountered during validation. For more detail,
* the `error.failures` property is a generator function that can be run to
* continue validation and receive all the failures in the data.
*/
var StructError = class extends TypeError {
	constructor(failure, failures) {
		let cached;
		const { message, explanation, ...rest } = failure;
		const { path } = failure;
		const msg = path.length === 0 ? message : `At path: ${path.join(".")} -- ${message}`;
		super(explanation ?? msg);
		if (explanation != null) this.cause = msg;
		Object.assign(this, rest);
		this.name = this.constructor.name;
		this.failures = () => {
			return cached ?? (cached = [failure, ...failures()]);
		};
	}
};
/**
* Check if a value is an iterator.
*/
function isIterable(x) {
	return isObject(x) && typeof x[Symbol.iterator] === "function";
}
/**
* Check if a value is a plain object.
*/
function isObject(x) {
	return typeof x === "object" && x != null;
}
/**
* Return a value as a printable string.
*/
function print(value) {
	if (typeof value === "symbol") return value.toString();
	return typeof value === "string" ? JSON.stringify(value) : `${value}`;
}
/**
* Shifts (removes and returns) the first value from the `input` iterator.
* Like `Array.prototype.shift()` but for an `Iterator`.
*/
function shiftIterator(input) {
	const { done, value } = input.next();
	return done ? void 0 : value;
}
/**
* Convert a single validation result to a failure.
*/
function toFailure(result, context, struct, value) {
	if (result === true) return;
	else if (result === false) result = {};
	else if (typeof result === "string") result = { message: result };
	const { path, branch } = context;
	const { type } = struct;
	const { refinement, message = `Expected a value of type \`${type}\`${refinement ? ` with refinement \`${refinement}\`` : ""}, but received: \`${print(value)}\`` } = result;
	return {
		value,
		type,
		refinement,
		key: path[path.length - 1],
		path,
		branch,
		...result,
		message
	};
}
/**
* Convert a validation result to an iterable of failures.
*/
function* toFailures(result, context, struct, value) {
	if (!isIterable(result)) result = [result];
	for (const r of result) {
		const failure = toFailure(r, context, struct, value);
		if (failure) yield failure;
	}
}
/**
* Check a value against a struct, traversing deeply into nested values, and
* returning an iterator of failures or success.
*/
function* run(value, struct, options = {}) {
	const { path = [], branch = [value], coerce = false, mask = false } = options;
	const ctx = {
		path,
		branch
	};
	if (coerce) {
		value = struct.coercer(value, ctx);
		if (mask && struct.type !== "type" && isObject(struct.schema) && isObject(value) && !Array.isArray(value)) {
			for (const key in value) if (struct.schema[key] === void 0) delete value[key];
		}
	}
	let status = "valid";
	for (const failure of struct.validator(value, ctx)) {
		failure.explanation = options.message;
		status = "not_valid";
		yield [failure, void 0];
	}
	for (let [k, v, s] of struct.entries(value, ctx)) {
		const ts = run(v, s, {
			path: k === void 0 ? path : [...path, k],
			branch: k === void 0 ? branch : [...branch, v],
			coerce,
			mask,
			message: options.message
		});
		for (const t of ts) if (t[0]) {
			status = t[0].refinement != null ? "not_refined" : "not_valid";
			yield [t[0], void 0];
		} else if (coerce) {
			v = t[1];
			if (k === void 0) value = v;
			else if (value instanceof Map) value.set(k, v);
			else if (value instanceof Set) value.add(v);
			else if (isObject(value)) {
				if (v !== void 0 || k in value) value[k] = v;
			}
		}
	}
	if (status !== "not_valid") for (const failure of struct.refiner(value, ctx)) {
		failure.explanation = options.message;
		status = "not_refined";
		yield [failure, void 0];
	}
	if (status === "valid") yield [void 0, value];
}
/**
* `Struct` objects encapsulate the validation logic for a specific type of
* values. Once constructed, you use the `assert`, `is` or `validate` helpers to
* validate unknown input data against the struct.
*/
var Struct = class {
	constructor(props) {
		const { type, schema, validator, refiner, coercer = (value) => value, entries = function* () {} } = props;
		this.type = type;
		this.schema = schema;
		this.entries = entries;
		this.coercer = coercer;
		if (validator) this.validator = (value, context) => {
			return toFailures(validator(value, context), context, this, value);
		};
		else this.validator = () => [];
		if (refiner) this.refiner = (value, context) => {
			return toFailures(refiner(value, context), context, this, value);
		};
		else this.refiner = () => [];
	}
	/**
	* Assert that a value passes the struct's validation, throwing if it doesn't.
	*/
	assert(value, message) {
		return assert$1(value, this, message);
	}
	/**
	* Create a value with the struct's coercion logic, then validate it.
	*/
	create(value, message) {
		return create(value, this, message);
	}
	/**
	* Check if a value passes the struct's validation.
	*/
	is(value) {
		return is(value, this);
	}
	/**
	* Mask a value, coercing and validating it, but returning only the subset of
	* properties defined by the struct's schema.
	*/
	mask(value, message) {
		return mask(value, this, message);
	}
	/**
	* Validate a value with the struct's validation logic, returning a tuple
	* representing the result.
	*
	* You may optionally pass `true` for the `withCoercion` argument to coerce
	* the value before attempting to validate it. If you do, the result will
	* contain the coerced result when successful.
	*/
	validate(value, options = {}) {
		return validate$1(value, this, options);
	}
};
/**
* Assert that a value passes a struct, throwing if it doesn't.
*/
function assert$1(value, struct, message) {
	const result = validate$1(value, struct, { message });
	if (result[0]) throw result[0];
}
/**
* Create a value with the coercion logic of struct and validate it.
*/
function create(value, struct, message) {
	const result = validate$1(value, struct, {
		coerce: true,
		message
	});
	if (result[0]) throw result[0];
	else return result[1];
}
/**
* Mask a value, returning only the subset of properties defined by a struct.
*/
function mask(value, struct, message) {
	const result = validate$1(value, struct, {
		coerce: true,
		mask: true,
		message
	});
	if (result[0]) throw result[0];
	else return result[1];
}
/**
* Check if a value passes a struct.
*/
function is(value, struct) {
	return !validate$1(value, struct)[0];
}
/**
* Validate a value against a struct, returning an error if invalid, or the
* value (with potential coercion) if valid.
*/
function validate$1(value, struct, options = {}) {
	const tuples = run(value, struct, options);
	const tuple = shiftIterator(tuples);
	if (tuple[0]) return [new StructError(tuple[0], function* () {
		for (const t of tuples) if (t[0]) yield t[0];
	}), void 0];
	else return [void 0, tuple[1]];
}
/**
* Define a new struct type with a custom validation function.
*/
function define(name, validator) {
	return new Struct({
		type: name,
		schema: null,
		validator
	});
}
function array$1(Element) {
	return new Struct({
		type: "array",
		schema: Element,
		*entries(value) {
			if (Element && Array.isArray(value)) for (const [i, v] of value.entries()) yield [
				i,
				v,
				Element
			];
		},
		coercer(value) {
			return Array.isArray(value) ? value.slice() : value;
		},
		validator(value) {
			return Array.isArray(value) || `Expected an array value, but received: ${print(value)}`;
		}
	});
}
/**
* Ensure that a value is an instance of a specific class.
*/
function instance(Class) {
	return define("instance", (value) => {
		return value instanceof Class || `Expected a \`${Class.name}\` instance, but received: ${print(value)}`;
	});
}
function literal(constant) {
	const description = print(constant);
	const t = typeof constant;
	return new Struct({
		type: "literal",
		schema: t === "string" || t === "number" || t === "boolean" ? constant : null,
		validator(value) {
			return value === constant || `Expected the literal \`${description}\`, but received: ${print(value)}`;
		}
	});
}
/**
* Ensure that no value ever passes validation.
*/
function never() {
	return define("never", () => false);
}
/**
* Ensure that a value is a number.
*/
function number$1() {
	return define("number", (value) => {
		return typeof value === "number" && !isNaN(value) || `Expected a number, but received: ${print(value)}`;
	});
}
function object$1(schema) {
	const knowns = schema ? Object.keys(schema) : [];
	const Never = never();
	return new Struct({
		type: "object",
		schema: schema ? schema : null,
		*entries(value) {
			if (schema && isObject(value)) {
				const unknowns = new Set(Object.keys(value));
				for (const key of knowns) {
					unknowns.delete(key);
					yield [
						key,
						value[key],
						schema[key]
					];
				}
				for (const key of unknowns) yield [
					key,
					value[key],
					Never
				];
			}
		},
		validator(value) {
			return isObject(value) || `Expected an object, but received: ${print(value)}`;
		},
		coercer(value) {
			return isObject(value) ? { ...value } : value;
		}
	});
}
/**
* Ensure that a value is a string.
*/
function string() {
	return define("string", (value) => {
		return typeof value === "string" || `Expected a string, but received: ${print(value)}`;
	});
}
/**
* Ensure that a value has a set of known properties of specific types.
*
* Note: Unrecognized properties are allowed and untouched. This is similar to
* how TypeScript's structural typing works.
*/
function type(schema) {
	const keys = Object.keys(schema);
	return new Struct({
		type: "type",
		schema,
		*entries(value) {
			if (isObject(value)) for (const k of keys) yield [
				k,
				value[k],
				schema[k]
			];
		},
		validator(value) {
			return isObject(value) || `Expected an object, but received: ${print(value)}`;
		},
		coercer(value) {
			return isObject(value) ? { ...value } : value;
		}
	});
}
/**
* Augment a `Struct` to add an additional coercion step to its input.
*
* This allows you to transform input data before validating it, to increase the
* likelihood that it passes validation—for example for default values, parsing
* different formats, etc.
*
* Note: You must use `create(value, Struct)` on the value to have the coercion
* take effect! Using simply `assert()` or `is()` will not use coercion.
*/
function coerce(struct, condition, coercer) {
	return new Struct({
		...struct,
		coercer: (value, ctx) => {
			return is(value, condition) ? struct.coercer(coercer(value, ctx), ctx) : struct.coercer(value, ctx);
		}
	});
}
/**
* Augment a `Struct` to add an additional refinement to the validation.
*
* The refiner function is guaranteed to receive a value of the struct's type,
* because the struct's existing validation will already have passed. This
* allows you to layer additional validation on top of existing structs.
*/
function refine(struct, name, refiner) {
	return new Struct({
		...struct,
		*refiner(value, ctx) {
			yield* struct.refiner(value, ctx);
			const failures = toFailures(refiner(value, ctx), ctx, struct, value);
			for (const failure of failures) yield {
				...failure,
				refinement: name
			};
		}
	});
}
// node_modules/@keystatic/core/node_modules/@markdoc/markdoc/dist/index.mjs
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __markAsModule = (target) => __defProp(target, "__esModule", { value: true });
var __commonJS = (cb, mod) => function __require() {
	return mod || (0, cb[Object.keys(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
	__markAsModule(target);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
};
var __reExport = (target, module, desc) => {
	if (module && typeof module === "object" || typeof module === "function") {
		for (let key of __getOwnPropNames(module)) if (!__hasOwnProp.call(target, key) && key !== "default") __defProp(target, key, {
			get: () => module[key],
			enumerable: !(desc = __getOwnPropDesc(module, key)) || desc.enumerable
		});
	}
	return target;
};
var __toModule = (module) => {
	return __reExport(__markAsModule(__defProp(module != null ? __create(__getProtoOf(module)) : {}, "default", module && module.__esModule && "default" in module ? {
		get: () => module.default,
		enumerable: true
	} : {
		value: module,
		enumerable: true
	})), module);
};
var require_tag = __commonJS({ "src/grammar/tag.js"(exports, module) {
	"use strict";
	function peg$subclass(child, parent) {
		function C() {
			this.constructor = child;
		}
		C.prototype = parent.prototype;
		child.prototype = new C();
	}
	function peg$SyntaxError(message, expected, found, location) {
		this.message = message;
		this.expected = expected;
		this.found = found;
		this.location = location;
		this.name = "SyntaxError";
		if (typeof Error.captureStackTrace === "function") Error.captureStackTrace(this, peg$SyntaxError);
	}
	peg$subclass(peg$SyntaxError, Error);
	peg$SyntaxError.buildMessage = function(expected, found, location) {
		var DESCRIBE_EXPECTATION_FNS = {
			literal: function(expectation) {
				return "\"" + literalEscape(expectation.text) + "\"";
			},
			class: function(expectation) {
				var escapedParts = expectation.parts.map(function(part) {
					return Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part);
				});
				return "[" + (expectation.inverted ? "^" : "") + escapedParts + "]";
			},
			any: function() {
				return "any character";
			},
			end: function() {
				return "end of input";
			},
			other: function(expectation) {
				return expectation.description;
			},
			not: function(expectation) {
				return "not " + describeExpectation(expectation.expected);
			}
		};
		function hex(ch) {
			return ch.charCodeAt(0).toString(16).toUpperCase();
		}
		function literalEscape(s2) {
			return s2.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
				return "\\x0" + hex(ch);
			}).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
				return "\\x" + hex(ch);
			});
		}
		function classEscape(s2) {
			return s2.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
				return "\\x0" + hex(ch);
			}).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
				return "\\x" + hex(ch);
			});
		}
		function describeExpectation(expectation) {
			return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
		}
		function describeExpected(expected2) {
			var descriptions = expected2.map(describeExpectation);
			var i, j;
			descriptions.sort();
			if (descriptions.length > 0) {
				for (i = 1, j = 1; i < descriptions.length; i++) if (descriptions[i - 1] !== descriptions[i]) {
					descriptions[j] = descriptions[i];
					j++;
				}
				descriptions.length = j;
			}
			switch (descriptions.length) {
				case 1: return descriptions[0];
				case 2: return descriptions[0] + " or " + descriptions[1];
				default: return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
			}
		}
		function describeFound(found2) {
			return found2 ? "\"" + literalEscape(found2) + "\"" : "end of input";
		}
		return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
	};
	function peg$parse(input, options) {
		options = options !== void 0 ? options : {};
		var peg$FAILED = {};
		var peg$startRuleFunctions = { Top: peg$parseTop };
		var peg$startRuleFunction = peg$parseTop;
		var peg$c0 = "/";
		var peg$c1 = ".";
		var peg$c2 = "#";
		var peg$c3 = "=";
		var peg$c4 = "(";
		var peg$c5 = ")";
		var peg$c6 = ",";
		var peg$c7 = "[";
		var peg$c8 = "]";
		var peg$c9 = "null";
		var peg$c10 = "true";
		var peg$c11 = "false";
		var peg$c12 = "{";
		var peg$c13 = "}";
		var peg$c14 = ":";
		var peg$c15 = "-";
		var peg$c16 = "\"";
		var peg$c17 = "\\";
		var peg$c18 = "n";
		var peg$c19 = "r";
		var peg$c20 = "t";
		var peg$r0 = /^[$@]/;
		var peg$r1 = /^[0-9]/;
		var peg$r2 = /^[^\0-\x1F"\\]/;
		var peg$r3 = /^[a-zA-Z0-9_\-]/;
		var peg$r4 = /^[ \n\t]/;
		var peg$e0 = peg$literalExpectation("/", false);
		var peg$e1 = peg$otherExpectation("tag name");
		var peg$e2 = peg$otherExpectation("class");
		var peg$e3 = peg$otherExpectation("id");
		var peg$e4 = peg$literalExpectation("=", false);
		var peg$e5 = peg$literalExpectation("(", false);
		var peg$e6 = peg$literalExpectation(")", false);
		var peg$e7 = peg$literalExpectation(",", false);
		var peg$e8 = peg$otherExpectation("variable");
		var peg$e9 = peg$otherExpectation("null");
		var peg$e10 = peg$otherExpectation("boolean");
		var peg$e11 = peg$literalExpectation("[", false);
		var peg$e12 = peg$literalExpectation("]", false);
		var peg$e13 = peg$literalExpectation("{", false);
		var peg$e14 = peg$literalExpectation("}", false);
		var peg$e15 = peg$literalExpectation(":", false);
		var peg$e16 = peg$otherExpectation("number");
		var peg$e17 = peg$otherExpectation("string");
		var peg$e18 = peg$otherExpectation("identifier");
		var peg$e19 = peg$otherExpectation("whitespace");
		var peg$f0 = function(variable) {
			return {
				type: "variable",
				meta: { variable }
			};
		};
		var peg$f1 = function(attributes) {
			return {
				type: "annotation",
				meta: { attributes }
			};
		};
		var peg$f2 = function(tag, value) {
			return value;
		};
		var peg$f3 = function(tag, primary, attributes, close) {
			if (primary) {
				attributes = attributes || [];
				attributes.unshift({
					type: "attribute",
					name: "primary",
					value: primary
				});
			}
			const [type, nesting] = close ? ["tag", 0] : ["tag_open", 1];
			return {
				type,
				nesting,
				meta: {
					tag,
					attributes
				}
			};
		};
		var peg$f4 = function(tag) {
			return {
				type: "tag_close",
				nesting: -1,
				meta: { tag }
			};
		};
		var peg$f5 = function(head, tail) {
			return !head ? [] : [head, ...tail];
		};
		var peg$f6 = function(item2) {
			return item2;
		};
		var peg$f7 = function(ids) {
			return ids;
		};
		var peg$f8 = function(classes) {
			return classes;
		};
		var peg$f9 = function(attribute) {
			return attribute;
		};
		var peg$f10 = function(name) {
			return {
				type: "class",
				name,
				value: true
			};
		};
		var peg$f11 = function(value) {
			return {
				type: "attribute",
				name: "id",
				value
			};
		};
		var peg$f12 = function(name, value) {
			return {
				type: "attribute",
				name,
				value
			};
		};
		var peg$f13 = function(name, head, tail) {
			return head ? [head, ...tail] : [];
		};
		var peg$f14 = function(name, params) {
			let parameters = {};
			for (let [index, { name: name2, value }] of params.entries()) parameters[name2 || index] = value;
			return new Function3(name, parameters);
		};
		var peg$f15 = function(name) {
			return name;
		};
		var peg$f16 = function(name, value) {
			return {
				name,
				value
			};
		};
		var peg$f17 = function(value) {
			return value;
		};
		var peg$f18 = function(prefix, head, tail) {
			if (prefix === "@") return [head, ...tail];
			return new Variable2([head, ...tail]);
		};
		var peg$f19 = function() {
			return null;
		};
		var peg$f20 = function() {
			return true;
		};
		var peg$f21 = function() {
			return false;
		};
		var peg$f22 = function(head, tail) {
			return [head, ...tail];
		};
		var peg$f23 = function(value) {
			return value || [];
		};
		var peg$f24 = function(head, tail) {
			return Object.assign(head, ...tail);
		};
		var peg$f25 = function(value) {
			return value || {};
		};
		var peg$f26 = function(key, value) {
			return key === "$$mdtype" ? {} : { [key]: value };
		};
		var peg$f27 = function() {
			return parseFloat(text2());
		};
		var peg$f28 = function(value) {
			return value.join("");
		};
		var peg$f29 = function() {
			return "\n";
		};
		var peg$f30 = function() {
			return "\r";
		};
		var peg$f31 = function() {
			return "	";
		};
		var peg$f32 = function(sequence) {
			return sequence;
		};
		var peg$currPos = 0;
		var peg$savedPos = 0;
		var peg$posDetailsCache = [{
			line: 1,
			column: 1
		}];
		var peg$expected = [];
		var peg$silentFails = 0;
		var peg$result;
		if ("startRule" in options) {
			if (!(options.startRule in peg$startRuleFunctions)) throw new Error(`Can't start parsing from rule "` + options.startRule + "\".");
			peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
		}
		function text2() {
			return input.substring(peg$savedPos, peg$currPos);
		}
		function peg$literalExpectation(text3, ignoreCase) {
			return {
				type: "literal",
				text: text3,
				ignoreCase
			};
		}
		function peg$endExpectation() {
			return { type: "end" };
		}
		function peg$otherExpectation(description) {
			return {
				type: "other",
				description
			};
		}
		function peg$computePosDetails(pos) {
			var details = peg$posDetailsCache[pos];
			var p;
			if (details) return details;
			else {
				p = pos - 1;
				while (!peg$posDetailsCache[p]) p--;
				details = peg$posDetailsCache[p];
				details = {
					line: details.line,
					column: details.column
				};
				while (p < pos) {
					if (input.charCodeAt(p) === 10) {
						details.line++;
						details.column = 1;
					} else details.column++;
					p++;
				}
				peg$posDetailsCache[pos] = details;
				return details;
			}
		}
		var peg$VALIDFILENAME = typeof options.filename === "string" && options.filename.length > 0;
		function peg$computeLocation(startPos, endPos) {
			var loc = {};
			if (peg$VALIDFILENAME) loc.filename = options.filename;
			var startPosDetails = peg$computePosDetails(startPos);
			loc.start = {
				offset: startPos,
				line: startPosDetails.line,
				column: startPosDetails.column
			};
			var endPosDetails = peg$computePosDetails(endPos);
			loc.end = {
				offset: endPos,
				line: endPosDetails.line,
				column: endPosDetails.column
			};
			return loc;
		}
		function peg$begin() {
			peg$expected.push({
				pos: peg$currPos,
				variants: []
			});
		}
		function peg$expect(expected2) {
			var top = peg$expected[peg$expected.length - 1];
			if (peg$currPos < top.pos) return;
			if (peg$currPos > top.pos) {
				top.pos = peg$currPos;
				top.variants = [];
			}
			top.variants.push(expected2);
		}
		function peg$buildStructuredError(expected2, found, location2) {
			return new peg$SyntaxError(peg$SyntaxError.buildMessage(expected2, found, location2), expected2, found, location2);
		}
		function peg$buildError() {
			var expected2 = peg$expected[0];
			var failPos = expected2.pos;
			return peg$buildStructuredError(expected2.variants, failPos < input.length ? input.charAt(failPos) : null, failPos < input.length ? peg$computeLocation(failPos, failPos + 1) : peg$computeLocation(failPos, failPos));
		}
		function peg$parseTop() {
			var s0 = peg$parseTopLevelValue();
			if (s0 === peg$FAILED) {
				s0 = peg$parseAnnotation();
				if (s0 === peg$FAILED) {
					s0 = peg$parseTagOpen();
					if (s0 === peg$FAILED) s0 = peg$parseTagClose();
				}
			}
			return s0;
		}
		function peg$parseTopLevelValue() {
			var s0 = peg$currPos, s1 = peg$parseVariable();
			if (s1 === peg$FAILED) s1 = peg$parseFunction();
			if (s1 !== peg$FAILED) {
				peg$savedPos = s0;
				s1 = peg$f0(s1);
			}
			s0 = s1;
			return s0;
		}
		function peg$parseAnnotation() {
			var s0 = peg$currPos, s1 = peg$parseTagAttributes(), s2, s3;
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parse_();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parse_();
				}
				peg$savedPos = s0;
				s0 = peg$f1(s1);
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTagOpen() {
			var s0, s1, s2, s3, s4, s5, s6;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = peg$parseTagName();
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parse_();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parse_();
				}
				s3 = peg$currPos;
				s4 = peg$parseValue();
				if (s4 !== peg$FAILED) {
					s5 = peg$parse_();
					if (s5 === peg$FAILED) s5 = null;
					peg$savedPos = s3;
					s3 = peg$f2(s1, s4);
				} else {
					peg$currPos = s3;
					s3 = peg$FAILED;
				}
				if (s3 === peg$FAILED) s3 = null;
				s4 = peg$parseTagAttributes();
				if (s4 === peg$FAILED) s4 = null;
				s5 = [];
				s6 = peg$parse_();
				while (s6 !== peg$FAILED) {
					s5.push(s6);
					s6 = peg$parse_();
				}
				rule$expects(peg$e0);
				if (input.charCodeAt(peg$currPos) === 47) {
					s6 = peg$c0;
					peg$currPos++;
				} else s6 = peg$FAILED;
				if (s6 === peg$FAILED) s6 = null;
				peg$savedPos = s0;
				s0 = peg$f3(s1, s3, s4, s6);
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTagClose() {
			var s0, s1, s2;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			rule$expects(peg$e0);
			if (input.charCodeAt(peg$currPos) === 47) {
				s1 = peg$c0;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseTagName();
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f4(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTagName() {
			var s0;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e1);
			peg$silentFails++;
			s0 = peg$parseIdentifier();
			peg$silentFails--;
			return s0;
		}
		function peg$parseTagAttributes() {
			var s0 = peg$currPos, s1 = peg$parseTagAttributesItem(), s2, s3;
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parseTagAttributesTail();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parseTagAttributesTail();
				}
				peg$savedPos = s0;
				s0 = peg$f5(s1, s2);
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTagAttributesTail() {
			var s0 = peg$currPos, s1 = [], s2 = peg$parse_();
			if (s2 !== peg$FAILED) while (s2 !== peg$FAILED) {
				s1.push(s2);
				s2 = peg$parse_();
			}
			else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseTagAttributesItem();
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f6(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTagAttributesItem() {
			var s0 = peg$currPos, s1 = peg$parseTagShortcutId();
			if (s1 !== peg$FAILED) {
				peg$savedPos = s0;
				s1 = peg$f7(s1);
			}
			s0 = s1;
			if (s0 === peg$FAILED) {
				s0 = peg$currPos;
				s1 = peg$parseTagShortcutClass();
				if (s1 !== peg$FAILED) {
					peg$savedPos = s0;
					s1 = peg$f8(s1);
				}
				s0 = s1;
				if (s0 === peg$FAILED) {
					s0 = peg$currPos;
					s1 = peg$parseTagAttribute();
					if (s1 !== peg$FAILED) {
						peg$savedPos = s0;
						s1 = peg$f9(s1);
					}
					s0 = s1;
				}
			}
			return s0;
		}
		function peg$parseTagShortcutClass() {
			var s0, s1, s2;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e2);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.charCodeAt(peg$currPos) === 46) {
				s1 = peg$c1;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseIdentifier();
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f10(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseTagShortcutId() {
			var s0, s1, s2;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e3);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.charCodeAt(peg$currPos) === 35) {
				s1 = peg$c2;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseIdentifier();
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f11(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseTagAttribute() {
			var s0, s1, s2, s3;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = peg$parseIdentifier();
			if (s1 !== peg$FAILED) {
				rule$expects(peg$e4);
				if (input.charCodeAt(peg$currPos) === 61) {
					s2 = peg$c3;
					peg$currPos++;
				} else s2 = peg$FAILED;
				if (s2 !== peg$FAILED) {
					s3 = peg$parseValue();
					if (s3 !== peg$FAILED) {
						peg$savedPos = s0;
						s0 = peg$f12(s1, s3);
					} else {
						peg$currPos = s0;
						s0 = peg$FAILED;
					}
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseFunction() {
			var s0, s1, s2, s3, s4, s5, s6, s7;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = peg$parseIdentifier();
			if (s1 !== peg$FAILED) {
				rule$expects(peg$e5);
				if (input.charCodeAt(peg$currPos) === 40) {
					s2 = peg$c4;
					peg$currPos++;
				} else s2 = peg$FAILED;
				if (s2 !== peg$FAILED) {
					s3 = [];
					s4 = peg$parse_();
					while (s4 !== peg$FAILED) {
						s3.push(s4);
						s4 = peg$parse_();
					}
					s4 = peg$currPos;
					s5 = peg$parseFunctionParameter();
					if (s5 === peg$FAILED) s5 = null;
					s6 = [];
					s7 = peg$parseFunctionParameterTail();
					while (s7 !== peg$FAILED) {
						s6.push(s7);
						s7 = peg$parseFunctionParameterTail();
					}
					peg$savedPos = s4;
					s4 = peg$f13(s1, s5, s6);
					rule$expects(peg$e6);
					if (input.charCodeAt(peg$currPos) === 41) {
						s5 = peg$c5;
						peg$currPos++;
					} else s5 = peg$FAILED;
					if (s5 !== peg$FAILED) {
						peg$savedPos = s0;
						s0 = peg$f14(s1, s4);
					} else {
						peg$currPos = s0;
						s0 = peg$FAILED;
					}
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseFunctionParameter() {
			var s0, s1, s2, s3;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = peg$currPos;
			s2 = peg$parseIdentifier();
			if (s2 !== peg$FAILED) {
				rule$expects(peg$e4);
				if (input.charCodeAt(peg$currPos) === 61) {
					s3 = peg$c3;
					peg$currPos++;
				} else s3 = peg$FAILED;
				if (s3 !== peg$FAILED) {
					peg$savedPos = s1;
					s1 = peg$f15(s2);
				} else {
					peg$currPos = s1;
					s1 = peg$FAILED;
				}
			} else {
				peg$currPos = s1;
				s1 = peg$FAILED;
			}
			if (s1 === peg$FAILED) s1 = null;
			s2 = peg$parseValue();
			if (s2 !== peg$FAILED) {
				peg$savedPos = s0;
				s0 = peg$f16(s1, s2);
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseFunctionParameterTail() {
			var s0, s1, s2, s3, s4;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = [];
			s2 = peg$parse_();
			while (s2 !== peg$FAILED) {
				s1.push(s2);
				s2 = peg$parse_();
			}
			rule$expects(peg$e7);
			if (input.charCodeAt(peg$currPos) === 44) {
				s2 = peg$c6;
				peg$currPos++;
			} else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) {
				s3 = [];
				s4 = peg$parse_();
				while (s4 !== peg$FAILED) {
					s3.push(s4);
					s4 = peg$parse_();
				}
				s4 = peg$parseFunctionParameter();
				if (s4 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f17(s4);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseTrailingComma() {
			var s0, s1, s2;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = [];
			s2 = peg$parse_();
			while (s2 !== peg$FAILED) {
				s1.push(s2);
				s2 = peg$parse_();
			}
			rule$expects(peg$e7);
			if (input.charCodeAt(peg$currPos) === 44) {
				s2 = peg$c6;
				peg$currPos++;
			} else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) {
				s1 = [s1, s2];
				s0 = s1;
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			if (s0 === peg$FAILED) s0 = null;
			return s0;
		}
		function peg$parseVariable() {
			var s0, s1, s2, s3, s4;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e8);
			peg$silentFails++;
			s0 = peg$currPos;
			if (peg$r0.test(input.charAt(peg$currPos))) {
				s1 = input.charAt(peg$currPos);
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseIdentifier();
				if (s2 !== peg$FAILED) {
					s3 = [];
					s4 = peg$parseVariableTail();
					while (s4 !== peg$FAILED) {
						s3.push(s4);
						s4 = peg$parseVariableTail();
					}
					peg$savedPos = s0;
					s0 = peg$f18(s1, s2, s3);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseVariableTail() {
			var s0 = peg$currPos, s1, s2, s3;
			if (input.charCodeAt(peg$currPos) === 46) {
				s1 = peg$c1;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = peg$parseIdentifier();
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f15(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			if (s0 === peg$FAILED) {
				s0 = peg$currPos;
				if (input.charCodeAt(peg$currPos) === 91) {
					s1 = peg$c7;
					peg$currPos++;
				} else s1 = peg$FAILED;
				if (s1 !== peg$FAILED) {
					s2 = peg$parseValueNumber();
					if (s2 === peg$FAILED) s2 = peg$parseValueString();
					if (s2 !== peg$FAILED) {
						if (input.charCodeAt(peg$currPos) === 93) {
							s3 = peg$c8;
							peg$currPos++;
						} else s3 = peg$FAILED;
						if (s3 !== peg$FAILED) {
							peg$savedPos = s0;
							s0 = peg$f17(s2);
						} else {
							peg$currPos = s0;
							s0 = peg$FAILED;
						}
					} else {
						peg$currPos = s0;
						s0 = peg$FAILED;
					}
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			}
			return s0;
		}
		function peg$parseValue() {
			var s0 = peg$parseValueNull();
			if (s0 === peg$FAILED) {
				s0 = peg$parseValueBoolean();
				if (s0 === peg$FAILED) {
					s0 = peg$parseValueString();
					if (s0 === peg$FAILED) {
						s0 = peg$parseValueNumber();
						if (s0 === peg$FAILED) {
							s0 = peg$parseValueArray();
							if (s0 === peg$FAILED) {
								s0 = peg$parseValueHash();
								if (s0 === peg$FAILED) {
									s0 = peg$parseFunction();
									if (s0 === peg$FAILED) s0 = peg$parseVariable();
								}
							}
						}
					}
				}
			}
			return s0;
		}
		function peg$parseValueNull() {
			var s0, s1;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e9);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.substr(peg$currPos, 4) === peg$c9) {
				s1 = peg$c9;
				peg$currPos += 4;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				peg$savedPos = s0;
				s1 = peg$f19();
			}
			s0 = s1;
			peg$silentFails--;
			return s0;
		}
		function peg$parseValueBoolean() {
			var s0, s1;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e10);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.substr(peg$currPos, 4) === peg$c10) {
				s1 = peg$c10;
				peg$currPos += 4;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				peg$savedPos = s0;
				s1 = peg$f20();
			}
			s0 = s1;
			if (s0 === peg$FAILED) {
				s0 = peg$currPos;
				if (input.substr(peg$currPos, 5) === peg$c11) {
					s1 = peg$c11;
					peg$currPos += 5;
				} else s1 = peg$FAILED;
				if (s1 !== peg$FAILED) {
					peg$savedPos = s0;
					s1 = peg$f21();
				}
				s0 = s1;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseValueArray() {
			var s0, s1, s2, s3, s4, s5, s6;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			rule$expects(peg$e11);
			if (input.charCodeAt(peg$currPos) === 91) {
				s1 = peg$c7;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parse_();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parse_();
				}
				s3 = peg$currPos;
				s4 = peg$parseValue();
				if (s4 !== peg$FAILED) {
					s5 = [];
					s6 = peg$parseValueArrayTail();
					while (s6 !== peg$FAILED) {
						s5.push(s6);
						s6 = peg$parseValueArrayTail();
					}
					s6 = peg$parseTrailingComma();
					peg$savedPos = s3;
					s3 = peg$f22(s4, s5);
				} else {
					peg$currPos = s3;
					s3 = peg$FAILED;
				}
				if (s3 === peg$FAILED) s3 = null;
				s4 = [];
				s5 = peg$parse_();
				while (s5 !== peg$FAILED) {
					s4.push(s5);
					s5 = peg$parse_();
				}
				rule$expects(peg$e12);
				if (input.charCodeAt(peg$currPos) === 93) {
					s5 = peg$c8;
					peg$currPos++;
				} else s5 = peg$FAILED;
				if (s5 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f23(s3);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseValueArrayTail() {
			var s0, s1, s2, s3, s4;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = [];
			s2 = peg$parse_();
			while (s2 !== peg$FAILED) {
				s1.push(s2);
				s2 = peg$parse_();
			}
			rule$expects(peg$e7);
			if (input.charCodeAt(peg$currPos) === 44) {
				s2 = peg$c6;
				peg$currPos++;
			} else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) {
				s3 = [];
				s4 = peg$parse_();
				while (s4 !== peg$FAILED) {
					s3.push(s4);
					s4 = peg$parse_();
				}
				s4 = peg$parseValue();
				if (s4 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f17(s4);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseValueHash() {
			var s0, s1, s2, s3, s4, s5, s6;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			rule$expects(peg$e13);
			if (input.charCodeAt(peg$currPos) === 123) {
				s1 = peg$c12;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parse_();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parse_();
				}
				s3 = peg$currPos;
				s4 = peg$parseValueHashItem();
				if (s4 !== peg$FAILED) {
					s5 = [];
					s6 = peg$parseValueHashTail();
					while (s6 !== peg$FAILED) {
						s5.push(s6);
						s6 = peg$parseValueHashTail();
					}
					s6 = peg$parseTrailingComma();
					peg$savedPos = s3;
					s3 = peg$f24(s4, s5);
				} else {
					peg$currPos = s3;
					s3 = peg$FAILED;
				}
				if (s3 === peg$FAILED) s3 = null;
				s4 = [];
				s5 = peg$parse_();
				while (s5 !== peg$FAILED) {
					s4.push(s5);
					s5 = peg$parse_();
				}
				rule$expects(peg$e14);
				if (input.charCodeAt(peg$currPos) === 125) {
					s5 = peg$c13;
					peg$currPos++;
				} else s5 = peg$FAILED;
				if (s5 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f25(s3);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseValueHashTail() {
			var s0, s1, s2, s3, s4;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = [];
			s2 = peg$parse_();
			while (s2 !== peg$FAILED) {
				s1.push(s2);
				s2 = peg$parse_();
			}
			rule$expects(peg$e7);
			if (input.charCodeAt(peg$currPos) === 44) {
				s2 = peg$c6;
				peg$currPos++;
			} else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) {
				s3 = [];
				s4 = peg$parse_();
				while (s4 !== peg$FAILED) {
					s3.push(s4);
					s4 = peg$parse_();
				}
				s4 = peg$parseValueHashItem();
				if (s4 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f6(s4);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseValueHashItem() {
			var s0, s1, s2, s3, s4;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			s0 = peg$currPos;
			s1 = peg$parseIdentifier();
			if (s1 === peg$FAILED) s1 = peg$parseValueString();
			if (s1 !== peg$FAILED) {
				rule$expects(peg$e15);
				if (input.charCodeAt(peg$currPos) === 58) {
					s2 = peg$c14;
					peg$currPos++;
				} else s2 = peg$FAILED;
				if (s2 !== peg$FAILED) {
					s3 = [];
					s4 = peg$parse_();
					while (s4 !== peg$FAILED) {
						s3.push(s4);
						s4 = peg$parse_();
					}
					s4 = peg$parseValue();
					if (s4 !== peg$FAILED) {
						peg$savedPos = s0;
						s0 = peg$f26(s1, s4);
					} else {
						peg$currPos = s0;
						s0 = peg$FAILED;
					}
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseValueNumber() {
			var s0, s1, s2, s3, s4, s5, s6;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e16);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.charCodeAt(peg$currPos) === 45) {
				s1 = peg$c15;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 === peg$FAILED) s1 = null;
			s2 = [];
			if (peg$r1.test(input.charAt(peg$currPos))) {
				s3 = input.charAt(peg$currPos);
				peg$currPos++;
			} else s3 = peg$FAILED;
			if (s3 !== peg$FAILED) while (s3 !== peg$FAILED) {
				s2.push(s3);
				if (peg$r1.test(input.charAt(peg$currPos))) {
					s3 = input.charAt(peg$currPos);
					peg$currPos++;
				} else s3 = peg$FAILED;
			}
			else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) {
				s3 = peg$currPos;
				if (input.charCodeAt(peg$currPos) === 46) {
					s4 = peg$c1;
					peg$currPos++;
				} else s4 = peg$FAILED;
				if (s4 !== peg$FAILED) {
					s5 = [];
					if (peg$r1.test(input.charAt(peg$currPos))) {
						s6 = input.charAt(peg$currPos);
						peg$currPos++;
					} else s6 = peg$FAILED;
					if (s6 !== peg$FAILED) while (s6 !== peg$FAILED) {
						s5.push(s6);
						if (peg$r1.test(input.charAt(peg$currPos))) {
							s6 = input.charAt(peg$currPos);
							peg$currPos++;
						} else s6 = peg$FAILED;
					}
					else s5 = peg$FAILED;
					if (s5 !== peg$FAILED) {
						s4 = [s4, s5];
						s3 = s4;
					} else {
						peg$currPos = s3;
						s3 = peg$FAILED;
					}
				} else {
					peg$currPos = s3;
					s3 = peg$FAILED;
				}
				if (s3 === peg$FAILED) s3 = null;
				peg$savedPos = s0;
				s0 = peg$f27();
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseValueString() {
			var s0, s1, s2, s3;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e17);
			peg$silentFails++;
			s0 = peg$currPos;
			if (input.charCodeAt(peg$currPos) === 34) {
				s1 = peg$c16;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				s2 = [];
				s3 = peg$parseValueStringChars();
				while (s3 !== peg$FAILED) {
					s2.push(s3);
					s3 = peg$parseValueStringChars();
				}
				if (input.charCodeAt(peg$currPos) === 34) {
					s3 = peg$c16;
					peg$currPos++;
				} else s3 = peg$FAILED;
				if (s3 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f28(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			peg$silentFails--;
			return s0;
		}
		function peg$parseValueStringChars() {
			var s0;
			if (peg$r2.test(input.charAt(peg$currPos))) {
				s0 = input.charAt(peg$currPos);
				peg$currPos++;
			} else s0 = peg$FAILED;
			if (s0 === peg$FAILED) s0 = peg$parseValueStringEscapes();
			return s0;
		}
		function peg$parseValueStringEscapes() {
			var s0 = peg$currPos, s1, s2, s3;
			if (input.charCodeAt(peg$currPos) === 92) {
				s1 = peg$c17;
				peg$currPos++;
			} else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) {
				if (input.charCodeAt(peg$currPos) === 34) {
					s2 = peg$c16;
					peg$currPos++;
				} else s2 = peg$FAILED;
				if (s2 === peg$FAILED) {
					if (input.charCodeAt(peg$currPos) === 92) {
						s2 = peg$c17;
						peg$currPos++;
					} else s2 = peg$FAILED;
					if (s2 === peg$FAILED) {
						s2 = peg$currPos;
						if (input.charCodeAt(peg$currPos) === 110) {
							s3 = peg$c18;
							peg$currPos++;
						} else s3 = peg$FAILED;
						if (s3 !== peg$FAILED) {
							peg$savedPos = s2;
							s3 = peg$f29();
						}
						s2 = s3;
						if (s2 === peg$FAILED) {
							s2 = peg$currPos;
							if (input.charCodeAt(peg$currPos) === 114) {
								s3 = peg$c19;
								peg$currPos++;
							} else s3 = peg$FAILED;
							if (s3 !== peg$FAILED) {
								peg$savedPos = s2;
								s3 = peg$f30();
							}
							s2 = s3;
							if (s2 === peg$FAILED) {
								s2 = peg$currPos;
								if (input.charCodeAt(peg$currPos) === 116) {
									s3 = peg$c20;
									peg$currPos++;
								} else s3 = peg$FAILED;
								if (s3 !== peg$FAILED) {
									peg$savedPos = s2;
									s3 = peg$f31();
								}
								s2 = s3;
							}
						}
					}
				}
				if (s2 !== peg$FAILED) {
					peg$savedPos = s0;
					s0 = peg$f32(s2);
				} else {
					peg$currPos = s0;
					s0 = peg$FAILED;
				}
			} else {
				peg$currPos = s0;
				s0 = peg$FAILED;
			}
			return s0;
		}
		function peg$parseIdentifier() {
			var s0, s1, s2;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e18);
			peg$silentFails++;
			s0 = peg$currPos;
			s1 = [];
			if (peg$r3.test(input.charAt(peg$currPos))) {
				s2 = input.charAt(peg$currPos);
				peg$currPos++;
			} else s2 = peg$FAILED;
			if (s2 !== peg$FAILED) while (s2 !== peg$FAILED) {
				s1.push(s2);
				if (peg$r3.test(input.charAt(peg$currPos))) {
					s2 = input.charAt(peg$currPos);
					peg$currPos++;
				} else s2 = peg$FAILED;
			}
			else s1 = peg$FAILED;
			if (s1 !== peg$FAILED) s0 = input.substring(s0, peg$currPos);
			else s0 = s1;
			peg$silentFails--;
			return s0;
		}
		function peg$parse_() {
			var s0;
			var rule$expects = function(expected2) {
				if (peg$silentFails === 0) peg$expect(expected2);
			};
			rule$expects(peg$e19);
			peg$silentFails++;
			if (peg$r4.test(input.charAt(peg$currPos))) {
				s0 = input.charAt(peg$currPos);
				peg$currPos++;
			} else s0 = peg$FAILED;
			peg$silentFails--;
			return s0;
		}
		const { Variable: Variable2, Function: Function3 } = options;
		peg$begin();
		peg$result = peg$startRuleFunction();
		if (peg$result !== peg$FAILED && peg$currPos === input.length) return peg$result;
		else {
			if (peg$result !== peg$FAILED && peg$currPos < input.length) peg$expect(peg$endExpectation());
			throw peg$buildError();
		}
	}
	module.exports = {
		SyntaxError: peg$SyntaxError,
		parse: peg$parse
	};
} });
var require_entities = __commonJS({ "node_modules/entities/lib/maps/entities.json"(exports, module) {
	module.exports = {
		Aacute: "Á",
		aacute: "á",
		Abreve: "Ă",
		abreve: "ă",
		ac: "∾",
		acd: "∿",
		acE: "∾̳",
		Acirc: "Â",
		acirc: "â",
		acute: "´",
		Acy: "А",
		acy: "а",
		AElig: "Æ",
		aelig: "æ",
		af: "⁡",
		Afr: "𝔄",
		afr: "𝔞",
		Agrave: "À",
		agrave: "à",
		alefsym: "ℵ",
		aleph: "ℵ",
		Alpha: "Α",
		alpha: "α",
		Amacr: "Ā",
		amacr: "ā",
		amalg: "⨿",
		amp: "&",
		AMP: "&",
		andand: "⩕",
		And: "⩓",
		and: "∧",
		andd: "⩜",
		andslope: "⩘",
		andv: "⩚",
		ang: "∠",
		ange: "⦤",
		angle: "∠",
		angmsdaa: "⦨",
		angmsdab: "⦩",
		angmsdac: "⦪",
		angmsdad: "⦫",
		angmsdae: "⦬",
		angmsdaf: "⦭",
		angmsdag: "⦮",
		angmsdah: "⦯",
		angmsd: "∡",
		angrt: "∟",
		angrtvb: "⊾",
		angrtvbd: "⦝",
		angsph: "∢",
		angst: "Å",
		angzarr: "⍼",
		Aogon: "Ą",
		aogon: "ą",
		Aopf: "𝔸",
		aopf: "𝕒",
		apacir: "⩯",
		ap: "≈",
		apE: "⩰",
		ape: "≊",
		apid: "≋",
		apos: "'",
		ApplyFunction: "⁡",
		approx: "≈",
		approxeq: "≊",
		Aring: "Å",
		aring: "å",
		Ascr: "𝒜",
		ascr: "𝒶",
		Assign: "≔",
		ast: "*",
		asymp: "≈",
		asympeq: "≍",
		Atilde: "Ã",
		atilde: "ã",
		Auml: "Ä",
		auml: "ä",
		awconint: "∳",
		awint: "⨑",
		backcong: "≌",
		backepsilon: "϶",
		backprime: "‵",
		backsim: "∽",
		backsimeq: "⋍",
		Backslash: "∖",
		Barv: "⫧",
		barvee: "⊽",
		barwed: "⌅",
		Barwed: "⌆",
		barwedge: "⌅",
		bbrk: "⎵",
		bbrktbrk: "⎶",
		bcong: "≌",
		Bcy: "Б",
		bcy: "б",
		bdquo: "„",
		becaus: "∵",
		because: "∵",
		Because: "∵",
		bemptyv: "⦰",
		bepsi: "϶",
		bernou: "ℬ",
		Bernoullis: "ℬ",
		Beta: "Β",
		beta: "β",
		beth: "ℶ",
		between: "≬",
		Bfr: "𝔅",
		bfr: "𝔟",
		bigcap: "⋂",
		bigcirc: "◯",
		bigcup: "⋃",
		bigodot: "⨀",
		bigoplus: "⨁",
		bigotimes: "⨂",
		bigsqcup: "⨆",
		bigstar: "★",
		bigtriangledown: "▽",
		bigtriangleup: "△",
		biguplus: "⨄",
		bigvee: "⋁",
		bigwedge: "⋀",
		bkarow: "⤍",
		blacklozenge: "⧫",
		blacksquare: "▪",
		blacktriangle: "▴",
		blacktriangledown: "▾",
		blacktriangleleft: "◂",
		blacktriangleright: "▸",
		blank: "␣",
		blk12: "▒",
		blk14: "░",
		blk34: "▓",
		block: "█",
		bne: "=⃥",
		bnequiv: "≡⃥",
		bNot: "⫭",
		bnot: "⌐",
		Bopf: "𝔹",
		bopf: "𝕓",
		bot: "⊥",
		bottom: "⊥",
		bowtie: "⋈",
		boxbox: "⧉",
		boxdl: "┐",
		boxdL: "╕",
		boxDl: "╖",
		boxDL: "╗",
		boxdr: "┌",
		boxdR: "╒",
		boxDr: "╓",
		boxDR: "╔",
		boxh: "─",
		boxH: "═",
		boxhd: "┬",
		boxHd: "╤",
		boxhD: "╥",
		boxHD: "╦",
		boxhu: "┴",
		boxHu: "╧",
		boxhU: "╨",
		boxHU: "╩",
		boxminus: "⊟",
		boxplus: "⊞",
		boxtimes: "⊠",
		boxul: "┘",
		boxuL: "╛",
		boxUl: "╜",
		boxUL: "╝",
		boxur: "└",
		boxuR: "╘",
		boxUr: "╙",
		boxUR: "╚",
		boxv: "│",
		boxV: "║",
		boxvh: "┼",
		boxvH: "╪",
		boxVh: "╫",
		boxVH: "╬",
		boxvl: "┤",
		boxvL: "╡",
		boxVl: "╢",
		boxVL: "╣",
		boxvr: "├",
		boxvR: "╞",
		boxVr: "╟",
		boxVR: "╠",
		bprime: "‵",
		breve: "˘",
		Breve: "˘",
		brvbar: "¦",
		bscr: "𝒷",
		Bscr: "ℬ",
		bsemi: "⁏",
		bsim: "∽",
		bsime: "⋍",
		bsolb: "⧅",
		bsol: "\\",
		bsolhsub: "⟈",
		bull: "•",
		bullet: "•",
		bump: "≎",
		bumpE: "⪮",
		bumpe: "≏",
		Bumpeq: "≎",
		bumpeq: "≏",
		Cacute: "Ć",
		cacute: "ć",
		capand: "⩄",
		capbrcup: "⩉",
		capcap: "⩋",
		cap: "∩",
		Cap: "⋒",
		capcup: "⩇",
		capdot: "⩀",
		CapitalDifferentialD: "ⅅ",
		caps: "∩︀",
		caret: "⁁",
		caron: "ˇ",
		Cayleys: "ℭ",
		ccaps: "⩍",
		Ccaron: "Č",
		ccaron: "č",
		Ccedil: "Ç",
		ccedil: "ç",
		Ccirc: "Ĉ",
		ccirc: "ĉ",
		Cconint: "∰",
		ccups: "⩌",
		ccupssm: "⩐",
		Cdot: "Ċ",
		cdot: "ċ",
		cedil: "¸",
		Cedilla: "¸",
		cemptyv: "⦲",
		cent: "¢",
		centerdot: "·",
		CenterDot: "·",
		cfr: "𝔠",
		Cfr: "ℭ",
		CHcy: "Ч",
		chcy: "ч",
		check: "✓",
		checkmark: "✓",
		Chi: "Χ",
		chi: "χ",
		circ: "ˆ",
		circeq: "≗",
		circlearrowleft: "↺",
		circlearrowright: "↻",
		circledast: "⊛",
		circledcirc: "⊚",
		circleddash: "⊝",
		CircleDot: "⊙",
		circledR: "®",
		circledS: "Ⓢ",
		CircleMinus: "⊖",
		CirclePlus: "⊕",
		CircleTimes: "⊗",
		cir: "○",
		cirE: "⧃",
		cire: "≗",
		cirfnint: "⨐",
		cirmid: "⫯",
		cirscir: "⧂",
		ClockwiseContourIntegral: "∲",
		CloseCurlyDoubleQuote: "”",
		CloseCurlyQuote: "’",
		clubs: "♣",
		clubsuit: "♣",
		colon: ":",
		Colon: "∷",
		Colone: "⩴",
		colone: "≔",
		coloneq: "≔",
		comma: ",",
		commat: "@",
		comp: "∁",
		compfn: "∘",
		complement: "∁",
		complexes: "ℂ",
		cong: "≅",
		congdot: "⩭",
		Congruent: "≡",
		conint: "∮",
		Conint: "∯",
		ContourIntegral: "∮",
		copf: "𝕔",
		Copf: "ℂ",
		coprod: "∐",
		Coproduct: "∐",
		copy: "©",
		COPY: "©",
		copysr: "℗",
		CounterClockwiseContourIntegral: "∳",
		crarr: "↵",
		cross: "✗",
		Cross: "⨯",
		Cscr: "𝒞",
		cscr: "𝒸",
		csub: "⫏",
		csube: "⫑",
		csup: "⫐",
		csupe: "⫒",
		ctdot: "⋯",
		cudarrl: "⤸",
		cudarrr: "⤵",
		cuepr: "⋞",
		cuesc: "⋟",
		cularr: "↶",
		cularrp: "⤽",
		cupbrcap: "⩈",
		cupcap: "⩆",
		CupCap: "≍",
		cup: "∪",
		Cup: "⋓",
		cupcup: "⩊",
		cupdot: "⊍",
		cupor: "⩅",
		cups: "∪︀",
		curarr: "↷",
		curarrm: "⤼",
		curlyeqprec: "⋞",
		curlyeqsucc: "⋟",
		curlyvee: "⋎",
		curlywedge: "⋏",
		curren: "¤",
		curvearrowleft: "↶",
		curvearrowright: "↷",
		cuvee: "⋎",
		cuwed: "⋏",
		cwconint: "∲",
		cwint: "∱",
		cylcty: "⌭",
		dagger: "†",
		Dagger: "‡",
		daleth: "ℸ",
		darr: "↓",
		Darr: "↡",
		dArr: "⇓",
		dash: "‐",
		Dashv: "⫤",
		dashv: "⊣",
		dbkarow: "⤏",
		dblac: "˝",
		Dcaron: "Ď",
		dcaron: "ď",
		Dcy: "Д",
		dcy: "д",
		ddagger: "‡",
		ddarr: "⇊",
		DD: "ⅅ",
		dd: "ⅆ",
		DDotrahd: "⤑",
		ddotseq: "⩷",
		deg: "°",
		Del: "∇",
		Delta: "Δ",
		delta: "δ",
		demptyv: "⦱",
		dfisht: "⥿",
		Dfr: "𝔇",
		dfr: "𝔡",
		dHar: "⥥",
		dharl: "⇃",
		dharr: "⇂",
		DiacriticalAcute: "´",
		DiacriticalDot: "˙",
		DiacriticalDoubleAcute: "˝",
		DiacriticalGrave: "`",
		DiacriticalTilde: "˜",
		diam: "⋄",
		diamond: "⋄",
		Diamond: "⋄",
		diamondsuit: "♦",
		diams: "♦",
		die: "¨",
		DifferentialD: "ⅆ",
		digamma: "ϝ",
		disin: "⋲",
		div: "÷",
		divide: "÷",
		divideontimes: "⋇",
		divonx: "⋇",
		DJcy: "Ђ",
		djcy: "ђ",
		dlcorn: "⌞",
		dlcrop: "⌍",
		dollar: "$",
		Dopf: "𝔻",
		dopf: "𝕕",
		Dot: "¨",
		dot: "˙",
		DotDot: "⃜",
		doteq: "≐",
		doteqdot: "≑",
		DotEqual: "≐",
		dotminus: "∸",
		dotplus: "∔",
		dotsquare: "⊡",
		doublebarwedge: "⌆",
		DoubleContourIntegral: "∯",
		DoubleDot: "¨",
		DoubleDownArrow: "⇓",
		DoubleLeftArrow: "⇐",
		DoubleLeftRightArrow: "⇔",
		DoubleLeftTee: "⫤",
		DoubleLongLeftArrow: "⟸",
		DoubleLongLeftRightArrow: "⟺",
		DoubleLongRightArrow: "⟹",
		DoubleRightArrow: "⇒",
		DoubleRightTee: "⊨",
		DoubleUpArrow: "⇑",
		DoubleUpDownArrow: "⇕",
		DoubleVerticalBar: "∥",
		DownArrowBar: "⤓",
		downarrow: "↓",
		DownArrow: "↓",
		Downarrow: "⇓",
		DownArrowUpArrow: "⇵",
		DownBreve: "̑",
		downdownarrows: "⇊",
		downharpoonleft: "⇃",
		downharpoonright: "⇂",
		DownLeftRightVector: "⥐",
		DownLeftTeeVector: "⥞",
		DownLeftVectorBar: "⥖",
		DownLeftVector: "↽",
		DownRightTeeVector: "⥟",
		DownRightVectorBar: "⥗",
		DownRightVector: "⇁",
		DownTeeArrow: "↧",
		DownTee: "⊤",
		drbkarow: "⤐",
		drcorn: "⌟",
		drcrop: "⌌",
		Dscr: "𝒟",
		dscr: "𝒹",
		DScy: "Ѕ",
		dscy: "ѕ",
		dsol: "⧶",
		Dstrok: "Đ",
		dstrok: "đ",
		dtdot: "⋱",
		dtri: "▿",
		dtrif: "▾",
		duarr: "⇵",
		duhar: "⥯",
		dwangle: "⦦",
		DZcy: "Џ",
		dzcy: "џ",
		dzigrarr: "⟿",
		Eacute: "É",
		eacute: "é",
		easter: "⩮",
		Ecaron: "Ě",
		ecaron: "ě",
		Ecirc: "Ê",
		ecirc: "ê",
		ecir: "≖",
		ecolon: "≕",
		Ecy: "Э",
		ecy: "э",
		eDDot: "⩷",
		Edot: "Ė",
		edot: "ė",
		eDot: "≑",
		ee: "ⅇ",
		efDot: "≒",
		Efr: "𝔈",
		efr: "𝔢",
		eg: "⪚",
		Egrave: "È",
		egrave: "è",
		egs: "⪖",
		egsdot: "⪘",
		el: "⪙",
		Element: "∈",
		elinters: "⏧",
		ell: "ℓ",
		els: "⪕",
		elsdot: "⪗",
		Emacr: "Ē",
		emacr: "ē",
		empty: "∅",
		emptyset: "∅",
		EmptySmallSquare: "◻",
		emptyv: "∅",
		EmptyVerySmallSquare: "▫",
		emsp13: " ",
		emsp14: " ",
		emsp: " ",
		ENG: "Ŋ",
		eng: "ŋ",
		ensp: " ",
		Eogon: "Ę",
		eogon: "ę",
		Eopf: "𝔼",
		eopf: "𝕖",
		epar: "⋕",
		eparsl: "⧣",
		eplus: "⩱",
		epsi: "ε",
		Epsilon: "Ε",
		epsilon: "ε",
		epsiv: "ϵ",
		eqcirc: "≖",
		eqcolon: "≕",
		eqsim: "≂",
		eqslantgtr: "⪖",
		eqslantless: "⪕",
		Equal: "⩵",
		equals: "=",
		EqualTilde: "≂",
		equest: "≟",
		Equilibrium: "⇌",
		equiv: "≡",
		equivDD: "⩸",
		eqvparsl: "⧥",
		erarr: "⥱",
		erDot: "≓",
		escr: "ℯ",
		Escr: "ℰ",
		esdot: "≐",
		Esim: "⩳",
		esim: "≂",
		Eta: "Η",
		eta: "η",
		ETH: "Ð",
		eth: "ð",
		Euml: "Ë",
		euml: "ë",
		euro: "€",
		excl: "!",
		exist: "∃",
		Exists: "∃",
		expectation: "ℰ",
		exponentiale: "ⅇ",
		ExponentialE: "ⅇ",
		fallingdotseq: "≒",
		Fcy: "Ф",
		fcy: "ф",
		female: "♀",
		ffilig: "ﬃ",
		fflig: "ﬀ",
		ffllig: "ﬄ",
		Ffr: "𝔉",
		ffr: "𝔣",
		filig: "ﬁ",
		FilledSmallSquare: "◼",
		FilledVerySmallSquare: "▪",
		fjlig: "fj",
		flat: "♭",
		fllig: "ﬂ",
		fltns: "▱",
		fnof: "ƒ",
		Fopf: "𝔽",
		fopf: "𝕗",
		forall: "∀",
		ForAll: "∀",
		fork: "⋔",
		forkv: "⫙",
		Fouriertrf: "ℱ",
		fpartint: "⨍",
		frac12: "½",
		frac13: "⅓",
		frac14: "¼",
		frac15: "⅕",
		frac16: "⅙",
		frac18: "⅛",
		frac23: "⅔",
		frac25: "⅖",
		frac34: "¾",
		frac35: "⅗",
		frac38: "⅜",
		frac45: "⅘",
		frac56: "⅚",
		frac58: "⅝",
		frac78: "⅞",
		frasl: "⁄",
		frown: "⌢",
		fscr: "𝒻",
		Fscr: "ℱ",
		gacute: "ǵ",
		Gamma: "Γ",
		gamma: "γ",
		Gammad: "Ϝ",
		gammad: "ϝ",
		gap: "⪆",
		Gbreve: "Ğ",
		gbreve: "ğ",
		Gcedil: "Ģ",
		Gcirc: "Ĝ",
		gcirc: "ĝ",
		Gcy: "Г",
		gcy: "г",
		Gdot: "Ġ",
		gdot: "ġ",
		ge: "≥",
		gE: "≧",
		gEl: "⪌",
		gel: "⋛",
		geq: "≥",
		geqq: "≧",
		geqslant: "⩾",
		gescc: "⪩",
		ges: "⩾",
		gesdot: "⪀",
		gesdoto: "⪂",
		gesdotol: "⪄",
		gesl: "⋛︀",
		gesles: "⪔",
		Gfr: "𝔊",
		gfr: "𝔤",
		gg: "≫",
		Gg: "⋙",
		ggg: "⋙",
		gimel: "ℷ",
		GJcy: "Ѓ",
		gjcy: "ѓ",
		gla: "⪥",
		gl: "≷",
		glE: "⪒",
		glj: "⪤",
		gnap: "⪊",
		gnapprox: "⪊",
		gne: "⪈",
		gnE: "≩",
		gneq: "⪈",
		gneqq: "≩",
		gnsim: "⋧",
		Gopf: "𝔾",
		gopf: "𝕘",
		grave: "`",
		GreaterEqual: "≥",
		GreaterEqualLess: "⋛",
		GreaterFullEqual: "≧",
		GreaterGreater: "⪢",
		GreaterLess: "≷",
		GreaterSlantEqual: "⩾",
		GreaterTilde: "≳",
		Gscr: "𝒢",
		gscr: "ℊ",
		gsim: "≳",
		gsime: "⪎",
		gsiml: "⪐",
		gtcc: "⪧",
		gtcir: "⩺",
		gt: ">",
		GT: ">",
		Gt: "≫",
		gtdot: "⋗",
		gtlPar: "⦕",
		gtquest: "⩼",
		gtrapprox: "⪆",
		gtrarr: "⥸",
		gtrdot: "⋗",
		gtreqless: "⋛",
		gtreqqless: "⪌",
		gtrless: "≷",
		gtrsim: "≳",
		gvertneqq: "≩︀",
		gvnE: "≩︀",
		Hacek: "ˇ",
		hairsp: " ",
		half: "½",
		hamilt: "ℋ",
		HARDcy: "Ъ",
		hardcy: "ъ",
		harrcir: "⥈",
		harr: "↔",
		hArr: "⇔",
		harrw: "↭",
		Hat: "^",
		hbar: "ℏ",
		Hcirc: "Ĥ",
		hcirc: "ĥ",
		hearts: "♥",
		heartsuit: "♥",
		hellip: "…",
		hercon: "⊹",
		hfr: "𝔥",
		Hfr: "ℌ",
		HilbertSpace: "ℋ",
		hksearow: "⤥",
		hkswarow: "⤦",
		hoarr: "⇿",
		homtht: "∻",
		hookleftarrow: "↩",
		hookrightarrow: "↪",
		hopf: "𝕙",
		Hopf: "ℍ",
		horbar: "―",
		HorizontalLine: "─",
		hscr: "𝒽",
		Hscr: "ℋ",
		hslash: "ℏ",
		Hstrok: "Ħ",
		hstrok: "ħ",
		HumpDownHump: "≎",
		HumpEqual: "≏",
		hybull: "⁃",
		hyphen: "‐",
		Iacute: "Í",
		iacute: "í",
		ic: "⁣",
		Icirc: "Î",
		icirc: "î",
		Icy: "И",
		icy: "и",
		Idot: "İ",
		IEcy: "Е",
		iecy: "е",
		iexcl: "¡",
		iff: "⇔",
		ifr: "𝔦",
		Ifr: "ℑ",
		Igrave: "Ì",
		igrave: "ì",
		ii: "ⅈ",
		iiiint: "⨌",
		iiint: "∭",
		iinfin: "⧜",
		iiota: "℩",
		IJlig: "Ĳ",
		ijlig: "ĳ",
		Imacr: "Ī",
		imacr: "ī",
		image: "ℑ",
		ImaginaryI: "ⅈ",
		imagline: "ℐ",
		imagpart: "ℑ",
		imath: "ı",
		Im: "ℑ",
		imof: "⊷",
		imped: "Ƶ",
		Implies: "⇒",
		incare: "℅",
		in: "∈",
		infin: "∞",
		infintie: "⧝",
		inodot: "ı",
		intcal: "⊺",
		int: "∫",
		Int: "∬",
		integers: "ℤ",
		Integral: "∫",
		intercal: "⊺",
		Intersection: "⋂",
		intlarhk: "⨗",
		intprod: "⨼",
		InvisibleComma: "⁣",
		InvisibleTimes: "⁢",
		IOcy: "Ё",
		iocy: "ё",
		Iogon: "Į",
		iogon: "į",
		Iopf: "𝕀",
		iopf: "𝕚",
		Iota: "Ι",
		iota: "ι",
		iprod: "⨼",
		iquest: "¿",
		iscr: "𝒾",
		Iscr: "ℐ",
		isin: "∈",
		isindot: "⋵",
		isinE: "⋹",
		isins: "⋴",
		isinsv: "⋳",
		isinv: "∈",
		it: "⁢",
		Itilde: "Ĩ",
		itilde: "ĩ",
		Iukcy: "І",
		iukcy: "і",
		Iuml: "Ï",
		iuml: "ï",
		Jcirc: "Ĵ",
		jcirc: "ĵ",
		Jcy: "Й",
		jcy: "й",
		Jfr: "𝔍",
		jfr: "𝔧",
		jmath: "ȷ",
		Jopf: "𝕁",
		jopf: "𝕛",
		Jscr: "𝒥",
		jscr: "𝒿",
		Jsercy: "Ј",
		jsercy: "ј",
		Jukcy: "Є",
		jukcy: "є",
		Kappa: "Κ",
		kappa: "κ",
		kappav: "ϰ",
		Kcedil: "Ķ",
		kcedil: "ķ",
		Kcy: "К",
		kcy: "к",
		Kfr: "𝔎",
		kfr: "𝔨",
		kgreen: "ĸ",
		KHcy: "Х",
		khcy: "х",
		KJcy: "Ќ",
		kjcy: "ќ",
		Kopf: "𝕂",
		kopf: "𝕜",
		Kscr: "𝒦",
		kscr: "𝓀",
		lAarr: "⇚",
		Lacute: "Ĺ",
		lacute: "ĺ",
		laemptyv: "⦴",
		lagran: "ℒ",
		Lambda: "Λ",
		lambda: "λ",
		lang: "⟨",
		Lang: "⟪",
		langd: "⦑",
		langle: "⟨",
		lap: "⪅",
		Laplacetrf: "ℒ",
		laquo: "«",
		larrb: "⇤",
		larrbfs: "⤟",
		larr: "←",
		Larr: "↞",
		lArr: "⇐",
		larrfs: "⤝",
		larrhk: "↩",
		larrlp: "↫",
		larrpl: "⤹",
		larrsim: "⥳",
		larrtl: "↢",
		latail: "⤙",
		lAtail: "⤛",
		lat: "⪫",
		late: "⪭",
		lates: "⪭︀",
		lbarr: "⤌",
		lBarr: "⤎",
		lbbrk: "❲",
		lbrace: "{",
		lbrack: "[",
		lbrke: "⦋",
		lbrksld: "⦏",
		lbrkslu: "⦍",
		Lcaron: "Ľ",
		lcaron: "ľ",
		Lcedil: "Ļ",
		lcedil: "ļ",
		lceil: "⌈",
		lcub: "{",
		Lcy: "Л",
		lcy: "л",
		ldca: "⤶",
		ldquo: "“",
		ldquor: "„",
		ldrdhar: "⥧",
		ldrushar: "⥋",
		ldsh: "↲",
		le: "≤",
		lE: "≦",
		LeftAngleBracket: "⟨",
		LeftArrowBar: "⇤",
		leftarrow: "←",
		LeftArrow: "←",
		Leftarrow: "⇐",
		LeftArrowRightArrow: "⇆",
		leftarrowtail: "↢",
		LeftCeiling: "⌈",
		LeftDoubleBracket: "⟦",
		LeftDownTeeVector: "⥡",
		LeftDownVectorBar: "⥙",
		LeftDownVector: "⇃",
		LeftFloor: "⌊",
		leftharpoondown: "↽",
		leftharpoonup: "↼",
		leftleftarrows: "⇇",
		leftrightarrow: "↔",
		LeftRightArrow: "↔",
		Leftrightarrow: "⇔",
		leftrightarrows: "⇆",
		leftrightharpoons: "⇋",
		leftrightsquigarrow: "↭",
		LeftRightVector: "⥎",
		LeftTeeArrow: "↤",
		LeftTee: "⊣",
		LeftTeeVector: "⥚",
		leftthreetimes: "⋋",
		LeftTriangleBar: "⧏",
		LeftTriangle: "⊲",
		LeftTriangleEqual: "⊴",
		LeftUpDownVector: "⥑",
		LeftUpTeeVector: "⥠",
		LeftUpVectorBar: "⥘",
		LeftUpVector: "↿",
		LeftVectorBar: "⥒",
		LeftVector: "↼",
		lEg: "⪋",
		leg: "⋚",
		leq: "≤",
		leqq: "≦",
		leqslant: "⩽",
		lescc: "⪨",
		les: "⩽",
		lesdot: "⩿",
		lesdoto: "⪁",
		lesdotor: "⪃",
		lesg: "⋚︀",
		lesges: "⪓",
		lessapprox: "⪅",
		lessdot: "⋖",
		lesseqgtr: "⋚",
		lesseqqgtr: "⪋",
		LessEqualGreater: "⋚",
		LessFullEqual: "≦",
		LessGreater: "≶",
		lessgtr: "≶",
		LessLess: "⪡",
		lesssim: "≲",
		LessSlantEqual: "⩽",
		LessTilde: "≲",
		lfisht: "⥼",
		lfloor: "⌊",
		Lfr: "𝔏",
		lfr: "𝔩",
		lg: "≶",
		lgE: "⪑",
		lHar: "⥢",
		lhard: "↽",
		lharu: "↼",
		lharul: "⥪",
		lhblk: "▄",
		LJcy: "Љ",
		ljcy: "љ",
		llarr: "⇇",
		ll: "≪",
		Ll: "⋘",
		llcorner: "⌞",
		Lleftarrow: "⇚",
		llhard: "⥫",
		lltri: "◺",
		Lmidot: "Ŀ",
		lmidot: "ŀ",
		lmoustache: "⎰",
		lmoust: "⎰",
		lnap: "⪉",
		lnapprox: "⪉",
		lne: "⪇",
		lnE: "≨",
		lneq: "⪇",
		lneqq: "≨",
		lnsim: "⋦",
		loang: "⟬",
		loarr: "⇽",
		lobrk: "⟦",
		longleftarrow: "⟵",
		LongLeftArrow: "⟵",
		Longleftarrow: "⟸",
		longleftrightarrow: "⟷",
		LongLeftRightArrow: "⟷",
		Longleftrightarrow: "⟺",
		longmapsto: "⟼",
		longrightarrow: "⟶",
		LongRightArrow: "⟶",
		Longrightarrow: "⟹",
		looparrowleft: "↫",
		looparrowright: "↬",
		lopar: "⦅",
		Lopf: "𝕃",
		lopf: "𝕝",
		loplus: "⨭",
		lotimes: "⨴",
		lowast: "∗",
		lowbar: "_",
		LowerLeftArrow: "↙",
		LowerRightArrow: "↘",
		loz: "◊",
		lozenge: "◊",
		lozf: "⧫",
		lpar: "(",
		lparlt: "⦓",
		lrarr: "⇆",
		lrcorner: "⌟",
		lrhar: "⇋",
		lrhard: "⥭",
		lrm: "‎",
		lrtri: "⊿",
		lsaquo: "‹",
		lscr: "𝓁",
		Lscr: "ℒ",
		lsh: "↰",
		Lsh: "↰",
		lsim: "≲",
		lsime: "⪍",
		lsimg: "⪏",
		lsqb: "[",
		lsquo: "‘",
		lsquor: "‚",
		Lstrok: "Ł",
		lstrok: "ł",
		ltcc: "⪦",
		ltcir: "⩹",
		lt: "<",
		LT: "<",
		Lt: "≪",
		ltdot: "⋖",
		lthree: "⋋",
		ltimes: "⋉",
		ltlarr: "⥶",
		ltquest: "⩻",
		ltri: "◃",
		ltrie: "⊴",
		ltrif: "◂",
		ltrPar: "⦖",
		lurdshar: "⥊",
		luruhar: "⥦",
		lvertneqq: "≨︀",
		lvnE: "≨︀",
		macr: "¯",
		male: "♂",
		malt: "✠",
		maltese: "✠",
		Map: "⤅",
		map: "↦",
		mapsto: "↦",
		mapstodown: "↧",
		mapstoleft: "↤",
		mapstoup: "↥",
		marker: "▮",
		mcomma: "⨩",
		Mcy: "М",
		mcy: "м",
		mdash: "—",
		mDDot: "∺",
		measuredangle: "∡",
		MediumSpace: " ",
		Mellintrf: "ℳ",
		Mfr: "𝔐",
		mfr: "𝔪",
		mho: "℧",
		micro: "µ",
		midast: "*",
		midcir: "⫰",
		mid: "∣",
		middot: "·",
		minusb: "⊟",
		minus: "−",
		minusd: "∸",
		minusdu: "⨪",
		MinusPlus: "∓",
		mlcp: "⫛",
		mldr: "…",
		mnplus: "∓",
		models: "⊧",
		Mopf: "𝕄",
		mopf: "𝕞",
		mp: "∓",
		mscr: "𝓂",
		Mscr: "ℳ",
		mstpos: "∾",
		Mu: "Μ",
		mu: "μ",
		multimap: "⊸",
		mumap: "⊸",
		nabla: "∇",
		Nacute: "Ń",
		nacute: "ń",
		nang: "∠⃒",
		nap: "≉",
		napE: "⩰̸",
		napid: "≋̸",
		napos: "ŉ",
		napprox: "≉",
		natural: "♮",
		naturals: "ℕ",
		natur: "♮",
		nbsp: "\xA0",
		nbump: "≎̸",
		nbumpe: "≏̸",
		ncap: "⩃",
		Ncaron: "Ň",
		ncaron: "ň",
		Ncedil: "Ņ",
		ncedil: "ņ",
		ncong: "≇",
		ncongdot: "⩭̸",
		ncup: "⩂",
		Ncy: "Н",
		ncy: "н",
		ndash: "–",
		nearhk: "⤤",
		nearr: "↗",
		neArr: "⇗",
		nearrow: "↗",
		ne: "≠",
		nedot: "≐̸",
		NegativeMediumSpace: "​",
		NegativeThickSpace: "​",
		NegativeThinSpace: "​",
		NegativeVeryThinSpace: "​",
		nequiv: "≢",
		nesear: "⤨",
		nesim: "≂̸",
		NestedGreaterGreater: "≫",
		NestedLessLess: "≪",
		NewLine: "\n",
		nexist: "∄",
		nexists: "∄",
		Nfr: "𝔑",
		nfr: "𝔫",
		ngE: "≧̸",
		nge: "≱",
		ngeq: "≱",
		ngeqq: "≧̸",
		ngeqslant: "⩾̸",
		nges: "⩾̸",
		nGg: "⋙̸",
		ngsim: "≵",
		nGt: "≫⃒",
		ngt: "≯",
		ngtr: "≯",
		nGtv: "≫̸",
		nharr: "↮",
		nhArr: "⇎",
		nhpar: "⫲",
		ni: "∋",
		nis: "⋼",
		nisd: "⋺",
		niv: "∋",
		NJcy: "Њ",
		njcy: "њ",
		nlarr: "↚",
		nlArr: "⇍",
		nldr: "‥",
		nlE: "≦̸",
		nle: "≰",
		nleftarrow: "↚",
		nLeftarrow: "⇍",
		nleftrightarrow: "↮",
		nLeftrightarrow: "⇎",
		nleq: "≰",
		nleqq: "≦̸",
		nleqslant: "⩽̸",
		nles: "⩽̸",
		nless: "≮",
		nLl: "⋘̸",
		nlsim: "≴",
		nLt: "≪⃒",
		nlt: "≮",
		nltri: "⋪",
		nltrie: "⋬",
		nLtv: "≪̸",
		nmid: "∤",
		NoBreak: "⁠",
		NonBreakingSpace: "\xA0",
		nopf: "𝕟",
		Nopf: "ℕ",
		Not: "⫬",
		not: "¬",
		NotCongruent: "≢",
		NotCupCap: "≭",
		NotDoubleVerticalBar: "∦",
		NotElement: "∉",
		NotEqual: "≠",
		NotEqualTilde: "≂̸",
		NotExists: "∄",
		NotGreater: "≯",
		NotGreaterEqual: "≱",
		NotGreaterFullEqual: "≧̸",
		NotGreaterGreater: "≫̸",
		NotGreaterLess: "≹",
		NotGreaterSlantEqual: "⩾̸",
		NotGreaterTilde: "≵",
		NotHumpDownHump: "≎̸",
		NotHumpEqual: "≏̸",
		notin: "∉",
		notindot: "⋵̸",
		notinE: "⋹̸",
		notinva: "∉",
		notinvb: "⋷",
		notinvc: "⋶",
		NotLeftTriangleBar: "⧏̸",
		NotLeftTriangle: "⋪",
		NotLeftTriangleEqual: "⋬",
		NotLess: "≮",
		NotLessEqual: "≰",
		NotLessGreater: "≸",
		NotLessLess: "≪̸",
		NotLessSlantEqual: "⩽̸",
		NotLessTilde: "≴",
		NotNestedGreaterGreater: "⪢̸",
		NotNestedLessLess: "⪡̸",
		notni: "∌",
		notniva: "∌",
		notnivb: "⋾",
		notnivc: "⋽",
		NotPrecedes: "⊀",
		NotPrecedesEqual: "⪯̸",
		NotPrecedesSlantEqual: "⋠",
		NotReverseElement: "∌",
		NotRightTriangleBar: "⧐̸",
		NotRightTriangle: "⋫",
		NotRightTriangleEqual: "⋭",
		NotSquareSubset: "⊏̸",
		NotSquareSubsetEqual: "⋢",
		NotSquareSuperset: "⊐̸",
		NotSquareSupersetEqual: "⋣",
		NotSubset: "⊂⃒",
		NotSubsetEqual: "⊈",
		NotSucceeds: "⊁",
		NotSucceedsEqual: "⪰̸",
		NotSucceedsSlantEqual: "⋡",
		NotSucceedsTilde: "≿̸",
		NotSuperset: "⊃⃒",
		NotSupersetEqual: "⊉",
		NotTilde: "≁",
		NotTildeEqual: "≄",
		NotTildeFullEqual: "≇",
		NotTildeTilde: "≉",
		NotVerticalBar: "∤",
		nparallel: "∦",
		npar: "∦",
		nparsl: "⫽⃥",
		npart: "∂̸",
		npolint: "⨔",
		npr: "⊀",
		nprcue: "⋠",
		nprec: "⊀",
		npreceq: "⪯̸",
		npre: "⪯̸",
		nrarrc: "⤳̸",
		nrarr: "↛",
		nrArr: "⇏",
		nrarrw: "↝̸",
		nrightarrow: "↛",
		nRightarrow: "⇏",
		nrtri: "⋫",
		nrtrie: "⋭",
		nsc: "⊁",
		nsccue: "⋡",
		nsce: "⪰̸",
		Nscr: "𝒩",
		nscr: "𝓃",
		nshortmid: "∤",
		nshortparallel: "∦",
		nsim: "≁",
		nsime: "≄",
		nsimeq: "≄",
		nsmid: "∤",
		nspar: "∦",
		nsqsube: "⋢",
		nsqsupe: "⋣",
		nsub: "⊄",
		nsubE: "⫅̸",
		nsube: "⊈",
		nsubset: "⊂⃒",
		nsubseteq: "⊈",
		nsubseteqq: "⫅̸",
		nsucc: "⊁",
		nsucceq: "⪰̸",
		nsup: "⊅",
		nsupE: "⫆̸",
		nsupe: "⊉",
		nsupset: "⊃⃒",
		nsupseteq: "⊉",
		nsupseteqq: "⫆̸",
		ntgl: "≹",
		Ntilde: "Ñ",
		ntilde: "ñ",
		ntlg: "≸",
		ntriangleleft: "⋪",
		ntrianglelefteq: "⋬",
		ntriangleright: "⋫",
		ntrianglerighteq: "⋭",
		Nu: "Ν",
		nu: "ν",
		num: "#",
		numero: "№",
		numsp: " ",
		nvap: "≍⃒",
		nvdash: "⊬",
		nvDash: "⊭",
		nVdash: "⊮",
		nVDash: "⊯",
		nvge: "≥⃒",
		nvgt: ">⃒",
		nvHarr: "⤄",
		nvinfin: "⧞",
		nvlArr: "⤂",
		nvle: "≤⃒",
		nvlt: "<⃒",
		nvltrie: "⊴⃒",
		nvrArr: "⤃",
		nvrtrie: "⊵⃒",
		nvsim: "∼⃒",
		nwarhk: "⤣",
		nwarr: "↖",
		nwArr: "⇖",
		nwarrow: "↖",
		nwnear: "⤧",
		Oacute: "Ó",
		oacute: "ó",
		oast: "⊛",
		Ocirc: "Ô",
		ocirc: "ô",
		ocir: "⊚",
		Ocy: "О",
		ocy: "о",
		odash: "⊝",
		Odblac: "Ő",
		odblac: "ő",
		odiv: "⨸",
		odot: "⊙",
		odsold: "⦼",
		OElig: "Œ",
		oelig: "œ",
		ofcir: "⦿",
		Ofr: "𝔒",
		ofr: "𝔬",
		ogon: "˛",
		Ograve: "Ò",
		ograve: "ò",
		ogt: "⧁",
		ohbar: "⦵",
		ohm: "Ω",
		oint: "∮",
		olarr: "↺",
		olcir: "⦾",
		olcross: "⦻",
		oline: "‾",
		olt: "⧀",
		Omacr: "Ō",
		omacr: "ō",
		Omega: "Ω",
		omega: "ω",
		Omicron: "Ο",
		omicron: "ο",
		omid: "⦶",
		ominus: "⊖",
		Oopf: "𝕆",
		oopf: "𝕠",
		opar: "⦷",
		OpenCurlyDoubleQuote: "“",
		OpenCurlyQuote: "‘",
		operp: "⦹",
		oplus: "⊕",
		orarr: "↻",
		Or: "⩔",
		or: "∨",
		ord: "⩝",
		order: "ℴ",
		orderof: "ℴ",
		ordf: "ª",
		ordm: "º",
		origof: "⊶",
		oror: "⩖",
		orslope: "⩗",
		orv: "⩛",
		oS: "Ⓢ",
		Oscr: "𝒪",
		oscr: "ℴ",
		Oslash: "Ø",
		oslash: "ø",
		osol: "⊘",
		Otilde: "Õ",
		otilde: "õ",
		otimesas: "⨶",
		Otimes: "⨷",
		otimes: "⊗",
		Ouml: "Ö",
		ouml: "ö",
		ovbar: "⌽",
		OverBar: "‾",
		OverBrace: "⏞",
		OverBracket: "⎴",
		OverParenthesis: "⏜",
		para: "¶",
		parallel: "∥",
		par: "∥",
		parsim: "⫳",
		parsl: "⫽",
		part: "∂",
		PartialD: "∂",
		Pcy: "П",
		pcy: "п",
		percnt: "%",
		period: ".",
		permil: "‰",
		perp: "⊥",
		pertenk: "‱",
		Pfr: "𝔓",
		pfr: "𝔭",
		Phi: "Φ",
		phi: "φ",
		phiv: "ϕ",
		phmmat: "ℳ",
		phone: "☎",
		Pi: "Π",
		pi: "π",
		pitchfork: "⋔",
		piv: "ϖ",
		planck: "ℏ",
		planckh: "ℎ",
		plankv: "ℏ",
		plusacir: "⨣",
		plusb: "⊞",
		pluscir: "⨢",
		plus: "+",
		plusdo: "∔",
		plusdu: "⨥",
		pluse: "⩲",
		PlusMinus: "±",
		plusmn: "±",
		plussim: "⨦",
		plustwo: "⨧",
		pm: "±",
		Poincareplane: "ℌ",
		pointint: "⨕",
		popf: "𝕡",
		Popf: "ℙ",
		pound: "£",
		prap: "⪷",
		Pr: "⪻",
		pr: "≺",
		prcue: "≼",
		precapprox: "⪷",
		prec: "≺",
		preccurlyeq: "≼",
		Precedes: "≺",
		PrecedesEqual: "⪯",
		PrecedesSlantEqual: "≼",
		PrecedesTilde: "≾",
		preceq: "⪯",
		precnapprox: "⪹",
		precneqq: "⪵",
		precnsim: "⋨",
		pre: "⪯",
		prE: "⪳",
		precsim: "≾",
		prime: "′",
		Prime: "″",
		primes: "ℙ",
		prnap: "⪹",
		prnE: "⪵",
		prnsim: "⋨",
		prod: "∏",
		Product: "∏",
		profalar: "⌮",
		profline: "⌒",
		profsurf: "⌓",
		prop: "∝",
		Proportional: "∝",
		Proportion: "∷",
		propto: "∝",
		prsim: "≾",
		prurel: "⊰",
		Pscr: "𝒫",
		pscr: "𝓅",
		Psi: "Ψ",
		psi: "ψ",
		puncsp: " ",
		Qfr: "𝔔",
		qfr: "𝔮",
		qint: "⨌",
		qopf: "𝕢",
		Qopf: "ℚ",
		qprime: "⁗",
		Qscr: "𝒬",
		qscr: "𝓆",
		quaternions: "ℍ",
		quatint: "⨖",
		quest: "?",
		questeq: "≟",
		quot: "\"",
		QUOT: "\"",
		rAarr: "⇛",
		race: "∽̱",
		Racute: "Ŕ",
		racute: "ŕ",
		radic: "√",
		raemptyv: "⦳",
		rang: "⟩",
		Rang: "⟫",
		rangd: "⦒",
		range: "⦥",
		rangle: "⟩",
		raquo: "»",
		rarrap: "⥵",
		rarrb: "⇥",
		rarrbfs: "⤠",
		rarrc: "⤳",
		rarr: "→",
		Rarr: "↠",
		rArr: "⇒",
		rarrfs: "⤞",
		rarrhk: "↪",
		rarrlp: "↬",
		rarrpl: "⥅",
		rarrsim: "⥴",
		Rarrtl: "⤖",
		rarrtl: "↣",
		rarrw: "↝",
		ratail: "⤚",
		rAtail: "⤜",
		ratio: "∶",
		rationals: "ℚ",
		rbarr: "⤍",
		rBarr: "⤏",
		RBarr: "⤐",
		rbbrk: "❳",
		rbrace: "}",
		rbrack: "]",
		rbrke: "⦌",
		rbrksld: "⦎",
		rbrkslu: "⦐",
		Rcaron: "Ř",
		rcaron: "ř",
		Rcedil: "Ŗ",
		rcedil: "ŗ",
		rceil: "⌉",
		rcub: "}",
		Rcy: "Р",
		rcy: "р",
		rdca: "⤷",
		rdldhar: "⥩",
		rdquo: "”",
		rdquor: "”",
		rdsh: "↳",
		real: "ℜ",
		realine: "ℛ",
		realpart: "ℜ",
		reals: "ℝ",
		Re: "ℜ",
		rect: "▭",
		reg: "®",
		REG: "®",
		ReverseElement: "∋",
		ReverseEquilibrium: "⇋",
		ReverseUpEquilibrium: "⥯",
		rfisht: "⥽",
		rfloor: "⌋",
		rfr: "𝔯",
		Rfr: "ℜ",
		rHar: "⥤",
		rhard: "⇁",
		rharu: "⇀",
		rharul: "⥬",
		Rho: "Ρ",
		rho: "ρ",
		rhov: "ϱ",
		RightAngleBracket: "⟩",
		RightArrowBar: "⇥",
		rightarrow: "→",
		RightArrow: "→",
		Rightarrow: "⇒",
		RightArrowLeftArrow: "⇄",
		rightarrowtail: "↣",
		RightCeiling: "⌉",
		RightDoubleBracket: "⟧",
		RightDownTeeVector: "⥝",
		RightDownVectorBar: "⥕",
		RightDownVector: "⇂",
		RightFloor: "⌋",
		rightharpoondown: "⇁",
		rightharpoonup: "⇀",
		rightleftarrows: "⇄",
		rightleftharpoons: "⇌",
		rightrightarrows: "⇉",
		rightsquigarrow: "↝",
		RightTeeArrow: "↦",
		RightTee: "⊢",
		RightTeeVector: "⥛",
		rightthreetimes: "⋌",
		RightTriangleBar: "⧐",
		RightTriangle: "⊳",
		RightTriangleEqual: "⊵",
		RightUpDownVector: "⥏",
		RightUpTeeVector: "⥜",
		RightUpVectorBar: "⥔",
		RightUpVector: "↾",
		RightVectorBar: "⥓",
		RightVector: "⇀",
		ring: "˚",
		risingdotseq: "≓",
		rlarr: "⇄",
		rlhar: "⇌",
		rlm: "‏",
		rmoustache: "⎱",
		rmoust: "⎱",
		rnmid: "⫮",
		roang: "⟭",
		roarr: "⇾",
		robrk: "⟧",
		ropar: "⦆",
		ropf: "𝕣",
		Ropf: "ℝ",
		roplus: "⨮",
		rotimes: "⨵",
		RoundImplies: "⥰",
		rpar: ")",
		rpargt: "⦔",
		rppolint: "⨒",
		rrarr: "⇉",
		Rrightarrow: "⇛",
		rsaquo: "›",
		rscr: "𝓇",
		Rscr: "ℛ",
		rsh: "↱",
		Rsh: "↱",
		rsqb: "]",
		rsquo: "’",
		rsquor: "’",
		rthree: "⋌",
		rtimes: "⋊",
		rtri: "▹",
		rtrie: "⊵",
		rtrif: "▸",
		rtriltri: "⧎",
		RuleDelayed: "⧴",
		ruluhar: "⥨",
		rx: "℞",
		Sacute: "Ś",
		sacute: "ś",
		sbquo: "‚",
		scap: "⪸",
		Scaron: "Š",
		scaron: "š",
		Sc: "⪼",
		sc: "≻",
		sccue: "≽",
		sce: "⪰",
		scE: "⪴",
		Scedil: "Ş",
		scedil: "ş",
		Scirc: "Ŝ",
		scirc: "ŝ",
		scnap: "⪺",
		scnE: "⪶",
		scnsim: "⋩",
		scpolint: "⨓",
		scsim: "≿",
		Scy: "С",
		scy: "с",
		sdotb: "⊡",
		sdot: "⋅",
		sdote: "⩦",
		searhk: "⤥",
		searr: "↘",
		seArr: "⇘",
		searrow: "↘",
		sect: "§",
		semi: ";",
		seswar: "⤩",
		setminus: "∖",
		setmn: "∖",
		sext: "✶",
		Sfr: "𝔖",
		sfr: "𝔰",
		sfrown: "⌢",
		sharp: "♯",
		SHCHcy: "Щ",
		shchcy: "щ",
		SHcy: "Ш",
		shcy: "ш",
		ShortDownArrow: "↓",
		ShortLeftArrow: "←",
		shortmid: "∣",
		shortparallel: "∥",
		ShortRightArrow: "→",
		ShortUpArrow: "↑",
		shy: "­",
		Sigma: "Σ",
		sigma: "σ",
		sigmaf: "ς",
		sigmav: "ς",
		sim: "∼",
		simdot: "⩪",
		sime: "≃",
		simeq: "≃",
		simg: "⪞",
		simgE: "⪠",
		siml: "⪝",
		simlE: "⪟",
		simne: "≆",
		simplus: "⨤",
		simrarr: "⥲",
		slarr: "←",
		SmallCircle: "∘",
		smallsetminus: "∖",
		smashp: "⨳",
		smeparsl: "⧤",
		smid: "∣",
		smile: "⌣",
		smt: "⪪",
		smte: "⪬",
		smtes: "⪬︀",
		SOFTcy: "Ь",
		softcy: "ь",
		solbar: "⌿",
		solb: "⧄",
		sol: "/",
		Sopf: "𝕊",
		sopf: "𝕤",
		spades: "♠",
		spadesuit: "♠",
		spar: "∥",
		sqcap: "⊓",
		sqcaps: "⊓︀",
		sqcup: "⊔",
		sqcups: "⊔︀",
		Sqrt: "√",
		sqsub: "⊏",
		sqsube: "⊑",
		sqsubset: "⊏",
		sqsubseteq: "⊑",
		sqsup: "⊐",
		sqsupe: "⊒",
		sqsupset: "⊐",
		sqsupseteq: "⊒",
		square: "□",
		Square: "□",
		SquareIntersection: "⊓",
		SquareSubset: "⊏",
		SquareSubsetEqual: "⊑",
		SquareSuperset: "⊐",
		SquareSupersetEqual: "⊒",
		SquareUnion: "⊔",
		squarf: "▪",
		squ: "□",
		squf: "▪",
		srarr: "→",
		Sscr: "𝒮",
		sscr: "𝓈",
		ssetmn: "∖",
		ssmile: "⌣",
		sstarf: "⋆",
		Star: "⋆",
		star: "☆",
		starf: "★",
		straightepsilon: "ϵ",
		straightphi: "ϕ",
		strns: "¯",
		sub: "⊂",
		Sub: "⋐",
		subdot: "⪽",
		subE: "⫅",
		sube: "⊆",
		subedot: "⫃",
		submult: "⫁",
		subnE: "⫋",
		subne: "⊊",
		subplus: "⪿",
		subrarr: "⥹",
		subset: "⊂",
		Subset: "⋐",
		subseteq: "⊆",
		subseteqq: "⫅",
		SubsetEqual: "⊆",
		subsetneq: "⊊",
		subsetneqq: "⫋",
		subsim: "⫇",
		subsub: "⫕",
		subsup: "⫓",
		succapprox: "⪸",
		succ: "≻",
		succcurlyeq: "≽",
		Succeeds: "≻",
		SucceedsEqual: "⪰",
		SucceedsSlantEqual: "≽",
		SucceedsTilde: "≿",
		succeq: "⪰",
		succnapprox: "⪺",
		succneqq: "⪶",
		succnsim: "⋩",
		succsim: "≿",
		SuchThat: "∋",
		sum: "∑",
		Sum: "∑",
		sung: "♪",
		sup1: "¹",
		sup2: "²",
		sup3: "³",
		sup: "⊃",
		Sup: "⋑",
		supdot: "⪾",
		supdsub: "⫘",
		supE: "⫆",
		supe: "⊇",
		supedot: "⫄",
		Superset: "⊃",
		SupersetEqual: "⊇",
		suphsol: "⟉",
		suphsub: "⫗",
		suplarr: "⥻",
		supmult: "⫂",
		supnE: "⫌",
		supne: "⊋",
		supplus: "⫀",
		supset: "⊃",
		Supset: "⋑",
		supseteq: "⊇",
		supseteqq: "⫆",
		supsetneq: "⊋",
		supsetneqq: "⫌",
		supsim: "⫈",
		supsub: "⫔",
		supsup: "⫖",
		swarhk: "⤦",
		swarr: "↙",
		swArr: "⇙",
		swarrow: "↙",
		swnwar: "⤪",
		szlig: "ß",
		Tab: "	",
		target: "⌖",
		Tau: "Τ",
		tau: "τ",
		tbrk: "⎴",
		Tcaron: "Ť",
		tcaron: "ť",
		Tcedil: "Ţ",
		tcedil: "ţ",
		Tcy: "Т",
		tcy: "т",
		tdot: "⃛",
		telrec: "⌕",
		Tfr: "𝔗",
		tfr: "𝔱",
		there4: "∴",
		therefore: "∴",
		Therefore: "∴",
		Theta: "Θ",
		theta: "θ",
		thetasym: "ϑ",
		thetav: "ϑ",
		thickapprox: "≈",
		thicksim: "∼",
		ThickSpace: "  ",
		ThinSpace: " ",
		thinsp: " ",
		thkap: "≈",
		thksim: "∼",
		THORN: "Þ",
		thorn: "þ",
		tilde: "˜",
		Tilde: "∼",
		TildeEqual: "≃",
		TildeFullEqual: "≅",
		TildeTilde: "≈",
		timesbar: "⨱",
		timesb: "⊠",
		times: "×",
		timesd: "⨰",
		tint: "∭",
		toea: "⤨",
		topbot: "⌶",
		topcir: "⫱",
		top: "⊤",
		Topf: "𝕋",
		topf: "𝕥",
		topfork: "⫚",
		tosa: "⤩",
		tprime: "‴",
		trade: "™",
		TRADE: "™",
		triangle: "▵",
		triangledown: "▿",
		triangleleft: "◃",
		trianglelefteq: "⊴",
		triangleq: "≜",
		triangleright: "▹",
		trianglerighteq: "⊵",
		tridot: "◬",
		trie: "≜",
		triminus: "⨺",
		TripleDot: "⃛",
		triplus: "⨹",
		trisb: "⧍",
		tritime: "⨻",
		trpezium: "⏢",
		Tscr: "𝒯",
		tscr: "𝓉",
		TScy: "Ц",
		tscy: "ц",
		TSHcy: "Ћ",
		tshcy: "ћ",
		Tstrok: "Ŧ",
		tstrok: "ŧ",
		twixt: "≬",
		twoheadleftarrow: "↞",
		twoheadrightarrow: "↠",
		Uacute: "Ú",
		uacute: "ú",
		uarr: "↑",
		Uarr: "↟",
		uArr: "⇑",
		Uarrocir: "⥉",
		Ubrcy: "Ў",
		ubrcy: "ў",
		Ubreve: "Ŭ",
		ubreve: "ŭ",
		Ucirc: "Û",
		ucirc: "û",
		Ucy: "У",
		ucy: "у",
		udarr: "⇅",
		Udblac: "Ű",
		udblac: "ű",
		udhar: "⥮",
		ufisht: "⥾",
		Ufr: "𝔘",
		ufr: "𝔲",
		Ugrave: "Ù",
		ugrave: "ù",
		uHar: "⥣",
		uharl: "↿",
		uharr: "↾",
		uhblk: "▀",
		ulcorn: "⌜",
		ulcorner: "⌜",
		ulcrop: "⌏",
		ultri: "◸",
		Umacr: "Ū",
		umacr: "ū",
		uml: "¨",
		UnderBar: "_",
		UnderBrace: "⏟",
		UnderBracket: "⎵",
		UnderParenthesis: "⏝",
		Union: "⋃",
		UnionPlus: "⊎",
		Uogon: "Ų",
		uogon: "ų",
		Uopf: "𝕌",
		uopf: "𝕦",
		UpArrowBar: "⤒",
		uparrow: "↑",
		UpArrow: "↑",
		Uparrow: "⇑",
		UpArrowDownArrow: "⇅",
		updownarrow: "↕",
		UpDownArrow: "↕",
		Updownarrow: "⇕",
		UpEquilibrium: "⥮",
		upharpoonleft: "↿",
		upharpoonright: "↾",
		uplus: "⊎",
		UpperLeftArrow: "↖",
		UpperRightArrow: "↗",
		upsi: "υ",
		Upsi: "ϒ",
		upsih: "ϒ",
		Upsilon: "Υ",
		upsilon: "υ",
		UpTeeArrow: "↥",
		UpTee: "⊥",
		upuparrows: "⇈",
		urcorn: "⌝",
		urcorner: "⌝",
		urcrop: "⌎",
		Uring: "Ů",
		uring: "ů",
		urtri: "◹",
		Uscr: "𝒰",
		uscr: "𝓊",
		utdot: "⋰",
		Utilde: "Ũ",
		utilde: "ũ",
		utri: "▵",
		utrif: "▴",
		uuarr: "⇈",
		Uuml: "Ü",
		uuml: "ü",
		uwangle: "⦧",
		vangrt: "⦜",
		varepsilon: "ϵ",
		varkappa: "ϰ",
		varnothing: "∅",
		varphi: "ϕ",
		varpi: "ϖ",
		varpropto: "∝",
		varr: "↕",
		vArr: "⇕",
		varrho: "ϱ",
		varsigma: "ς",
		varsubsetneq: "⊊︀",
		varsubsetneqq: "⫋︀",
		varsupsetneq: "⊋︀",
		varsupsetneqq: "⫌︀",
		vartheta: "ϑ",
		vartriangleleft: "⊲",
		vartriangleright: "⊳",
		vBar: "⫨",
		Vbar: "⫫",
		vBarv: "⫩",
		Vcy: "В",
		vcy: "в",
		vdash: "⊢",
		vDash: "⊨",
		Vdash: "⊩",
		VDash: "⊫",
		Vdashl: "⫦",
		veebar: "⊻",
		vee: "∨",
		Vee: "⋁",
		veeeq: "≚",
		vellip: "⋮",
		verbar: "|",
		Verbar: "‖",
		vert: "|",
		Vert: "‖",
		VerticalBar: "∣",
		VerticalLine: "|",
		VerticalSeparator: "❘",
		VerticalTilde: "≀",
		VeryThinSpace: " ",
		Vfr: "𝔙",
		vfr: "𝔳",
		vltri: "⊲",
		vnsub: "⊂⃒",
		vnsup: "⊃⃒",
		Vopf: "𝕍",
		vopf: "𝕧",
		vprop: "∝",
		vrtri: "⊳",
		Vscr: "𝒱",
		vscr: "𝓋",
		vsubnE: "⫋︀",
		vsubne: "⊊︀",
		vsupnE: "⫌︀",
		vsupne: "⊋︀",
		Vvdash: "⊪",
		vzigzag: "⦚",
		Wcirc: "Ŵ",
		wcirc: "ŵ",
		wedbar: "⩟",
		wedge: "∧",
		Wedge: "⋀",
		wedgeq: "≙",
		weierp: "℘",
		Wfr: "𝔚",
		wfr: "𝔴",
		Wopf: "𝕎",
		wopf: "𝕨",
		wp: "℘",
		wr: "≀",
		wreath: "≀",
		Wscr: "𝒲",
		wscr: "𝓌",
		xcap: "⋂",
		xcirc: "◯",
		xcup: "⋃",
		xdtri: "▽",
		Xfr: "𝔛",
		xfr: "𝔵",
		xharr: "⟷",
		xhArr: "⟺",
		Xi: "Ξ",
		xi: "ξ",
		xlarr: "⟵",
		xlArr: "⟸",
		xmap: "⟼",
		xnis: "⋻",
		xodot: "⨀",
		Xopf: "𝕏",
		xopf: "𝕩",
		xoplus: "⨁",
		xotime: "⨂",
		xrarr: "⟶",
		xrArr: "⟹",
		Xscr: "𝒳",
		xscr: "𝓍",
		xsqcup: "⨆",
		xuplus: "⨄",
		xutri: "△",
		xvee: "⋁",
		xwedge: "⋀",
		Yacute: "Ý",
		yacute: "ý",
		YAcy: "Я",
		yacy: "я",
		Ycirc: "Ŷ",
		ycirc: "ŷ",
		Ycy: "Ы",
		ycy: "ы",
		yen: "¥",
		Yfr: "𝔜",
		yfr: "𝔶",
		YIcy: "Ї",
		yicy: "ї",
		Yopf: "𝕐",
		yopf: "𝕪",
		Yscr: "𝒴",
		yscr: "𝓎",
		YUcy: "Ю",
		yucy: "ю",
		yuml: "ÿ",
		Yuml: "Ÿ",
		Zacute: "Ź",
		zacute: "ź",
		Zcaron: "Ž",
		zcaron: "ž",
		Zcy: "З",
		zcy: "з",
		Zdot: "Ż",
		zdot: "ż",
		zeetrf: "ℨ",
		ZeroWidthSpace: "​",
		Zeta: "Ζ",
		zeta: "ζ",
		zfr: "𝔷",
		Zfr: "ℨ",
		ZHcy: "Ж",
		zhcy: "ж",
		zigrarr: "⇝",
		zopf: "𝕫",
		Zopf: "ℤ",
		Zscr: "𝒵",
		zscr: "𝓏",
		zwj: "‍",
		zwnj: "‌"
	};
} });
var require_entities2 = __commonJS({ "node_modules/markdown-it/lib/common/entities.js"(exports, module) {
	"use strict";
	module.exports = require_entities();
} });
var require_regex = __commonJS({ "node_modules/uc.micro/categories/P/regex.js"(exports, module) {
	module.exports = /[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061E\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166D\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B5A-\u1B60\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4E\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDF55-\uDF59]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9]|\uD805[\uDC4B-\uDC4F\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDF3C-\uDF3E]|\uD806[\uDC3B\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8]|\uD809[\uDC70-\uDC74]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDE97-\uDE9A]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD83A[\uDD5E\uDD5F]/;
} });
var require_encode = __commonJS({ "node_modules/mdurl/encode.js"(exports, module) {
	"use strict";
	var encodeCache = {};
	function getEncodeCache(exclude) {
		var i, ch, cache = encodeCache[exclude];
		if (cache) return cache;
		cache = encodeCache[exclude] = [];
		for (i = 0; i < 128; i++) {
			ch = String.fromCharCode(i);
			if (/^[0-9a-z]$/i.test(ch)) cache.push(ch);
			else cache.push("%" + ("0" + i.toString(16).toUpperCase()).slice(-2));
		}
		for (i = 0; i < exclude.length; i++) cache[exclude.charCodeAt(i)] = exclude[i];
		return cache;
	}
	function encode(string, exclude, keepEscaped) {
		var i, l, code2, nextCode, cache, result = "";
		if (typeof exclude !== "string") {
			keepEscaped = exclude;
			exclude = encode.defaultChars;
		}
		if (typeof keepEscaped === "undefined") keepEscaped = true;
		cache = getEncodeCache(exclude);
		for (i = 0, l = string.length; i < l; i++) {
			code2 = string.charCodeAt(i);
			if (keepEscaped && code2 === 37 && i + 2 < l) {
				if (/^[0-9a-f]{2}$/i.test(string.slice(i + 1, i + 3))) {
					result += string.slice(i, i + 3);
					i += 2;
					continue;
				}
			}
			if (code2 < 128) {
				result += cache[code2];
				continue;
			}
			if (code2 >= 55296 && code2 <= 57343) {
				if (code2 >= 55296 && code2 <= 56319 && i + 1 < l) {
					nextCode = string.charCodeAt(i + 1);
					if (nextCode >= 56320 && nextCode <= 57343) {
						result += encodeURIComponent(string[i] + string[i + 1]);
						i++;
						continue;
					}
				}
				result += "%EF%BF%BD";
				continue;
			}
			result += encodeURIComponent(string[i]);
		}
		return result;
	}
	encode.defaultChars = ";/?:@&=+$,-_.!~*'()#";
	encode.componentChars = "-_.!~*'()";
	module.exports = encode;
} });
var require_decode = __commonJS({ "node_modules/mdurl/decode.js"(exports, module) {
	"use strict";
	var decodeCache = {};
	function getDecodeCache(exclude) {
		var i, ch, cache = decodeCache[exclude];
		if (cache) return cache;
		cache = decodeCache[exclude] = [];
		for (i = 0; i < 128; i++) {
			ch = String.fromCharCode(i);
			cache.push(ch);
		}
		for (i = 0; i < exclude.length; i++) {
			ch = exclude.charCodeAt(i);
			cache[ch] = "%" + ("0" + ch.toString(16).toUpperCase()).slice(-2);
		}
		return cache;
	}
	function decode(string, exclude) {
		var cache;
		if (typeof exclude !== "string") exclude = decode.defaultChars;
		cache = getDecodeCache(exclude);
		return string.replace(/(%[a-f0-9]{2})+/gi, function(seq) {
			var i, l, b1, b2, b3, b4, chr, result = "";
			for (i = 0, l = seq.length; i < l; i += 3) {
				b1 = parseInt(seq.slice(i + 1, i + 3), 16);
				if (b1 < 128) {
					result += cache[b1];
					continue;
				}
				if ((b1 & 224) === 192 && i + 3 < l) {
					b2 = parseInt(seq.slice(i + 4, i + 6), 16);
					if ((b2 & 192) === 128) {
						chr = b1 << 6 & 1984 | b2 & 63;
						if (chr < 128) result += "��";
						else result += String.fromCharCode(chr);
						i += 3;
						continue;
					}
				}
				if ((b1 & 240) === 224 && i + 6 < l) {
					b2 = parseInt(seq.slice(i + 4, i + 6), 16);
					b3 = parseInt(seq.slice(i + 7, i + 9), 16);
					if ((b2 & 192) === 128 && (b3 & 192) === 128) {
						chr = b1 << 12 & 61440 | b2 << 6 & 4032 | b3 & 63;
						if (chr < 2048 || chr >= 55296 && chr <= 57343) result += "���";
						else result += String.fromCharCode(chr);
						i += 6;
						continue;
					}
				}
				if ((b1 & 248) === 240 && i + 9 < l) {
					b2 = parseInt(seq.slice(i + 4, i + 6), 16);
					b3 = parseInt(seq.slice(i + 7, i + 9), 16);
					b4 = parseInt(seq.slice(i + 10, i + 12), 16);
					if ((b2 & 192) === 128 && (b3 & 192) === 128 && (b4 & 192) === 128) {
						chr = b1 << 18 & 1835008 | b2 << 12 & 258048 | b3 << 6 & 4032 | b4 & 63;
						if (chr < 65536 || chr > 1114111) result += "����";
						else {
							chr -= 65536;
							result += String.fromCharCode(55296 + (chr >> 10), 56320 + (chr & 1023));
						}
						i += 9;
						continue;
					}
				}
				result += "�";
			}
			return result;
		});
	}
	decode.defaultChars = ";/?:@&=+$,#";
	decode.componentChars = "";
	module.exports = decode;
} });
var require_format = __commonJS({ "node_modules/mdurl/format.js"(exports, module) {
	"use strict";
	module.exports = function format2(url) {
		var result = "";
		result += url.protocol || "";
		result += url.slashes ? "//" : "";
		result += url.auth ? url.auth + "@" : "";
		if (url.hostname && url.hostname.indexOf(":") !== -1) result += "[" + url.hostname + "]";
		else result += url.hostname || "";
		result += url.port ? ":" + url.port : "";
		result += url.pathname || "";
		result += url.search || "";
		result += url.hash || "";
		return result;
	};
} });
var require_parse = __commonJS({ "node_modules/mdurl/parse.js"(exports, module) {
	"use strict";
	function Url() {
		this.protocol = null;
		this.slashes = null;
		this.auth = null;
		this.port = null;
		this.hostname = null;
		this.hash = null;
		this.search = null;
		this.pathname = null;
	}
	var protocolPattern = /^([a-z0-9.+-]+:)/i;
	var portPattern = /:[0-9]*$/;
	var simplePathPattern = /^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/;
	var unwise = [
		"{",
		"}",
		"|",
		"\\",
		"^",
		"`"
	].concat([
		"<",
		">",
		"\"",
		"`",
		" ",
		"\r",
		"\n",
		"	"
	]);
	var autoEscape = ["'"].concat(unwise);
	var nonHostChars = [
		"%",
		"/",
		"?",
		";",
		"#"
	].concat(autoEscape);
	var hostEndingChars = [
		"/",
		"?",
		"#"
	];
	var hostnameMaxLen = 255;
	var hostnamePartPattern = /^[+a-z0-9A-Z_-]{0,63}$/;
	var hostnamePartStart = /^([+a-z0-9A-Z_-]{0,63})(.*)$/;
	var hostlessProtocol = {
		"javascript": true,
		"javascript:": true
	};
	var slashedProtocol = {
		"http": true,
		"https": true,
		"ftp": true,
		"gopher": true,
		"file": true,
		"http:": true,
		"https:": true,
		"ftp:": true,
		"gopher:": true,
		"file:": true
	};
	function urlParse(url, slashesDenoteHost) {
		if (url && url instanceof Url) return url;
		var u = new Url();
		u.parse(url, slashesDenoteHost);
		return u;
	}
	Url.prototype.parse = function(url, slashesDenoteHost) {
		var i, l, lowerProto, hec, slashes, rest = url;
		rest = rest.trim();
		if (!slashesDenoteHost && url.split("#").length === 1) {
			var simplePath = simplePathPattern.exec(rest);
			if (simplePath) {
				this.pathname = simplePath[1];
				if (simplePath[2]) this.search = simplePath[2];
				return this;
			}
		}
		var proto = protocolPattern.exec(rest);
		if (proto) {
			proto = proto[0];
			lowerProto = proto.toLowerCase();
			this.protocol = proto;
			rest = rest.substr(proto.length);
		}
		if (slashesDenoteHost || proto || rest.match(/^\/\/[^@\/]+@[^@\/]+/)) {
			slashes = rest.substr(0, 2) === "//";
			if (slashes && !(proto && hostlessProtocol[proto])) {
				rest = rest.substr(2);
				this.slashes = true;
			}
		}
		if (!hostlessProtocol[proto] && (slashes || proto && !slashedProtocol[proto])) {
			var hostEnd = -1;
			for (i = 0; i < hostEndingChars.length; i++) {
				hec = rest.indexOf(hostEndingChars[i]);
				if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) hostEnd = hec;
			}
			var auth, atSign;
			if (hostEnd === -1) atSign = rest.lastIndexOf("@");
			else atSign = rest.lastIndexOf("@", hostEnd);
			if (atSign !== -1) {
				auth = rest.slice(0, atSign);
				rest = rest.slice(atSign + 1);
				this.auth = auth;
			}
			hostEnd = -1;
			for (i = 0; i < nonHostChars.length; i++) {
				hec = rest.indexOf(nonHostChars[i]);
				if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) hostEnd = hec;
			}
			if (hostEnd === -1) hostEnd = rest.length;
			if (rest[hostEnd - 1] === ":") hostEnd--;
			var host = rest.slice(0, hostEnd);
			rest = rest.slice(hostEnd);
			this.parseHost(host);
			this.hostname = this.hostname || "";
			var ipv6Hostname = this.hostname[0] === "[" && this.hostname[this.hostname.length - 1] === "]";
			if (!ipv6Hostname) {
				var hostparts = this.hostname.split(/\./);
				for (i = 0, l = hostparts.length; i < l; i++) {
					var part = hostparts[i];
					if (!part) continue;
					if (!part.match(hostnamePartPattern)) {
						var newpart = "";
						for (var j = 0, k = part.length; j < k; j++) if (part.charCodeAt(j) > 127) newpart += "x";
						else newpart += part[j];
						if (!newpart.match(hostnamePartPattern)) {
							var validParts = hostparts.slice(0, i);
							var notHost = hostparts.slice(i + 1);
							var bit = part.match(hostnamePartStart);
							if (bit) {
								validParts.push(bit[1]);
								notHost.unshift(bit[2]);
							}
							if (notHost.length) rest = notHost.join(".") + rest;
							this.hostname = validParts.join(".");
							break;
						}
					}
				}
			}
			if (this.hostname.length > hostnameMaxLen) this.hostname = "";
			if (ipv6Hostname) this.hostname = this.hostname.substr(1, this.hostname.length - 2);
		}
		var hash = rest.indexOf("#");
		if (hash !== -1) {
			this.hash = rest.substr(hash);
			rest = rest.slice(0, hash);
		}
		var qm = rest.indexOf("?");
		if (qm !== -1) {
			this.search = rest.substr(qm);
			rest = rest.slice(0, qm);
		}
		if (rest) this.pathname = rest;
		if (slashedProtocol[lowerProto] && this.hostname && !this.pathname) this.pathname = "";
		return this;
	};
	Url.prototype.parseHost = function(host) {
		var port = portPattern.exec(host);
		if (port) {
			port = port[0];
			if (port !== ":") this.port = port.substr(1);
			host = host.substr(0, host.length - port.length);
		}
		if (host) this.hostname = host;
	};
	module.exports = urlParse;
} });
var require_mdurl = __commonJS({ "node_modules/mdurl/index.js"(exports, module) {
	"use strict";
	module.exports.encode = require_encode();
	module.exports.decode = require_decode();
	module.exports.format = require_format();
	module.exports.parse = require_parse();
} });
var require_regex2 = __commonJS({ "node_modules/uc.micro/properties/Any/regex.js"(exports, module) {
	module.exports = /[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
} });
var require_regex3 = __commonJS({ "node_modules/uc.micro/categories/Cc/regex.js"(exports, module) {
	module.exports = /[\0-\x1F\x7F-\x9F]/;
} });
var require_regex4 = __commonJS({ "node_modules/uc.micro/categories/Cf/regex.js"(exports, module) {
	module.exports = /[\xAD\u0600-\u0605\u061C\u06DD\u070F\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/;
} });
var require_regex5 = __commonJS({ "node_modules/uc.micro/categories/Z/regex.js"(exports, module) {
	module.exports = /[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/;
} });
var require_uc = __commonJS({ "node_modules/uc.micro/index.js"(exports) {
	"use strict";
	exports.Any = require_regex2();
	exports.Cc = require_regex3();
	exports.Cf = require_regex4();
	exports.P = require_regex();
	exports.Z = require_regex5();
} });
var require_utils = __commonJS({ "node_modules/markdown-it/lib/common/utils.js"(exports) {
	"use strict";
	function _class(obj) {
		return Object.prototype.toString.call(obj);
	}
	function isString(obj) {
		return _class(obj) === "[object String]";
	}
	var _hasOwnProperty = Object.prototype.hasOwnProperty;
	function has(object, key) {
		return _hasOwnProperty.call(object, key);
	}
	function assign(obj) {
		Array.prototype.slice.call(arguments, 1).forEach(function(source) {
			if (!source) return;
			if (typeof source !== "object") throw new TypeError(source + "must be object");
			Object.keys(source).forEach(function(key) {
				obj[key] = source[key];
			});
		});
		return obj;
	}
	function arrayReplaceAt(src, pos, newElements) {
		return [].concat(src.slice(0, pos), newElements, src.slice(pos + 1));
	}
	function isValidEntityCode(c) {
		if (c >= 55296 && c <= 57343) return false;
		if (c >= 64976 && c <= 65007) return false;
		if ((c & 65535) === 65535 || (c & 65535) === 65534) return false;
		if (c >= 0 && c <= 8) return false;
		if (c === 11) return false;
		if (c >= 14 && c <= 31) return false;
		if (c >= 127 && c <= 159) return false;
		if (c > 1114111) return false;
		return true;
	}
	function fromCodePoint(c) {
		if (c > 65535) {
			c -= 65536;
			var surrogate1 = 55296 + (c >> 10), surrogate2 = 56320 + (c & 1023);
			return String.fromCharCode(surrogate1, surrogate2);
		}
		return String.fromCharCode(c);
	}
	var UNESCAPE_MD_RE = /\\([!"#$%&'()*+,\-.\/:;<=>?@[\\\]^_`{|}~])/g;
	var UNESCAPE_ALL_RE = new RegExp(UNESCAPE_MD_RE.source + "|" + /&([a-z#][a-z0-9]{1,31});/gi.source, "gi");
	var DIGITAL_ENTITY_TEST_RE = /^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))/i;
	var entities = require_entities2();
	function replaceEntityPattern(match, name) {
		var code2 = 0;
		if (has(entities, name)) return entities[name];
		if (name.charCodeAt(0) === 35 && DIGITAL_ENTITY_TEST_RE.test(name)) {
			code2 = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
			if (isValidEntityCode(code2)) return fromCodePoint(code2);
		}
		return match;
	}
	function unescapeMd(str) {
		if (str.indexOf("\\") < 0) return str;
		return str.replace(UNESCAPE_MD_RE, "$1");
	}
	function unescapeAll(str) {
		if (str.indexOf("\\") < 0 && str.indexOf("&") < 0) return str;
		return str.replace(UNESCAPE_ALL_RE, function(match, escaped, entity) {
			if (escaped) return escaped;
			return replaceEntityPattern(match, entity);
		});
	}
	var HTML_ESCAPE_TEST_RE = /[&<>"]/;
	var HTML_ESCAPE_REPLACE_RE = /[&<>"]/g;
	var HTML_REPLACEMENTS = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;"
	};
	function replaceUnsafeChar(ch) {
		return HTML_REPLACEMENTS[ch];
	}
	function escapeHtml2(str) {
		if (HTML_ESCAPE_TEST_RE.test(str)) return str.replace(HTML_ESCAPE_REPLACE_RE, replaceUnsafeChar);
		return str;
	}
	var REGEXP_ESCAPE_RE = /[.?*+^$[\]\\(){}|-]/g;
	function escapeRE(str) {
		return str.replace(REGEXP_ESCAPE_RE, "\\$&");
	}
	function isSpace(code2) {
		switch (code2) {
			case 9:
			case 32: return true;
		}
		return false;
	}
	function isWhiteSpace(code2) {
		if (code2 >= 8192 && code2 <= 8202) return true;
		switch (code2) {
			case 9:
			case 10:
			case 11:
			case 12:
			case 13:
			case 32:
			case 160:
			case 5760:
			case 8239:
			case 8287:
			case 12288: return true;
		}
		return false;
	}
	var UNICODE_PUNCT_RE = require_regex();
	function isPunctChar(ch) {
		return UNICODE_PUNCT_RE.test(ch);
	}
	function isMdAsciiPunct(ch) {
		switch (ch) {
			case 33:
			case 34:
			case 35:
			case 36:
			case 37:
			case 38:
			case 39:
			case 40:
			case 41:
			case 42:
			case 43:
			case 44:
			case 45:
			case 46:
			case 47:
			case 58:
			case 59:
			case 60:
			case 61:
			case 62:
			case 63:
			case 64:
			case 91:
			case 92:
			case 93:
			case 94:
			case 95:
			case 96:
			case 123:
			case 124:
			case 125:
			case 126: return true;
			default: return false;
		}
	}
	function normalizeReference(str) {
		str = str.trim().replace(/\s+/g, " ");
		if ("ẞ".toLowerCase() === "Ṿ") str = str.replace(/ẞ/g, "ß");
		return str.toLowerCase().toUpperCase();
	}
	exports.lib = {};
	exports.lib.mdurl = require_mdurl();
	exports.lib.ucmicro = require_uc();
	exports.assign = assign;
	exports.isString = isString;
	exports.has = has;
	exports.unescapeMd = unescapeMd;
	exports.unescapeAll = unescapeAll;
	exports.isValidEntityCode = isValidEntityCode;
	exports.fromCodePoint = fromCodePoint;
	exports.escapeHtml = escapeHtml2;
	exports.arrayReplaceAt = arrayReplaceAt;
	exports.isSpace = isSpace;
	exports.isWhiteSpace = isWhiteSpace;
	exports.isMdAsciiPunct = isMdAsciiPunct;
	exports.isPunctChar = isPunctChar;
	exports.escapeRE = escapeRE;
	exports.normalizeReference = normalizeReference;
} });
var require_parse_link_label = __commonJS({ "node_modules/markdown-it/lib/helpers/parse_link_label.js"(exports, module) {
	"use strict";
	module.exports = function parseLinkLabel(state, start, disableNested) {
		var level, found, marker, prevPos, labelEnd = -1, max2 = state.posMax, oldPos = state.pos;
		state.pos = start + 1;
		level = 1;
		while (state.pos < max2) {
			marker = state.src.charCodeAt(state.pos);
			if (marker === 93) {
				level--;
				if (level === 0) {
					found = true;
					break;
				}
			}
			prevPos = state.pos;
			state.md.inline.skipToken(state);
			if (marker === 91) {
				if (prevPos === state.pos - 1) level++;
				else if (disableNested) {
					state.pos = oldPos;
					return -1;
				}
			}
		}
		if (found) labelEnd = state.pos;
		state.pos = oldPos;
		return labelEnd;
	};
} });
var require_parse_link_destination = __commonJS({ "node_modules/markdown-it/lib/helpers/parse_link_destination.js"(exports, module) {
	"use strict";
	var unescapeAll = require_utils().unescapeAll;
	module.exports = function parseLinkDestination(str, pos, max2) {
		var code2, level, lines = 0, start = pos, result = {
			ok: false,
			pos: 0,
			lines: 0,
			str: ""
		};
		if (str.charCodeAt(pos) === 60) {
			pos++;
			while (pos < max2) {
				code2 = str.charCodeAt(pos);
				if (code2 === 10) return result;
				if (code2 === 60) return result;
				if (code2 === 62) {
					result.pos = pos + 1;
					result.str = unescapeAll(str.slice(start + 1, pos));
					result.ok = true;
					return result;
				}
				if (code2 === 92 && pos + 1 < max2) {
					pos += 2;
					continue;
				}
				pos++;
			}
			return result;
		}
		level = 0;
		while (pos < max2) {
			code2 = str.charCodeAt(pos);
			if (code2 === 32) break;
			if (code2 < 32 || code2 === 127) break;
			if (code2 === 92 && pos + 1 < max2) {
				if (str.charCodeAt(pos + 1) === 32) break;
				pos += 2;
				continue;
			}
			if (code2 === 40) {
				level++;
				if (level > 32) return result;
			}
			if (code2 === 41) {
				if (level === 0) break;
				level--;
			}
			pos++;
		}
		if (start === pos) return result;
		if (level !== 0) return result;
		result.str = unescapeAll(str.slice(start, pos));
		result.lines = lines;
		result.pos = pos;
		result.ok = true;
		return result;
	};
} });
var require_parse_link_title = __commonJS({ "node_modules/markdown-it/lib/helpers/parse_link_title.js"(exports, module) {
	"use strict";
	var unescapeAll = require_utils().unescapeAll;
	module.exports = function parseLinkTitle(str, pos, max2) {
		var code2, marker, lines = 0, start = pos, result = {
			ok: false,
			pos: 0,
			lines: 0,
			str: ""
		};
		if (pos >= max2) return result;
		marker = str.charCodeAt(pos);
		if (marker !== 34 && marker !== 39 && marker !== 40) return result;
		pos++;
		if (marker === 40) marker = 41;
		while (pos < max2) {
			code2 = str.charCodeAt(pos);
			if (code2 === marker) {
				result.pos = pos + 1;
				result.lines = lines;
				result.str = unescapeAll(str.slice(start + 1, pos));
				result.ok = true;
				return result;
			} else if (code2 === 40 && marker === 41) return result;
			else if (code2 === 10) lines++;
			else if (code2 === 92 && pos + 1 < max2) {
				pos++;
				if (str.charCodeAt(pos) === 10) lines++;
			}
			pos++;
		}
		return result;
	};
} });
var require_helpers = __commonJS({ "node_modules/markdown-it/lib/helpers/index.js"(exports) {
	"use strict";
	exports.parseLinkLabel = require_parse_link_label();
	exports.parseLinkDestination = require_parse_link_destination();
	exports.parseLinkTitle = require_parse_link_title();
} });
var require_renderer = __commonJS({ "node_modules/markdown-it/lib/renderer.js"(exports, module) {
	"use strict";
	var assign = require_utils().assign;
	var unescapeAll = require_utils().unescapeAll;
	var escapeHtml2 = require_utils().escapeHtml;
	var default_rules = {};
	default_rules.code_inline = function(tokens, idx, options, env, slf) {
		var token = tokens[idx];
		return "<code" + slf.renderAttrs(token) + ">" + escapeHtml2(tokens[idx].content) + "</code>";
	};
	default_rules.code_block = function(tokens, idx, options, env, slf) {
		var token = tokens[idx];
		return "<pre" + slf.renderAttrs(token) + "><code>" + escapeHtml2(tokens[idx].content) + "</code></pre>\n";
	};
	default_rules.fence = function(tokens, idx, options, env, slf) {
		var token = tokens[idx], info = token.info ? unescapeAll(token.info).trim() : "", langName = "", langAttrs = "", highlighted, i, arr, tmpAttrs, tmpToken;
		if (info) {
			arr = info.split(/(\s+)/g);
			langName = arr[0];
			langAttrs = arr.slice(2).join("");
		}
		if (options.highlight) highlighted = options.highlight(token.content, langName, langAttrs) || escapeHtml2(token.content);
		else highlighted = escapeHtml2(token.content);
		if (highlighted.indexOf("<pre") === 0) return highlighted + "\n";
		if (info) {
			i = token.attrIndex("class");
			tmpAttrs = token.attrs ? token.attrs.slice() : [];
			if (i < 0) tmpAttrs.push(["class", options.langPrefix + langName]);
			else {
				tmpAttrs[i] = tmpAttrs[i].slice();
				tmpAttrs[i][1] += " " + options.langPrefix + langName;
			}
			tmpToken = { attrs: tmpAttrs };
			return "<pre><code" + slf.renderAttrs(tmpToken) + ">" + highlighted + "</code></pre>\n";
		}
		return "<pre><code" + slf.renderAttrs(token) + ">" + highlighted + "</code></pre>\n";
	};
	default_rules.image = function(tokens, idx, options, env, slf) {
		var token = tokens[idx];
		token.attrs[token.attrIndex("alt")][1] = slf.renderInlineAsText(token.children, options, env);
		return slf.renderToken(tokens, idx, options);
	};
	default_rules.hardbreak = function(tokens, idx, options) {
		return options.xhtmlOut ? "<br />\n" : "<br>\n";
	};
	default_rules.softbreak = function(tokens, idx, options) {
		return options.breaks ? options.xhtmlOut ? "<br />\n" : "<br>\n" : "\n";
	};
	default_rules.text = function(tokens, idx) {
		return escapeHtml2(tokens[idx].content);
	};
	default_rules.html_block = function(tokens, idx) {
		return tokens[idx].content;
	};
	default_rules.html_inline = function(tokens, idx) {
		return tokens[idx].content;
	};
	function Renderer() {
		this.rules = assign({}, default_rules);
	}
	Renderer.prototype.renderAttrs = function renderAttrs(token) {
		var i, l, result;
		if (!token.attrs) return "";
		result = "";
		for (i = 0, l = token.attrs.length; i < l; i++) result += " " + escapeHtml2(token.attrs[i][0]) + "=\"" + escapeHtml2(token.attrs[i][1]) + "\"";
		return result;
	};
	Renderer.prototype.renderToken = function renderToken(tokens, idx, options) {
		var nextToken, result = "", needLf = false, token = tokens[idx];
		if (token.hidden) return "";
		if (token.block && token.nesting !== -1 && idx && tokens[idx - 1].hidden) result += "\n";
		result += (token.nesting === -1 ? "</" : "<") + token.tag;
		result += this.renderAttrs(token);
		if (token.nesting === 0 && options.xhtmlOut) result += " /";
		if (token.block) {
			needLf = true;
			if (token.nesting === 1) {
				if (idx + 1 < tokens.length) {
					nextToken = tokens[idx + 1];
					if (nextToken.type === "inline" || nextToken.hidden) needLf = false;
					else if (nextToken.nesting === -1 && nextToken.tag === token.tag) needLf = false;
				}
			}
		}
		result += needLf ? ">\n" : ">";
		return result;
	};
	Renderer.prototype.renderInline = function(tokens, options, env) {
		var type, result = "", rules = this.rules;
		for (var i = 0, len = tokens.length; i < len; i++) {
			type = tokens[i].type;
			if (typeof rules[type] !== "undefined") result += rules[type](tokens, i, options, env, this);
			else result += this.renderToken(tokens, i, options);
		}
		return result;
	};
	Renderer.prototype.renderInlineAsText = function(tokens, options, env) {
		var result = "";
		for (var i = 0, len = tokens.length; i < len; i++) if (tokens[i].type === "text") result += tokens[i].content;
		else if (tokens[i].type === "image") result += this.renderInlineAsText(tokens[i].children, options, env);
		else if (tokens[i].type === "softbreak") result += "\n";
		return result;
	};
	Renderer.prototype.render = function(tokens, options, env) {
		var i, len, type, result = "", rules = this.rules;
		for (i = 0, len = tokens.length; i < len; i++) {
			type = tokens[i].type;
			if (type === "inline") result += this.renderInline(tokens[i].children, options, env);
			else if (typeof rules[type] !== "undefined") result += rules[tokens[i].type](tokens, i, options, env, this);
			else result += this.renderToken(tokens, i, options, env);
		}
		return result;
	};
	module.exports = Renderer;
} });
var require_ruler = __commonJS({ "node_modules/markdown-it/lib/ruler.js"(exports, module) {
	"use strict";
	function Ruler() {
		this.__rules__ = [];
		this.__cache__ = null;
	}
	Ruler.prototype.__find__ = function(name) {
		for (var i = 0; i < this.__rules__.length; i++) if (this.__rules__[i].name === name) return i;
		return -1;
	};
	Ruler.prototype.__compile__ = function() {
		var self = this;
		var chains = [""];
		self.__rules__.forEach(function(rule) {
			if (!rule.enabled) return;
			rule.alt.forEach(function(altName) {
				if (chains.indexOf(altName) < 0) chains.push(altName);
			});
		});
		self.__cache__ = {};
		chains.forEach(function(chain) {
			self.__cache__[chain] = [];
			self.__rules__.forEach(function(rule) {
				if (!rule.enabled) return;
				if (chain && rule.alt.indexOf(chain) < 0) return;
				self.__cache__[chain].push(rule.fn);
			});
		});
	};
	Ruler.prototype.at = function(name, fn, options) {
		var index = this.__find__(name);
		var opt = options || {};
		if (index === -1) throw new Error("Parser rule not found: " + name);
		this.__rules__[index].fn = fn;
		this.__rules__[index].alt = opt.alt || [];
		this.__cache__ = null;
	};
	Ruler.prototype.before = function(beforeName, ruleName, fn, options) {
		var index = this.__find__(beforeName);
		var opt = options || {};
		if (index === -1) throw new Error("Parser rule not found: " + beforeName);
		this.__rules__.splice(index, 0, {
			name: ruleName,
			enabled: true,
			fn,
			alt: opt.alt || []
		});
		this.__cache__ = null;
	};
	Ruler.prototype.after = function(afterName, ruleName, fn, options) {
		var index = this.__find__(afterName);
		var opt = options || {};
		if (index === -1) throw new Error("Parser rule not found: " + afterName);
		this.__rules__.splice(index + 1, 0, {
			name: ruleName,
			enabled: true,
			fn,
			alt: opt.alt || []
		});
		this.__cache__ = null;
	};
	Ruler.prototype.push = function(ruleName, fn, options) {
		var opt = options || {};
		this.__rules__.push({
			name: ruleName,
			enabled: true,
			fn,
			alt: opt.alt || []
		});
		this.__cache__ = null;
	};
	Ruler.prototype.enable = function(list2, ignoreInvalid) {
		if (!Array.isArray(list2)) list2 = [list2];
		var result = [];
		list2.forEach(function(name) {
			var idx = this.__find__(name);
			if (idx < 0) {
				if (ignoreInvalid) return;
				throw new Error("Rules manager: invalid rule name " + name);
			}
			this.__rules__[idx].enabled = true;
			result.push(name);
		}, this);
		this.__cache__ = null;
		return result;
	};
	Ruler.prototype.enableOnly = function(list2, ignoreInvalid) {
		if (!Array.isArray(list2)) list2 = [list2];
		this.__rules__.forEach(function(rule) {
			rule.enabled = false;
		});
		this.enable(list2, ignoreInvalid);
	};
	Ruler.prototype.disable = function(list2, ignoreInvalid) {
		if (!Array.isArray(list2)) list2 = [list2];
		var result = [];
		list2.forEach(function(name) {
			var idx = this.__find__(name);
			if (idx < 0) {
				if (ignoreInvalid) return;
				throw new Error("Rules manager: invalid rule name " + name);
			}
			this.__rules__[idx].enabled = false;
			result.push(name);
		}, this);
		this.__cache__ = null;
		return result;
	};
	Ruler.prototype.getRules = function(chainName) {
		if (this.__cache__ === null) this.__compile__();
		return this.__cache__[chainName] || [];
	};
	module.exports = Ruler;
} });
var require_normalize = __commonJS({ "node_modules/markdown-it/lib/rules_core/normalize.js"(exports, module) {
	"use strict";
	var NEWLINES_RE = /\r\n?|\n/g;
	var NULL_RE = /\0/g;
	module.exports = function normalize(state) {
		var str = state.src.replace(NEWLINES_RE, "\n");
		str = str.replace(NULL_RE, "�");
		state.src = str;
	};
} });
var require_block = __commonJS({ "node_modules/markdown-it/lib/rules_core/block.js"(exports, module) {
	"use strict";
	module.exports = function block4(state) {
		var token;
		if (state.inlineMode) {
			token = new state.Token("inline", "", 0);
			token.content = state.src;
			token.map = [0, 1];
			token.children = [];
			state.tokens.push(token);
		} else state.md.block.parse(state.src, state.md, state.env, state.tokens);
	};
} });
var require_inline = __commonJS({ "node_modules/markdown-it/lib/rules_core/inline.js"(exports, module) {
	"use strict";
	module.exports = function inline4(state) {
		var tokens = state.tokens, tok, i = 0, l = tokens.length;
		for (; i < l; i++) {
			tok = tokens[i];
			if (tok.type === "inline") state.md.inline.parse(tok.content, state.md, state.env, tok.children);
		}
	};
} });
var require_linkify = __commonJS({ "node_modules/markdown-it/lib/rules_core/linkify.js"(exports, module) {
	"use strict";
	var arrayReplaceAt = require_utils().arrayReplaceAt;
	function isLinkOpen(str) {
		return /^<a[>\s]/i.test(str);
	}
	function isLinkClose(str) {
		return /^<\/a\s*>/i.test(str);
	}
	module.exports = function linkify(state) {
		var i, j, l, tokens, token, currentToken, nodes, ln, text2, pos, lastPos, level, htmlLinkLevel, url, fullUrl, urlText, blockTokens = state.tokens, links;
		if (!state.md.options.linkify) return;
		for (j = 0, l = blockTokens.length; j < l; j++) {
			if (blockTokens[j].type !== "inline" || !state.md.linkify.pretest(blockTokens[j].content)) continue;
			tokens = blockTokens[j].children;
			htmlLinkLevel = 0;
			for (i = tokens.length - 1; i >= 0; i--) {
				currentToken = tokens[i];
				if (currentToken.type === "link_close") {
					i--;
					while (tokens[i].level !== currentToken.level && tokens[i].type !== "link_open") i--;
					continue;
				}
				if (currentToken.type === "html_inline") {
					if (isLinkOpen(currentToken.content) && htmlLinkLevel > 0) htmlLinkLevel--;
					if (isLinkClose(currentToken.content)) htmlLinkLevel++;
				}
				if (htmlLinkLevel > 0) continue;
				if (currentToken.type === "text" && state.md.linkify.test(currentToken.content)) {
					text2 = currentToken.content;
					links = state.md.linkify.match(text2);
					nodes = [];
					level = currentToken.level;
					lastPos = 0;
					for (ln = 0; ln < links.length; ln++) {
						url = links[ln].url;
						fullUrl = state.md.normalizeLink(url);
						if (!state.md.validateLink(fullUrl)) continue;
						urlText = links[ln].text;
						if (!links[ln].schema) urlText = state.md.normalizeLinkText("http://" + urlText).replace(/^http:\/\//, "");
						else if (links[ln].schema === "mailto:" && !/^mailto:/i.test(urlText)) urlText = state.md.normalizeLinkText("mailto:" + urlText).replace(/^mailto:/, "");
						else urlText = state.md.normalizeLinkText(urlText);
						pos = links[ln].index;
						if (pos > lastPos) {
							token = new state.Token("text", "", 0);
							token.content = text2.slice(lastPos, pos);
							token.level = level;
							nodes.push(token);
						}
						token = new state.Token("link_open", "a", 1);
						token.attrs = [["href", fullUrl]];
						token.level = level++;
						token.markup = "linkify";
						token.info = "auto";
						nodes.push(token);
						token = new state.Token("text", "", 0);
						token.content = urlText;
						token.level = level;
						nodes.push(token);
						token = new state.Token("link_close", "a", -1);
						token.level = --level;
						token.markup = "linkify";
						token.info = "auto";
						nodes.push(token);
						lastPos = links[ln].lastIndex;
					}
					if (lastPos < text2.length) {
						token = new state.Token("text", "", 0);
						token.content = text2.slice(lastPos);
						token.level = level;
						nodes.push(token);
					}
					blockTokens[j].children = tokens = arrayReplaceAt(tokens, i, nodes);
				}
			}
		}
	};
} });
var require_replacements = __commonJS({ "node_modules/markdown-it/lib/rules_core/replacements.js"(exports, module) {
	"use strict";
	var RARE_RE = /\+-|\.\.|\?\?\?\?|!!!!|,,|--/;
	var SCOPED_ABBR_TEST_RE = /\((c|tm|r|p)\)/i;
	var SCOPED_ABBR_RE = /\((c|tm|r|p)\)/gi;
	var SCOPED_ABBR = {
		c: "©",
		r: "®",
		p: "§",
		tm: "™"
	};
	function replaceFn(match, name) {
		return SCOPED_ABBR[name.toLowerCase()];
	}
	function replace_scoped(inlineTokens) {
		var i, token, inside_autolink = 0;
		for (i = inlineTokens.length - 1; i >= 0; i--) {
			token = inlineTokens[i];
			if (token.type === "text" && !inside_autolink) token.content = token.content.replace(SCOPED_ABBR_RE, replaceFn);
			if (token.type === "link_open" && token.info === "auto") inside_autolink--;
			if (token.type === "link_close" && token.info === "auto") inside_autolink++;
		}
	}
	function replace_rare(inlineTokens) {
		var i, token, inside_autolink = 0;
		for (i = inlineTokens.length - 1; i >= 0; i--) {
			token = inlineTokens[i];
			if (token.type === "text" && !inside_autolink) {
				if (RARE_RE.test(token.content)) token.content = token.content.replace(/\+-/g, "±").replace(/\.{2,}/g, "…").replace(/([?!])…/g, "$1..").replace(/([?!]){4,}/g, "$1$1$1").replace(/,{2,}/g, ",").replace(/(^|[^-])---(?=[^-]|$)/gm, "$1—").replace(/(^|\s)--(?=\s|$)/gm, "$1–").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm, "$1–");
			}
			if (token.type === "link_open" && token.info === "auto") inside_autolink--;
			if (token.type === "link_close" && token.info === "auto") inside_autolink++;
		}
	}
	module.exports = function replace(state) {
		var blkIdx;
		if (!state.md.options.typographer) return;
		for (blkIdx = state.tokens.length - 1; blkIdx >= 0; blkIdx--) {
			if (state.tokens[blkIdx].type !== "inline") continue;
			if (SCOPED_ABBR_TEST_RE.test(state.tokens[blkIdx].content)) replace_scoped(state.tokens[blkIdx].children);
			if (RARE_RE.test(state.tokens[blkIdx].content)) replace_rare(state.tokens[blkIdx].children);
		}
	};
} });
var require_smartquotes = __commonJS({ "node_modules/markdown-it/lib/rules_core/smartquotes.js"(exports, module) {
	"use strict";
	var isWhiteSpace = require_utils().isWhiteSpace;
	var isPunctChar = require_utils().isPunctChar;
	var isMdAsciiPunct = require_utils().isMdAsciiPunct;
	var QUOTE_TEST_RE = /['"]/;
	var QUOTE_RE = /['"]/g;
	var APOSTROPHE = "’";
	function replaceAt(str, index, ch) {
		return str.substr(0, index) + ch + str.substr(index + 1);
	}
	function process_inlines(tokens, state) {
		var i, token, text2, t, pos, max2, thisLevel, item2, lastChar, nextChar, isLastPunctChar, isNextPunctChar, isLastWhiteSpace, isNextWhiteSpace, canOpen, canClose, j, isSingle, stack = [], openQuote, closeQuote;
		for (i = 0; i < tokens.length; i++) {
			token = tokens[i];
			thisLevel = tokens[i].level;
			for (j = stack.length - 1; j >= 0; j--) if (stack[j].level <= thisLevel) break;
			stack.length = j + 1;
			if (token.type !== "text") continue;
			text2 = token.content;
			pos = 0;
			max2 = text2.length;
			OUTER: while (pos < max2) {
				QUOTE_RE.lastIndex = pos;
				t = QUOTE_RE.exec(text2);
				if (!t) break;
				canOpen = canClose = true;
				pos = t.index + 1;
				isSingle = t[0] === "'";
				lastChar = 32;
				if (t.index - 1 >= 0) lastChar = text2.charCodeAt(t.index - 1);
				else for (j = i - 1; j >= 0; j--) {
					if (tokens[j].type === "softbreak" || tokens[j].type === "hardbreak") break;
					if (!tokens[j].content) continue;
					lastChar = tokens[j].content.charCodeAt(tokens[j].content.length - 1);
					break;
				}
				nextChar = 32;
				if (pos < max2) nextChar = text2.charCodeAt(pos);
				else for (j = i + 1; j < tokens.length; j++) {
					if (tokens[j].type === "softbreak" || tokens[j].type === "hardbreak") break;
					if (!tokens[j].content) continue;
					nextChar = tokens[j].content.charCodeAt(0);
					break;
				}
				isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctChar(String.fromCharCode(lastChar));
				isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctChar(String.fromCharCode(nextChar));
				isLastWhiteSpace = isWhiteSpace(lastChar);
				isNextWhiteSpace = isWhiteSpace(nextChar);
				if (isNextWhiteSpace) canOpen = false;
				else if (isNextPunctChar) {
					if (!(isLastWhiteSpace || isLastPunctChar)) canOpen = false;
				}
				if (isLastWhiteSpace) canClose = false;
				else if (isLastPunctChar) {
					if (!(isNextWhiteSpace || isNextPunctChar)) canClose = false;
				}
				if (nextChar === 34 && t[0] === "\"") {
					if (lastChar >= 48 && lastChar <= 57) canClose = canOpen = false;
				}
				if (canOpen && canClose) {
					canOpen = isLastPunctChar;
					canClose = isNextPunctChar;
				}
				if (!canOpen && !canClose) {
					if (isSingle) token.content = replaceAt(token.content, t.index, APOSTROPHE);
					continue;
				}
				if (canClose) for (j = stack.length - 1; j >= 0; j--) {
					item2 = stack[j];
					if (stack[j].level < thisLevel) break;
					if (item2.single === isSingle && stack[j].level === thisLevel) {
						item2 = stack[j];
						if (isSingle) {
							openQuote = state.md.options.quotes[2];
							closeQuote = state.md.options.quotes[3];
						} else {
							openQuote = state.md.options.quotes[0];
							closeQuote = state.md.options.quotes[1];
						}
						token.content = replaceAt(token.content, t.index, closeQuote);
						tokens[item2.token].content = replaceAt(tokens[item2.token].content, item2.pos, openQuote);
						pos += closeQuote.length - 1;
						if (item2.token === i) pos += openQuote.length - 1;
						text2 = token.content;
						max2 = text2.length;
						stack.length = j;
						continue OUTER;
					}
				}
				if (canOpen) stack.push({
					token: i,
					pos: t.index,
					single: isSingle,
					level: thisLevel
				});
				else if (canClose && isSingle) token.content = replaceAt(token.content, t.index, APOSTROPHE);
			}
		}
	}
	module.exports = function smartquotes(state) {
		var blkIdx;
		if (!state.md.options.typographer) return;
		for (blkIdx = state.tokens.length - 1; blkIdx >= 0; blkIdx--) {
			if (state.tokens[blkIdx].type !== "inline" || !QUOTE_TEST_RE.test(state.tokens[blkIdx].content)) continue;
			process_inlines(state.tokens[blkIdx].children, state);
		}
	};
} });
var require_token = __commonJS({ "node_modules/markdown-it/lib/token.js"(exports, module) {
	"use strict";
	function Token(type, tag, nesting) {
		this.type = type;
		this.tag = tag;
		this.attrs = null;
		this.map = null;
		this.nesting = nesting;
		this.level = 0;
		this.children = null;
		this.content = "";
		this.markup = "";
		this.info = "";
		this.meta = null;
		this.block = false;
		this.hidden = false;
	}
	Token.prototype.attrIndex = function attrIndex(name) {
		var attrs, i, len;
		if (!this.attrs) return -1;
		attrs = this.attrs;
		for (i = 0, len = attrs.length; i < len; i++) if (attrs[i][0] === name) return i;
		return -1;
	};
	Token.prototype.attrPush = function attrPush(attrData) {
		if (this.attrs) this.attrs.push(attrData);
		else this.attrs = [attrData];
	};
	Token.prototype.attrSet = function attrSet(name, value) {
		var idx = this.attrIndex(name), attrData = [name, value];
		if (idx < 0) this.attrPush(attrData);
		else this.attrs[idx] = attrData;
	};
	Token.prototype.attrGet = function attrGet(name) {
		var idx = this.attrIndex(name), value = null;
		if (idx >= 0) value = this.attrs[idx][1];
		return value;
	};
	Token.prototype.attrJoin = function attrJoin(name, value) {
		var idx = this.attrIndex(name);
		if (idx < 0) this.attrPush([name, value]);
		else this.attrs[idx][1] = this.attrs[idx][1] + " " + value;
	};
	module.exports = Token;
} });
var require_state_core = __commonJS({ "node_modules/markdown-it/lib/rules_core/state_core.js"(exports, module) {
	"use strict";
	var Token = require_token();
	function StateCore(src, md, env) {
		this.src = src;
		this.env = env;
		this.tokens = [];
		this.inlineMode = false;
		this.md = md;
	}
	StateCore.prototype.Token = Token;
	module.exports = StateCore;
} });
var require_parser_core = __commonJS({ "node_modules/markdown-it/lib/parser_core.js"(exports, module) {
	"use strict";
	var Ruler = require_ruler();
	var _rules = [
		["normalize", require_normalize()],
		["block", require_block()],
		["inline", require_inline()],
		["linkify", require_linkify()],
		["replacements", require_replacements()],
		["smartquotes", require_smartquotes()]
	];
	function Core() {
		this.ruler = new Ruler();
		for (var i = 0; i < _rules.length; i++) this.ruler.push(_rules[i][0], _rules[i][1]);
	}
	Core.prototype.process = function(state) {
		var i, l, rules = this.ruler.getRules("");
		for (i = 0, l = rules.length; i < l; i++) rules[i](state);
	};
	Core.prototype.State = require_state_core();
	module.exports = Core;
} });
var require_table = __commonJS({ "node_modules/markdown-it/lib/rules_block/table.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	function getLine2(state, line) {
		var pos = state.bMarks[line] + state.tShift[line], max2 = state.eMarks[line];
		return state.src.substr(pos, max2 - pos);
	}
	function escapedSplit(str) {
		var result = [], pos = 0, max2 = str.length, ch, isEscaped = false, lastPos = 0, current = "";
		ch = str.charCodeAt(pos);
		while (pos < max2) {
			if (ch === 124) {
				if (!isEscaped) {
					result.push(current + str.substring(lastPos, pos));
					current = "";
					lastPos = pos + 1;
				} else {
					current += str.substring(lastPos, pos - 1);
					lastPos = pos;
				}
			}
			isEscaped = ch === 92;
			pos++;
			ch = str.charCodeAt(pos);
		}
		result.push(current + str.substring(lastPos));
		return result;
	}
	module.exports = function table3(state, startLine, endLine, silent) {
		var ch, lineText, pos, i, l, nextLine, columns, columnCount, token, aligns, t, tableLines, tbodyLines, oldParentType, terminate, terminatorRules, firstCh, secondCh;
		if (startLine + 2 > endLine) return false;
		nextLine = startLine + 1;
		if (state.sCount[nextLine] < state.blkIndent) return false;
		if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent >= 4) return false;
		pos = state.bMarks[nextLine] + state.tShift[nextLine];
		if (pos >= state.eMarks[nextLine]) return false;
		firstCh = state.src.charCodeAt(pos++);
		if (firstCh !== 124 && firstCh !== 45 && firstCh !== 58) return false;
		if (pos >= state.eMarks[nextLine]) return false;
		secondCh = state.src.charCodeAt(pos++);
		if (secondCh !== 124 && secondCh !== 45 && secondCh !== 58 && !isSpace(secondCh)) return false;
		if (firstCh === 45 && isSpace(secondCh)) return false;
		while (pos < state.eMarks[nextLine]) {
			ch = state.src.charCodeAt(pos);
			if (ch !== 124 && ch !== 45 && ch !== 58 && !isSpace(ch)) return false;
			pos++;
		}
		lineText = getLine2(state, startLine + 1);
		columns = lineText.split("|");
		aligns = [];
		for (i = 0; i < columns.length; i++) {
			t = columns[i].trim();
			if (!t) {
				if (i === 0 || i === columns.length - 1) continue;
				else return false;
			}
			if (!/^:?-+:?$/.test(t)) return false;
			if (t.charCodeAt(t.length - 1) === 58) aligns.push(t.charCodeAt(0) === 58 ? "center" : "right");
			else if (t.charCodeAt(0) === 58) aligns.push("left");
			else aligns.push("");
		}
		lineText = getLine2(state, startLine).trim();
		if (lineText.indexOf("|") === -1) return false;
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		columns = escapedSplit(lineText);
		if (columns.length && columns[0] === "") columns.shift();
		if (columns.length && columns[columns.length - 1] === "") columns.pop();
		columnCount = columns.length;
		if (columnCount === 0 || columnCount !== aligns.length) return false;
		if (silent) return true;
		oldParentType = state.parentType;
		state.parentType = "table";
		terminatorRules = state.md.block.ruler.getRules("blockquote");
		token = state.push("table_open", "table", 1);
		token.map = tableLines = [startLine, 0];
		token = state.push("thead_open", "thead", 1);
		token.map = [startLine, startLine + 1];
		token = state.push("tr_open", "tr", 1);
		token.map = [startLine, startLine + 1];
		for (i = 0; i < columns.length; i++) {
			token = state.push("th_open", "th", 1);
			if (aligns[i]) token.attrs = [["style", "text-align:" + aligns[i]]];
			token = state.push("inline", "", 0);
			token.content = columns[i].trim();
			token.children = [];
			token = state.push("th_close", "th", -1);
		}
		token = state.push("tr_close", "tr", -1);
		token = state.push("thead_close", "thead", -1);
		for (nextLine = startLine + 2; nextLine < endLine; nextLine++) {
			if (state.sCount[nextLine] < state.blkIndent) break;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) break;
			lineText = getLine2(state, nextLine).trim();
			if (!lineText) break;
			if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent >= 4) break;
			columns = escapedSplit(lineText);
			if (columns.length && columns[0] === "") columns.shift();
			if (columns.length && columns[columns.length - 1] === "") columns.pop();
			if (nextLine === startLine + 2) {
				token = state.push("tbody_open", "tbody", 1);
				token.map = tbodyLines = [startLine + 2, 0];
			}
			token = state.push("tr_open", "tr", 1);
			token.map = [nextLine, nextLine + 1];
			for (i = 0; i < columnCount; i++) {
				token = state.push("td_open", "td", 1);
				if (aligns[i]) token.attrs = [["style", "text-align:" + aligns[i]]];
				token = state.push("inline", "", 0);
				token.content = columns[i] ? columns[i].trim() : "";
				token.children = [];
				token = state.push("td_close", "td", -1);
			}
			token = state.push("tr_close", "tr", -1);
		}
		if (tbodyLines) {
			token = state.push("tbody_close", "tbody", -1);
			tbodyLines[1] = nextLine;
		}
		token = state.push("table_close", "table", -1);
		tableLines[1] = nextLine;
		state.parentType = oldParentType;
		state.line = nextLine;
		return true;
	};
} });
var require_code = __commonJS({ "node_modules/markdown-it/lib/rules_block/code.js"(exports, module) {
	"use strict";
	module.exports = function code2(state, startLine, endLine) {
		if (state.md.options.allowIndentation) return false;
		var nextLine, last, token;
		if (state.sCount[startLine] - state.blkIndent < 4) return false;
		last = nextLine = startLine + 1;
		while (nextLine < endLine) {
			if (state.isEmpty(nextLine)) {
				nextLine++;
				continue;
			}
			if (state.sCount[nextLine] - state.blkIndent >= 4) {
				nextLine++;
				last = nextLine;
				continue;
			}
			break;
		}
		state.line = last;
		token = state.push("code_block", "code", 0);
		token.content = state.getLines(startLine, last, 4 + state.blkIndent, false) + "\n";
		token.map = [startLine, state.line];
		return true;
	};
} });
var require_fence = __commonJS({ "node_modules/markdown-it/lib/rules_block/fence.js"(exports, module) {
	"use strict";
	module.exports = function fence3(state, startLine, endLine, silent) {
		var marker, len, params, nextLine, mem, token, markup, haveEndMarker = false, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine];
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		if (pos + 3 > max2) return false;
		marker = state.src.charCodeAt(pos);
		if (marker !== 126 && marker !== 96) return false;
		mem = pos;
		pos = state.skipChars(pos, marker);
		len = pos - mem;
		if (len < 3) return false;
		markup = state.src.slice(mem, pos);
		params = state.src.slice(pos, max2);
		if (marker === 96) {
			if (params.indexOf(String.fromCharCode(marker)) >= 0) return false;
		}
		if (silent) return true;
		nextLine = startLine;
		for (;;) {
			nextLine++;
			if (nextLine >= endLine) break;
			pos = mem = state.bMarks[nextLine] + state.tShift[nextLine];
			max2 = state.eMarks[nextLine];
			if (pos < max2 && state.sCount[nextLine] < state.blkIndent) break;
			if (state.src.charCodeAt(pos) !== marker) continue;
			if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent >= 4) continue;
			pos = state.skipChars(pos, marker);
			if (pos - mem < len) continue;
			pos = state.skipSpaces(pos);
			if (pos < max2) continue;
			haveEndMarker = true;
			break;
		}
		len = state.sCount[startLine];
		state.line = nextLine + (haveEndMarker ? 1 : 0);
		token = state.push("fence", "code", 0);
		token.info = params;
		token.content = state.getLines(startLine + 1, nextLine, len, true);
		token.markup = markup;
		token.map = [startLine, state.line];
		return true;
	};
} });
var require_blockquote = __commonJS({ "node_modules/markdown-it/lib/rules_block/blockquote.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	module.exports = function blockquote2(state, startLine, endLine, silent) {
		var adjustTab, ch, i, initial, l, lastLineEmpty, lines, nextLine, offset, oldBMarks, oldBSCount, oldIndent, oldParentType, oldSCount, oldTShift, spaceAfterMarker, terminate, terminatorRules, token, isOutdented, oldLineMax = state.lineMax, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine];
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		if (state.src.charCodeAt(pos++) !== 62) return false;
		if (silent) return true;
		initial = offset = state.sCount[startLine] + 1;
		if (state.src.charCodeAt(pos) === 32) {
			pos++;
			initial++;
			offset++;
			adjustTab = false;
			spaceAfterMarker = true;
		} else if (state.src.charCodeAt(pos) === 9) {
			spaceAfterMarker = true;
			if ((state.bsCount[startLine] + offset) % 4 === 3) {
				pos++;
				initial++;
				offset++;
				adjustTab = false;
			} else adjustTab = true;
		} else spaceAfterMarker = false;
		oldBMarks = [state.bMarks[startLine]];
		state.bMarks[startLine] = pos;
		while (pos < max2) {
			ch = state.src.charCodeAt(pos);
			if (isSpace(ch)) {
				if (ch === 9) offset += 4 - (offset + state.bsCount[startLine] + (adjustTab ? 1 : 0)) % 4;
				else offset++;
			} else break;
			pos++;
		}
		oldBSCount = [state.bsCount[startLine]];
		state.bsCount[startLine] = state.sCount[startLine] + 1 + (spaceAfterMarker ? 1 : 0);
		lastLineEmpty = pos >= max2;
		oldSCount = [state.sCount[startLine]];
		state.sCount[startLine] = offset - initial;
		oldTShift = [state.tShift[startLine]];
		state.tShift[startLine] = pos - state.bMarks[startLine];
		terminatorRules = state.md.block.ruler.getRules("blockquote");
		oldParentType = state.parentType;
		state.parentType = "blockquote";
		for (nextLine = startLine + 1; nextLine < endLine; nextLine++) {
			isOutdented = state.sCount[nextLine] < state.blkIndent;
			pos = state.bMarks[nextLine] + state.tShift[nextLine];
			max2 = state.eMarks[nextLine];
			if (pos >= max2) break;
			if (state.src.charCodeAt(pos++) === 62 && !isOutdented) {
				initial = offset = state.sCount[nextLine] + 1;
				if (state.src.charCodeAt(pos) === 32) {
					pos++;
					initial++;
					offset++;
					adjustTab = false;
					spaceAfterMarker = true;
				} else if (state.src.charCodeAt(pos) === 9) {
					spaceAfterMarker = true;
					if ((state.bsCount[nextLine] + offset) % 4 === 3) {
						pos++;
						initial++;
						offset++;
						adjustTab = false;
					} else adjustTab = true;
				} else spaceAfterMarker = false;
				oldBMarks.push(state.bMarks[nextLine]);
				state.bMarks[nextLine] = pos;
				while (pos < max2) {
					ch = state.src.charCodeAt(pos);
					if (isSpace(ch)) {
						if (ch === 9) offset += 4 - (offset + state.bsCount[nextLine] + (adjustTab ? 1 : 0)) % 4;
						else offset++;
					} else break;
					pos++;
				}
				lastLineEmpty = pos >= max2;
				oldBSCount.push(state.bsCount[nextLine]);
				state.bsCount[nextLine] = state.sCount[nextLine] + 1 + (spaceAfterMarker ? 1 : 0);
				oldSCount.push(state.sCount[nextLine]);
				state.sCount[nextLine] = offset - initial;
				oldTShift.push(state.tShift[nextLine]);
				state.tShift[nextLine] = pos - state.bMarks[nextLine];
				continue;
			}
			if (lastLineEmpty) break;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) {
				state.lineMax = nextLine;
				if (state.blkIndent !== 0) {
					oldBMarks.push(state.bMarks[nextLine]);
					oldBSCount.push(state.bsCount[nextLine]);
					oldTShift.push(state.tShift[nextLine]);
					oldSCount.push(state.sCount[nextLine]);
					state.sCount[nextLine] -= state.blkIndent;
				}
				break;
			}
			oldBMarks.push(state.bMarks[nextLine]);
			oldBSCount.push(state.bsCount[nextLine]);
			oldTShift.push(state.tShift[nextLine]);
			oldSCount.push(state.sCount[nextLine]);
			state.sCount[nextLine] = -1;
		}
		oldIndent = state.blkIndent;
		state.blkIndent = 0;
		token = state.push("blockquote_open", "blockquote", 1);
		token.markup = ">";
		token.map = lines = [startLine, 0];
		state.md.block.tokenize(state, startLine, nextLine);
		token = state.push("blockquote_close", "blockquote", -1);
		token.markup = ">";
		state.lineMax = oldLineMax;
		state.parentType = oldParentType;
		lines[1] = state.line;
		for (i = 0; i < oldTShift.length; i++) {
			state.bMarks[i + startLine] = oldBMarks[i];
			state.tShift[i + startLine] = oldTShift[i];
			state.sCount[i + startLine] = oldSCount[i];
			state.bsCount[i + startLine] = oldBSCount[i];
		}
		state.blkIndent = oldIndent;
		return true;
	};
} });
var require_hr = __commonJS({ "node_modules/markdown-it/lib/rules_block/hr.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	module.exports = function hr2(state, startLine, endLine, silent) {
		var marker, cnt, ch, token, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine];
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		marker = state.src.charCodeAt(pos++);
		if (marker !== 42 && marker !== 45 && marker !== 95) return false;
		cnt = 1;
		while (pos < max2) {
			ch = state.src.charCodeAt(pos++);
			if (ch !== marker && !isSpace(ch)) return false;
			if (ch === marker) cnt++;
		}
		if (cnt < 3) return false;
		if (silent) return true;
		state.line = startLine + 1;
		token = state.push("hr", "hr", 0);
		token.map = [startLine, state.line];
		token.markup = Array(cnt + 1).join(String.fromCharCode(marker));
		return true;
	};
} });
var require_list = __commonJS({ "node_modules/markdown-it/lib/rules_block/list.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	function skipBulletListMarker(state, startLine) {
		var marker, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine], ch;
		marker = state.src.charCodeAt(pos++);
		if (marker !== 42 && marker !== 45 && marker !== 43) return -1;
		if (pos < max2) {
			ch = state.src.charCodeAt(pos);
			if (!isSpace(ch)) return -1;
		}
		return pos;
	}
	function skipOrderedListMarker(state, startLine) {
		var ch, start = state.bMarks[startLine] + state.tShift[startLine], pos = start, max2 = state.eMarks[startLine];
		if (pos + 1 >= max2) return -1;
		ch = state.src.charCodeAt(pos++);
		if (ch < 48 || ch > 57) return -1;
		for (;;) {
			if (pos >= max2) return -1;
			ch = state.src.charCodeAt(pos++);
			if (ch >= 48 && ch <= 57) {
				if (pos - start >= 10) return -1;
				continue;
			}
			if (ch === 41 || ch === 46) break;
			return -1;
		}
		if (pos < max2) {
			ch = state.src.charCodeAt(pos);
			if (!isSpace(ch)) return -1;
		}
		return pos;
	}
	function markTightParagraphs(state, idx) {
		var i, l, level = state.level + 2;
		for (i = idx + 2, l = state.tokens.length - 2; i < l; i++) if (state.tokens[i].level === level && state.tokens[i].type === "paragraph_open") {
			state.tokens[i + 2].hidden = true;
			state.tokens[i].hidden = true;
			i += 2;
		}
	}
	module.exports = function list2(state, startLine, endLine, silent) {
		var ch, contentStart, i, indent, indentAfterMarker, initial, isOrdered, itemLines, l, listLines, listTokIdx, markerCharCode, markerValue, max2, nextLine, offset, oldListIndent, oldParentType, oldSCount, oldTShift, oldTight, pos, posAfterMarker, prevEmptyEnd, start, terminate, terminatorRules, token, isTerminatingParagraph = false, tight = true;
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		if (!state.md.options.allowIndentation && state.listIndent >= 0 && state.sCount[startLine] - state.listIndent >= 4 && state.sCount[startLine] < state.blkIndent) return false;
		if (silent && state.parentType === "paragraph") {
			if (state.sCount[startLine] >= state.blkIndent) isTerminatingParagraph = true;
		}
		if ((posAfterMarker = skipOrderedListMarker(state, startLine)) >= 0) {
			isOrdered = true;
			start = state.bMarks[startLine] + state.tShift[startLine];
			markerValue = Number(state.src.slice(start, posAfterMarker - 1));
			if (isTerminatingParagraph && markerValue !== 1) return false;
		} else if ((posAfterMarker = skipBulletListMarker(state, startLine)) >= 0) isOrdered = false;
		else return false;
		if (isTerminatingParagraph) {
			if (state.skipSpaces(posAfterMarker) >= state.eMarks[startLine]) return false;
		}
		markerCharCode = state.src.charCodeAt(posAfterMarker - 1);
		if (silent) return true;
		listTokIdx = state.tokens.length;
		if (isOrdered) {
			token = state.push("ordered_list_open", "ol", 1);
			if (markerValue !== 1) token.attrs = [["start", markerValue]];
		} else token = state.push("bullet_list_open", "ul", 1);
		token.map = listLines = [startLine, 0];
		token.markup = String.fromCharCode(markerCharCode);
		nextLine = startLine;
		prevEmptyEnd = false;
		terminatorRules = state.md.block.ruler.getRules("list");
		oldParentType = state.parentType;
		state.parentType = "list";
		while (nextLine < endLine) {
			pos = posAfterMarker;
			max2 = state.eMarks[nextLine];
			initial = offset = state.sCount[nextLine] + posAfterMarker - (state.bMarks[startLine] + state.tShift[startLine]);
			while (pos < max2) {
				ch = state.src.charCodeAt(pos);
				if (ch === 9) offset += 4 - (offset + state.bsCount[nextLine]) % 4;
				else if (ch === 32) offset++;
				else break;
				pos++;
			}
			contentStart = pos;
			if (contentStart >= max2) indentAfterMarker = 1;
			else indentAfterMarker = offset - initial;
			if (!state.md.options.allowIndentation && indentAfterMarker > 4) indentAfterMarker = 1;
			indent = initial + indentAfterMarker;
			token = state.push("list_item_open", "li", 1);
			token.markup = String.fromCharCode(markerCharCode);
			token.map = itemLines = [startLine, 0];
			if (isOrdered) token.info = state.src.slice(start, posAfterMarker - 1);
			oldTight = state.tight;
			oldTShift = state.tShift[startLine];
			oldSCount = state.sCount[startLine];
			oldListIndent = state.listIndent;
			state.listIndent = state.blkIndent;
			state.blkIndent = indent;
			state.tight = true;
			state.tShift[startLine] = contentStart - state.bMarks[startLine];
			state.sCount[startLine] = offset;
			if (contentStart >= max2 && state.isEmpty(startLine + 1)) state.line = Math.min(state.line + 2, endLine);
			else state.md.block.tokenize(state, startLine, endLine, true);
			if (!state.tight || prevEmptyEnd) tight = false;
			prevEmptyEnd = state.line - startLine > 1 && state.isEmpty(state.line - 1);
			state.blkIndent = state.listIndent;
			state.listIndent = oldListIndent;
			state.tShift[startLine] = oldTShift;
			state.sCount[startLine] = oldSCount;
			state.tight = oldTight;
			token = state.push("list_item_close", "li", -1);
			token.markup = String.fromCharCode(markerCharCode);
			nextLine = startLine = state.line;
			itemLines[1] = nextLine;
			contentStart = state.bMarks[startLine];
			if (nextLine >= endLine) break;
			if (state.sCount[nextLine] < state.blkIndent) break;
			if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) break;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) break;
			if (isOrdered) {
				posAfterMarker = skipOrderedListMarker(state, nextLine);
				if (posAfterMarker < 0) break;
				start = state.bMarks[nextLine] + state.tShift[nextLine];
			} else {
				posAfterMarker = skipBulletListMarker(state, nextLine);
				if (posAfterMarker < 0) break;
			}
			if (markerCharCode !== state.src.charCodeAt(posAfterMarker - 1)) break;
		}
		if (isOrdered) token = state.push("ordered_list_close", "ol", -1);
		else token = state.push("bullet_list_close", "ul", -1);
		token.markup = String.fromCharCode(markerCharCode);
		listLines[1] = nextLine;
		state.line = nextLine;
		state.parentType = oldParentType;
		if (tight) markTightParagraphs(state, listTokIdx);
		return true;
	};
} });
var require_reference = __commonJS({ "node_modules/markdown-it/lib/rules_block/reference.js"(exports, module) {
	"use strict";
	var normalizeReference = require_utils().normalizeReference;
	var isSpace = require_utils().isSpace;
	module.exports = function reference(state, startLine, _endLine, silent) {
		var ch, destEndPos, destEndLineNo, endLine, href, i, l, label, labelEnd, oldParentType, res, start, str, terminate, terminatorRules, title, lines = 0, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine], nextLine = startLine + 1;
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		if (state.src.charCodeAt(pos) !== 91) return false;
		while (++pos < max2) if (state.src.charCodeAt(pos) === 93 && state.src.charCodeAt(pos - 1) !== 92) {
			if (pos + 1 === max2) return false;
			if (state.src.charCodeAt(pos + 1) !== 58) return false;
			break;
		}
		endLine = state.lineMax;
		terminatorRules = state.md.block.ruler.getRules("reference");
		oldParentType = state.parentType;
		state.parentType = "reference";
		for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
			if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent > 3) continue;
			if (state.sCount[nextLine] < 0) continue;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) break;
		}
		str = state.getLines(startLine, nextLine, state.blkIndent, false).trim();
		max2 = str.length;
		for (pos = 1; pos < max2; pos++) {
			ch = str.charCodeAt(pos);
			if (ch === 91) return false;
			else if (ch === 93) {
				labelEnd = pos;
				break;
			} else if (ch === 10) lines++;
			else if (ch === 92) {
				pos++;
				if (pos < max2 && str.charCodeAt(pos) === 10) lines++;
			}
		}
		if (labelEnd < 0 || str.charCodeAt(labelEnd + 1) !== 58) return false;
		for (pos = labelEnd + 2; pos < max2; pos++) {
			ch = str.charCodeAt(pos);
			if (ch === 10) lines++;
			else if (isSpace(ch)) {} else break;
		}
		res = state.md.helpers.parseLinkDestination(str, pos, max2);
		if (!res.ok) return false;
		href = state.md.normalizeLink(res.str);
		if (!state.md.validateLink(href)) return false;
		pos = res.pos;
		lines += res.lines;
		destEndPos = pos;
		destEndLineNo = lines;
		start = pos;
		for (; pos < max2; pos++) {
			ch = str.charCodeAt(pos);
			if (ch === 10) lines++;
			else if (isSpace(ch)) {} else break;
		}
		res = state.md.helpers.parseLinkTitle(str, pos, max2);
		if (pos < max2 && start !== pos && res.ok) {
			title = res.str;
			pos = res.pos;
			lines += res.lines;
		} else {
			title = "";
			pos = destEndPos;
			lines = destEndLineNo;
		}
		while (pos < max2) {
			ch = str.charCodeAt(pos);
			if (!isSpace(ch)) break;
			pos++;
		}
		if (pos < max2 && str.charCodeAt(pos) !== 10) {
			if (title) {
				title = "";
				pos = destEndPos;
				lines = destEndLineNo;
				while (pos < max2) {
					ch = str.charCodeAt(pos);
					if (!isSpace(ch)) break;
					pos++;
				}
			}
		}
		if (pos < max2 && str.charCodeAt(pos) !== 10) return false;
		label = normalizeReference(str.slice(1, labelEnd));
		if (!label) return false;
		if (silent) return true;
		if (typeof state.env.references === "undefined") state.env.references = {};
		if (typeof state.env.references[label] === "undefined") state.env.references[label] = {
			title,
			href
		};
		state.parentType = oldParentType;
		state.line = startLine + lines + 1;
		return true;
	};
} });
var require_html_blocks = __commonJS({ "node_modules/markdown-it/lib/common/html_blocks.js"(exports, module) {
	"use strict";
	module.exports = [
		"address",
		"article",
		"aside",
		"base",
		"basefont",
		"blockquote",
		"body",
		"caption",
		"center",
		"col",
		"colgroup",
		"dd",
		"details",
		"dialog",
		"dir",
		"div",
		"dl",
		"dt",
		"fieldset",
		"figcaption",
		"figure",
		"footer",
		"form",
		"frame",
		"frameset",
		"h1",
		"h2",
		"h3",
		"h4",
		"h5",
		"h6",
		"head",
		"header",
		"hr",
		"html",
		"iframe",
		"legend",
		"li",
		"link",
		"main",
		"menu",
		"menuitem",
		"nav",
		"noframes",
		"ol",
		"optgroup",
		"option",
		"p",
		"param",
		"section",
		"source",
		"summary",
		"table",
		"tbody",
		"td",
		"tfoot",
		"th",
		"thead",
		"title",
		"tr",
		"track",
		"ul"
	];
} });
var require_html_re = __commonJS({ "node_modules/markdown-it/lib/common/html_re.js"(exports, module) {
	"use strict";
	var open_tag = "<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^\"'=<>`\\x00-\\x20]+|'[^']*'|\"[^\"]*\"))?)*\\s*\\/?>";
	var close_tag = "<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";
	var HTML_TAG_RE = new RegExp("^(?:" + open_tag + "|" + close_tag + "|<!---->|<!--(?:-?[^>-])(?:-?[^-])*-->|<[?][\\s\\S]*?[?]>|<![A-Z]+\\s+[^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)");
	var HTML_OPEN_CLOSE_TAG_RE = new RegExp("^(?:" + open_tag + "|" + close_tag + ")");
	module.exports.HTML_TAG_RE = HTML_TAG_RE;
	module.exports.HTML_OPEN_CLOSE_TAG_RE = HTML_OPEN_CLOSE_TAG_RE;
} });
var require_html_block = __commonJS({ "node_modules/markdown-it/lib/rules_block/html_block.js"(exports, module) {
	"use strict";
	var block_names = require_html_blocks();
	var HTML_OPEN_CLOSE_TAG_RE = require_html_re().HTML_OPEN_CLOSE_TAG_RE;
	var HTML_SEQUENCES = [
		[
			/^<(script|pre|style|textarea)(?=(\s|>|$))/i,
			/<\/(script|pre|style|textarea)>/i,
			true
		],
		[
			/^<!--/,
			/-->/,
			true
		],
		[
			/^<\?/,
			/\?>/,
			true
		],
		[
			/^<![A-Z]/,
			/>/,
			true
		],
		[
			/^<!\[CDATA\[/,
			/\]\]>/,
			true
		],
		[
			new RegExp("^</?(" + block_names.join("|") + ")(?=(\\s|/?>|$))", "i"),
			/^$/,
			true
		],
		[
			new RegExp(HTML_OPEN_CLOSE_TAG_RE.source + "\\s*$"),
			/^$/,
			false
		]
	];
	module.exports = function html_block(state, startLine, endLine, silent) {
		var i, nextLine, token, lineText, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine];
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		if (!state.md.options.html) return false;
		if (state.src.charCodeAt(pos) !== 60) return false;
		lineText = state.src.slice(pos, max2);
		for (i = 0; i < HTML_SEQUENCES.length; i++) if (HTML_SEQUENCES[i][0].test(lineText)) break;
		if (i === HTML_SEQUENCES.length) return false;
		if (silent) return HTML_SEQUENCES[i][2];
		nextLine = startLine + 1;
		if (!HTML_SEQUENCES[i][1].test(lineText)) for (; nextLine < endLine; nextLine++) {
			if (state.sCount[nextLine] < state.blkIndent) break;
			pos = state.bMarks[nextLine] + state.tShift[nextLine];
			max2 = state.eMarks[nextLine];
			lineText = state.src.slice(pos, max2);
			if (HTML_SEQUENCES[i][1].test(lineText)) {
				if (lineText.length !== 0) nextLine++;
				break;
			}
		}
		state.line = nextLine;
		token = state.push("html_block", "", 0);
		token.map = [startLine, nextLine];
		token.content = state.getLines(startLine, nextLine, state.blkIndent, true);
		return true;
	};
} });
var require_heading = __commonJS({ "node_modules/markdown-it/lib/rules_block/heading.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	module.exports = function heading2(state, startLine, endLine, silent) {
		var ch, level, tmp, token, pos = state.bMarks[startLine] + state.tShift[startLine], max2 = state.eMarks[startLine];
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		ch = state.src.charCodeAt(pos);
		if (ch !== 35 || pos >= max2) return false;
		level = 1;
		ch = state.src.charCodeAt(++pos);
		while (ch === 35 && pos < max2 && level <= 6) {
			level++;
			ch = state.src.charCodeAt(++pos);
		}
		if (level > 6 || pos < max2 && !isSpace(ch)) return false;
		if (silent) return true;
		max2 = state.skipSpacesBack(max2, pos);
		tmp = state.skipCharsBack(max2, 35, pos);
		if (tmp > pos && isSpace(state.src.charCodeAt(tmp - 1))) max2 = tmp;
		state.line = startLine + 1;
		token = state.push("heading_open", "h" + String(level), 1);
		token.markup = "########".slice(0, level);
		token.map = [startLine, state.line];
		token = state.push("inline", "", 0);
		token.content = state.src.slice(pos, max2).trim();
		token.map = [startLine, state.line];
		token.children = [];
		token = state.push("heading_close", "h" + String(level), -1);
		token.markup = "########".slice(0, level);
		return true;
	};
} });
var require_lheading = __commonJS({ "node_modules/markdown-it/lib/rules_block/lheading.js"(exports, module) {
	"use strict";
	module.exports = function lheading(state, startLine, endLine) {
		var content, terminate, i, l, token, pos, max2, level, marker, nextLine = startLine + 1, oldParentType, terminatorRules = state.md.block.ruler.getRules("paragraph");
		if (!state.md.options.allowIndentation && state.sCount[startLine] - state.blkIndent >= 4) return false;
		oldParentType = state.parentType;
		state.parentType = "paragraph";
		for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
			if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent > 3) continue;
			if (state.sCount[nextLine] >= state.blkIndent) {
				pos = state.bMarks[nextLine] + state.tShift[nextLine];
				max2 = state.eMarks[nextLine];
				if (pos < max2) {
					marker = state.src.charCodeAt(pos);
					if (marker === 45 || marker === 61) {
						pos = state.skipChars(pos, marker);
						pos = state.skipSpaces(pos);
						if (pos >= max2) {
							level = marker === 61 ? 1 : 2;
							break;
						}
					}
				}
			}
			if (state.sCount[nextLine] < 0) continue;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) break;
		}
		if (!level) return false;
		content = state.getLines(startLine, nextLine, state.blkIndent, false).trim();
		state.line = nextLine + 1;
		token = state.push("heading_open", "h" + String(level), 1);
		token.markup = String.fromCharCode(marker);
		token.map = [startLine, state.line];
		token = state.push("inline", "", 0);
		token.content = content;
		token.map = [startLine, state.line - 1];
		token.children = [];
		token = state.push("heading_close", "h" + String(level), -1);
		token.markup = String.fromCharCode(marker);
		state.parentType = oldParentType;
		return true;
	};
} });
var require_paragraph = __commonJS({ "node_modules/markdown-it/lib/rules_block/paragraph.js"(exports, module) {
	"use strict";
	module.exports = function paragraph2(state, startLine) {
		var content, terminate, i, l, token, oldParentType, nextLine = startLine + 1, terminatorRules = state.md.block.ruler.getRules("paragraph"), endLine = state.lineMax;
		oldParentType = state.parentType;
		state.parentType = "paragraph";
		for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
			if (!state.md.options.allowIndentation && state.sCount[nextLine] - state.blkIndent > 3) continue;
			if (state.sCount[nextLine] < 0) continue;
			terminate = false;
			for (i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state, nextLine, endLine, true)) {
				terminate = true;
				break;
			}
			if (terminate) break;
		}
		content = state.getLines(startLine, nextLine, state.blkIndent, false).trim();
		state.line = nextLine;
		token = state.push("paragraph_open", "p", 1);
		token.map = [startLine, state.line];
		token = state.push("inline", "", 0);
		token.content = content;
		token.map = [startLine, state.line];
		token.children = [];
		token = state.push("paragraph_close", "p", -1);
		state.parentType = oldParentType;
		return true;
	};
} });
var require_state_block = __commonJS({ "node_modules/markdown-it/lib/rules_block/state_block.js"(exports, module) {
	"use strict";
	var Token = require_token();
	var isSpace = require_utils().isSpace;
	function StateBlock(src, md, env, tokens) {
		var ch, s2, start, pos, len, indent, offset, indent_found;
		this.src = src;
		this.md = md;
		this.env = env;
		this.tokens = tokens;
		this.bMarks = [];
		this.eMarks = [];
		this.tShift = [];
		this.sCount = [];
		this.bsCount = [];
		this.blkIndent = 0;
		this.line = 0;
		this.lineMax = 0;
		this.tight = false;
		this.ddIndent = -1;
		this.listIndent = -1;
		this.parentType = "root";
		this.level = 0;
		this.result = "";
		s2 = this.src;
		indent_found = false;
		for (start = pos = indent = offset = 0, len = s2.length; pos < len; pos++) {
			ch = s2.charCodeAt(pos);
			if (!indent_found) {
				if (isSpace(ch)) {
					indent++;
					if (ch === 9) offset += 4 - offset % 4;
					else offset++;
					continue;
				} else indent_found = true;
			}
			if (ch === 10 || pos === len - 1) {
				if (ch !== 10) pos++;
				this.bMarks.push(start);
				this.eMarks.push(pos);
				this.tShift.push(indent);
				this.sCount.push(offset);
				this.bsCount.push(0);
				indent_found = false;
				indent = 0;
				offset = 0;
				start = pos + 1;
			}
		}
		this.bMarks.push(s2.length);
		this.eMarks.push(s2.length);
		this.tShift.push(0);
		this.sCount.push(0);
		this.bsCount.push(0);
		this.lineMax = this.bMarks.length - 1;
	}
	StateBlock.prototype.push = function(type, tag, nesting) {
		var token = new Token(type, tag, nesting);
		token.block = true;
		if (nesting < 0) this.level--;
		token.level = this.level;
		if (nesting > 0) this.level++;
		this.tokens.push(token);
		return token;
	};
	StateBlock.prototype.isEmpty = function isEmpty(line) {
		return this.bMarks[line] + this.tShift[line] >= this.eMarks[line];
	};
	StateBlock.prototype.skipEmptyLines = function skipEmptyLines(from) {
		for (var max2 = this.lineMax; from < max2; from++) if (this.bMarks[from] + this.tShift[from] < this.eMarks[from]) break;
		return from;
	};
	StateBlock.prototype.skipSpaces = function skipSpaces(pos) {
		var ch;
		for (var max2 = this.src.length; pos < max2; pos++) {
			ch = this.src.charCodeAt(pos);
			if (!isSpace(ch)) break;
		}
		return pos;
	};
	StateBlock.prototype.skipSpacesBack = function skipSpacesBack(pos, min) {
		if (pos <= min) return pos;
		while (pos > min) if (!isSpace(this.src.charCodeAt(--pos))) return pos + 1;
		return pos;
	};
	StateBlock.prototype.skipChars = function skipChars(pos, code2) {
		for (var max2 = this.src.length; pos < max2; pos++) if (this.src.charCodeAt(pos) !== code2) break;
		return pos;
	};
	StateBlock.prototype.skipCharsBack = function skipCharsBack(pos, code2, min) {
		if (pos <= min) return pos;
		while (pos > min) if (code2 !== this.src.charCodeAt(--pos)) return pos + 1;
		return pos;
	};
	StateBlock.prototype.getLines = function getLines(begin, end, indent, keepLastLF) {
		var i, lineIndent, ch, first, last, queue, lineStart, line = begin;
		if (begin >= end) return "";
		queue = new Array(end - begin);
		for (i = 0; line < end; line++, i++) {
			lineIndent = 0;
			lineStart = first = this.bMarks[line];
			if (line + 1 < end || keepLastLF) last = this.eMarks[line] + 1;
			else last = this.eMarks[line];
			while (first < last && lineIndent < indent) {
				ch = this.src.charCodeAt(first);
				if (isSpace(ch)) {
					if (ch === 9) lineIndent += 4 - (lineIndent + this.bsCount[line]) % 4;
					else lineIndent++;
				} else if (first - lineStart < this.tShift[line]) lineIndent++;
				else break;
				first++;
			}
			if (lineIndent > indent) queue[i] = new Array(lineIndent - indent + 1).join(" ") + this.src.slice(first, last);
			else queue[i] = this.src.slice(first, last);
		}
		return queue.join("");
	};
	StateBlock.prototype.Token = Token;
	module.exports = StateBlock;
} });
var require_parser_block = __commonJS({ "node_modules/markdown-it/lib/parser_block.js"(exports, module) {
	"use strict";
	var Ruler = require_ruler();
	var _rules = [
		[
			"table",
			require_table(),
			["paragraph", "reference"]
		],
		["code", require_code()],
		[
			"fence",
			require_fence(),
			[
				"paragraph",
				"reference",
				"blockquote",
				"list"
			]
		],
		[
			"blockquote",
			require_blockquote(),
			[
				"paragraph",
				"reference",
				"blockquote",
				"list"
			]
		],
		[
			"hr",
			require_hr(),
			[
				"paragraph",
				"reference",
				"blockquote",
				"list"
			]
		],
		[
			"list",
			require_list(),
			[
				"paragraph",
				"reference",
				"blockquote"
			]
		],
		["reference", require_reference()],
		[
			"html_block",
			require_html_block(),
			[
				"paragraph",
				"reference",
				"blockquote"
			]
		],
		[
			"heading",
			require_heading(),
			[
				"paragraph",
				"reference",
				"blockquote"
			]
		],
		["lheading", require_lheading()],
		["paragraph", require_paragraph()]
	];
	function ParserBlock() {
		this.ruler = new Ruler();
		for (var i = 0; i < _rules.length; i++) this.ruler.push(_rules[i][0], _rules[i][1], { alt: (_rules[i][2] || []).slice() });
	}
	ParserBlock.prototype.tokenize = function(state, startLine, endLine) {
		var ok, i, rules = this.ruler.getRules(""), len = rules.length, line = startLine, hasEmptyLines = false, maxNesting = state.md.options.maxNesting;
		while (line < endLine) {
			state.line = line = state.skipEmptyLines(line);
			if (line >= endLine) break;
			if (state.sCount[line] < state.blkIndent) break;
			if (state.level >= maxNesting) {
				state.line = endLine;
				break;
			}
			for (i = 0; i < len; i++) {
				ok = rules[i](state, line, endLine, false);
				if (ok) break;
			}
			state.tight = !hasEmptyLines;
			if (state.isEmpty(state.line - 1)) hasEmptyLines = true;
			line = state.line;
			if (line < endLine && state.isEmpty(line)) {
				hasEmptyLines = true;
				line++;
				state.line = line;
			}
		}
	};
	ParserBlock.prototype.parse = function(src, md, env, outTokens) {
		var state;
		if (!src) return;
		state = new this.State(src, md, env, outTokens);
		this.tokenize(state, state.line, state.lineMax);
	};
	ParserBlock.prototype.State = require_state_block();
	module.exports = ParserBlock;
} });
var require_text = __commonJS({ "node_modules/markdown-it/lib/rules_inline/text.js"(exports, module) {
	"use strict";
	function isTerminatorChar(ch) {
		switch (ch) {
			case 10:
			case 33:
			case 35:
			case 36:
			case 37:
			case 38:
			case 42:
			case 43:
			case 45:
			case 58:
			case 60:
			case 61:
			case 62:
			case 64:
			case 91:
			case 92:
			case 93:
			case 94:
			case 95:
			case 96:
			case 123:
			case 125:
			case 126: return true;
			default: return false;
		}
	}
	module.exports = function text2(state, silent) {
		var pos = state.pos;
		while (pos < state.posMax && !isTerminatorChar(state.src.charCodeAt(pos))) pos++;
		if (pos === state.pos) return false;
		if (!silent) state.pending += state.src.slice(state.pos, pos);
		state.pos = pos;
		return true;
	};
} });
var require_newline = __commonJS({ "node_modules/markdown-it/lib/rules_inline/newline.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	module.exports = function newline(state, silent) {
		var pmax, max2, ws, pos = state.pos;
		if (state.src.charCodeAt(pos) !== 10) return false;
		pmax = state.pending.length - 1;
		max2 = state.posMax;
		if (!silent) {
			if (pmax >= 0 && state.pending.charCodeAt(pmax) === 32) {
				if (pmax >= 1 && state.pending.charCodeAt(pmax - 1) === 32) {
					ws = pmax - 1;
					while (ws >= 1 && state.pending.charCodeAt(ws - 1) === 32) ws--;
					state.pending = state.pending.slice(0, ws);
					state.push("hardbreak", "br", 0);
				} else {
					state.pending = state.pending.slice(0, -1);
					state.push("softbreak", "br", 0);
				}
			} else state.push("softbreak", "br", 0);
		}
		pos++;
		while (pos < max2 && isSpace(state.src.charCodeAt(pos))) pos++;
		state.pos = pos;
		return true;
	};
} });
var require_escape = __commonJS({ "node_modules/markdown-it/lib/rules_inline/escape.js"(exports, module) {
	"use strict";
	var isSpace = require_utils().isSpace;
	var ESCAPED = [];
	for (i = 0; i < 256; i++) ESCAPED.push(0);
	var i;
	"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(ch) {
		ESCAPED[ch.charCodeAt(0)] = 1;
	});
	module.exports = function escape(state, silent) {
		var ch, pos = state.pos, max2 = state.posMax;
		if (state.src.charCodeAt(pos) !== 92) return false;
		pos++;
		if (pos < max2) {
			ch = state.src.charCodeAt(pos);
			if (ch < 256 && ESCAPED[ch] !== 0) {
				if (!silent) state.pending += state.src[pos];
				state.pos += 2;
				return true;
			}
			if (ch === 10) {
				if (!silent) state.push("hardbreak", "br", 0);
				pos++;
				while (pos < max2) {
					ch = state.src.charCodeAt(pos);
					if (!isSpace(ch)) break;
					pos++;
				}
				state.pos = pos;
				return true;
			}
		}
		if (!silent) state.pending += "\\";
		state.pos++;
		return true;
	};
} });
var require_backticks = __commonJS({ "node_modules/markdown-it/lib/rules_inline/backticks.js"(exports, module) {
	"use strict";
	module.exports = function backtick(state, silent) {
		var start, max2, marker, token, matchStart, matchEnd, openerLength, closerLength, pos = state.pos;
		if (state.src.charCodeAt(pos) !== 96) return false;
		start = pos;
		pos++;
		max2 = state.posMax;
		while (pos < max2 && state.src.charCodeAt(pos) === 96) pos++;
		marker = state.src.slice(start, pos);
		openerLength = marker.length;
		if (state.backticksScanned && (state.backticks[openerLength] || 0) <= start) {
			if (!silent) state.pending += marker;
			state.pos += openerLength;
			return true;
		}
		matchStart = matchEnd = pos;
		while ((matchStart = state.src.indexOf("`", matchEnd)) !== -1) {
			matchEnd = matchStart + 1;
			while (matchEnd < max2 && state.src.charCodeAt(matchEnd) === 96) matchEnd++;
			closerLength = matchEnd - matchStart;
			if (closerLength === openerLength) {
				if (!silent) {
					token = state.push("code_inline", "code", 0);
					token.markup = marker;
					token.content = state.src.slice(pos, matchStart).replace(/\n/g, " ").replace(/^ (.+) $/, "$1");
				}
				state.pos = matchEnd;
				return true;
			}
			state.backticks[closerLength] = matchStart;
		}
		state.backticksScanned = true;
		if (!silent) state.pending += marker;
		state.pos += openerLength;
		return true;
	};
} });
var require_strikethrough = __commonJS({ "node_modules/markdown-it/lib/rules_inline/strikethrough.js"(exports, module) {
	"use strict";
	module.exports.tokenize = function strikethrough(state, silent) {
		var i, scanned, token, len, ch, start = state.pos, marker = state.src.charCodeAt(start);
		if (silent) return false;
		if (marker !== 126) return false;
		scanned = state.scanDelims(state.pos, true);
		len = scanned.length;
		ch = String.fromCharCode(marker);
		if (len < 2) return false;
		if (len % 2) {
			token = state.push("text", "", 0);
			token.content = ch;
			len--;
		}
		for (i = 0; i < len; i += 2) {
			token = state.push("text", "", 0);
			token.content = ch + ch;
			state.delimiters.push({
				marker,
				length: 0,
				token: state.tokens.length - 1,
				end: -1,
				open: scanned.can_open,
				close: scanned.can_close
			});
		}
		state.pos += scanned.length;
		return true;
	};
	function postProcess(state, delimiters) {
		var i, j, startDelim, endDelim, token, loneMarkers = [], max2 = delimiters.length;
		for (i = 0; i < max2; i++) {
			startDelim = delimiters[i];
			if (startDelim.marker !== 126) continue;
			if (startDelim.end === -1) continue;
			endDelim = delimiters[startDelim.end];
			token = state.tokens[startDelim.token];
			token.type = "s_open";
			token.tag = "s";
			token.nesting = 1;
			token.markup = "~~";
			token.content = "";
			token = state.tokens[endDelim.token];
			token.type = "s_close";
			token.tag = "s";
			token.nesting = -1;
			token.markup = "~~";
			token.content = "";
			if (state.tokens[endDelim.token - 1].type === "text" && state.tokens[endDelim.token - 1].content === "~") loneMarkers.push(endDelim.token - 1);
		}
		while (loneMarkers.length) {
			i = loneMarkers.pop();
			j = i + 1;
			while (j < state.tokens.length && state.tokens[j].type === "s_close") j++;
			j--;
			if (i !== j) {
				token = state.tokens[j];
				state.tokens[j] = state.tokens[i];
				state.tokens[i] = token;
			}
		}
	}
	module.exports.postProcess = function strikethrough(state) {
		var curr, tokens_meta = state.tokens_meta, max2 = state.tokens_meta.length;
		postProcess(state, state.delimiters);
		for (curr = 0; curr < max2; curr++) if (tokens_meta[curr] && tokens_meta[curr].delimiters) postProcess(state, tokens_meta[curr].delimiters);
	};
} });
var require_emphasis = __commonJS({ "node_modules/markdown-it/lib/rules_inline/emphasis.js"(exports, module) {
	"use strict";
	module.exports.tokenize = function emphasis(state, silent) {
		var i, scanned, token, start = state.pos, marker = state.src.charCodeAt(start);
		if (silent) return false;
		if (marker !== 95 && marker !== 42) return false;
		scanned = state.scanDelims(state.pos, marker === 42);
		for (i = 0; i < scanned.length; i++) {
			token = state.push("text", "", 0);
			token.content = String.fromCharCode(marker);
			state.delimiters.push({
				marker,
				length: scanned.length,
				token: state.tokens.length - 1,
				end: -1,
				open: scanned.can_open,
				close: scanned.can_close
			});
		}
		state.pos += scanned.length;
		return true;
	};
	function postProcess(state, delimiters) {
		var i = delimiters.length - 1, startDelim, endDelim, token, ch, isStrong;
		for (; i >= 0; i--) {
			startDelim = delimiters[i];
			if (startDelim.marker !== 95 && startDelim.marker !== 42) continue;
			if (startDelim.end === -1) continue;
			endDelim = delimiters[startDelim.end];
			isStrong = i > 0 && delimiters[i - 1].end === startDelim.end + 1 && delimiters[i - 1].marker === startDelim.marker && delimiters[i - 1].token === startDelim.token - 1 && delimiters[startDelim.end + 1].token === endDelim.token + 1;
			ch = String.fromCharCode(startDelim.marker);
			token = state.tokens[startDelim.token];
			token.type = isStrong ? "strong_open" : "em_open";
			token.tag = isStrong ? "strong" : "em";
			token.nesting = 1;
			token.markup = isStrong ? ch + ch : ch;
			token.content = "";
			token = state.tokens[endDelim.token];
			token.type = isStrong ? "strong_close" : "em_close";
			token.tag = isStrong ? "strong" : "em";
			token.nesting = -1;
			token.markup = isStrong ? ch + ch : ch;
			token.content = "";
			if (isStrong) {
				state.tokens[delimiters[i - 1].token].content = "";
				state.tokens[delimiters[startDelim.end + 1].token].content = "";
				i--;
			}
		}
	}
	module.exports.postProcess = function emphasis(state) {
		var curr, tokens_meta = state.tokens_meta, max2 = state.tokens_meta.length;
		postProcess(state, state.delimiters);
		for (curr = 0; curr < max2; curr++) if (tokens_meta[curr] && tokens_meta[curr].delimiters) postProcess(state, tokens_meta[curr].delimiters);
	};
} });
var require_link = __commonJS({ "node_modules/markdown-it/lib/rules_inline/link.js"(exports, module) {
	"use strict";
	var normalizeReference = require_utils().normalizeReference;
	var isSpace = require_utils().isSpace;
	module.exports = function link2(state, silent) {
		var attrs, code2, label, labelEnd, labelStart, pos, res, ref, token, href = "", title = "", oldPos = state.pos, max2 = state.posMax, start = state.pos, parseReference = true;
		if (state.src.charCodeAt(state.pos) !== 91) return false;
		labelStart = state.pos + 1;
		labelEnd = state.md.helpers.parseLinkLabel(state, state.pos, true);
		if (labelEnd < 0) return false;
		pos = labelEnd + 1;
		if (pos < max2 && state.src.charCodeAt(pos) === 40) {
			parseReference = false;
			pos++;
			for (; pos < max2; pos++) {
				code2 = state.src.charCodeAt(pos);
				if (!isSpace(code2) && code2 !== 10) break;
			}
			if (pos >= max2) return false;
			start = pos;
			res = state.md.helpers.parseLinkDestination(state.src, pos, state.posMax);
			if (res.ok) {
				href = state.md.normalizeLink(res.str);
				if (state.md.validateLink(href)) pos = res.pos;
				else href = "";
				start = pos;
				for (; pos < max2; pos++) {
					code2 = state.src.charCodeAt(pos);
					if (!isSpace(code2) && code2 !== 10) break;
				}
				res = state.md.helpers.parseLinkTitle(state.src, pos, state.posMax);
				if (pos < max2 && start !== pos && res.ok) {
					title = res.str;
					pos = res.pos;
					for (; pos < max2; pos++) {
						code2 = state.src.charCodeAt(pos);
						if (!isSpace(code2) && code2 !== 10) break;
					}
				}
			}
			if (pos >= max2 || state.src.charCodeAt(pos) !== 41) parseReference = true;
			pos++;
		}
		if (parseReference) {
			if (typeof state.env.references === "undefined") return false;
			if (pos < max2 && state.src.charCodeAt(pos) === 91) {
				start = pos + 1;
				pos = state.md.helpers.parseLinkLabel(state, pos);
				if (pos >= 0) label = state.src.slice(start, pos++);
				else pos = labelEnd + 1;
			} else pos = labelEnd + 1;
			if (!label) label = state.src.slice(labelStart, labelEnd);
			ref = state.env.references[normalizeReference(label)];
			if (!ref) {
				state.pos = oldPos;
				return false;
			}
			href = ref.href;
			title = ref.title;
		}
		if (!silent) {
			state.pos = labelStart;
			state.posMax = labelEnd;
			token = state.push("link_open", "a", 1);
			token.attrs = attrs = [["href", href]];
			if (title) attrs.push(["title", title]);
			state.md.inline.tokenize(state);
			token = state.push("link_close", "a", -1);
		}
		state.pos = pos;
		state.posMax = max2;
		return true;
	};
} });
var require_image = __commonJS({ "node_modules/markdown-it/lib/rules_inline/image.js"(exports, module) {
	"use strict";
	var normalizeReference = require_utils().normalizeReference;
	var isSpace = require_utils().isSpace;
	module.exports = function image2(state, silent) {
		var attrs, code2, content, label, labelEnd, labelStart, pos, ref, res, title, token, tokens, start, href = "", oldPos = state.pos, max2 = state.posMax;
		if (state.src.charCodeAt(state.pos) !== 33) return false;
		if (state.src.charCodeAt(state.pos + 1) !== 91) return false;
		labelStart = state.pos + 2;
		labelEnd = state.md.helpers.parseLinkLabel(state, state.pos + 1, false);
		if (labelEnd < 0) return false;
		pos = labelEnd + 1;
		if (pos < max2 && state.src.charCodeAt(pos) === 40) {
			pos++;
			for (; pos < max2; pos++) {
				code2 = state.src.charCodeAt(pos);
				if (!isSpace(code2) && code2 !== 10) break;
			}
			if (pos >= max2) return false;
			start = pos;
			res = state.md.helpers.parseLinkDestination(state.src, pos, state.posMax);
			if (res.ok) {
				href = state.md.normalizeLink(res.str);
				if (state.md.validateLink(href)) pos = res.pos;
				else href = "";
			}
			start = pos;
			for (; pos < max2; pos++) {
				code2 = state.src.charCodeAt(pos);
				if (!isSpace(code2) && code2 !== 10) break;
			}
			res = state.md.helpers.parseLinkTitle(state.src, pos, state.posMax);
			if (pos < max2 && start !== pos && res.ok) {
				title = res.str;
				pos = res.pos;
				for (; pos < max2; pos++) {
					code2 = state.src.charCodeAt(pos);
					if (!isSpace(code2) && code2 !== 10) break;
				}
			} else title = "";
			if (pos >= max2 || state.src.charCodeAt(pos) !== 41) {
				state.pos = oldPos;
				return false;
			}
			pos++;
		} else {
			if (typeof state.env.references === "undefined") return false;
			if (pos < max2 && state.src.charCodeAt(pos) === 91) {
				start = pos + 1;
				pos = state.md.helpers.parseLinkLabel(state, pos);
				if (pos >= 0) label = state.src.slice(start, pos++);
				else pos = labelEnd + 1;
			} else pos = labelEnd + 1;
			if (!label) label = state.src.slice(labelStart, labelEnd);
			ref = state.env.references[normalizeReference(label)];
			if (!ref) {
				state.pos = oldPos;
				return false;
			}
			href = ref.href;
			title = ref.title;
		}
		if (!silent) {
			content = state.src.slice(labelStart, labelEnd);
			state.md.inline.parse(content, state.md, state.env, tokens = []);
			token = state.push("image", "img", 0);
			token.attrs = attrs = [["src", href], ["alt", ""]];
			token.children = tokens;
			token.content = content;
			if (title) attrs.push(["title", title]);
		}
		state.pos = pos;
		state.posMax = max2;
		return true;
	};
} });
var require_autolink = __commonJS({ "node_modules/markdown-it/lib/rules_inline/autolink.js"(exports, module) {
	"use strict";
	var EMAIL_RE = /^([a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/;
	var AUTOLINK_RE = /^([a-zA-Z][a-zA-Z0-9+.\-]{1,31}):([^<>\x00-\x20]*)$/;
	module.exports = function autolink(state, silent) {
		var url, fullUrl, token, ch, start, max2, pos = state.pos;
		if (state.src.charCodeAt(pos) !== 60) return false;
		start = state.pos;
		max2 = state.posMax;
		for (;;) {
			if (++pos >= max2) return false;
			ch = state.src.charCodeAt(pos);
			if (ch === 60) return false;
			if (ch === 62) break;
		}
		url = state.src.slice(start + 1, pos);
		if (AUTOLINK_RE.test(url)) {
			fullUrl = state.md.normalizeLink(url);
			if (!state.md.validateLink(fullUrl)) return false;
			if (!silent) {
				token = state.push("link_open", "a", 1);
				token.attrs = [["href", fullUrl]];
				token.markup = "autolink";
				token.info = "auto";
				token = state.push("text", "", 0);
				token.content = state.md.normalizeLinkText(url);
				token = state.push("link_close", "a", -1);
				token.markup = "autolink";
				token.info = "auto";
			}
			state.pos += url.length + 2;
			return true;
		}
		if (EMAIL_RE.test(url)) {
			fullUrl = state.md.normalizeLink("mailto:" + url);
			if (!state.md.validateLink(fullUrl)) return false;
			if (!silent) {
				token = state.push("link_open", "a", 1);
				token.attrs = [["href", fullUrl]];
				token.markup = "autolink";
				token.info = "auto";
				token = state.push("text", "", 0);
				token.content = state.md.normalizeLinkText(url);
				token = state.push("link_close", "a", -1);
				token.markup = "autolink";
				token.info = "auto";
			}
			state.pos += url.length + 2;
			return true;
		}
		return false;
	};
} });
var require_html_inline = __commonJS({ "node_modules/markdown-it/lib/rules_inline/html_inline.js"(exports, module) {
	"use strict";
	var HTML_TAG_RE = require_html_re().HTML_TAG_RE;
	function isLetter(ch) {
		var lc = ch | 32;
		return lc >= 97 && lc <= 122;
	}
	module.exports = function html_inline(state, silent) {
		var ch, match, max2, token, pos = state.pos;
		if (!state.md.options.html) return false;
		max2 = state.posMax;
		if (state.src.charCodeAt(pos) !== 60 || pos + 2 >= max2) return false;
		ch = state.src.charCodeAt(pos + 1);
		if (ch !== 33 && ch !== 63 && ch !== 47 && !isLetter(ch)) return false;
		match = state.src.slice(pos).match(HTML_TAG_RE);
		if (!match) return false;
		if (!silent) {
			token = state.push("html_inline", "", 0);
			token.content = state.src.slice(pos, pos + match[0].length);
		}
		state.pos += match[0].length;
		return true;
	};
} });
var require_entity = __commonJS({ "node_modules/markdown-it/lib/rules_inline/entity.js"(exports, module) {
	"use strict";
	var entities = require_entities2();
	var has = require_utils().has;
	var isValidEntityCode = require_utils().isValidEntityCode;
	var fromCodePoint = require_utils().fromCodePoint;
	var DIGITAL_RE = /^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i;
	var NAMED_RE = /^&([a-z][a-z0-9]{1,31});/i;
	module.exports = function entity(state, silent) {
		var ch, code2, match, pos = state.pos, max2 = state.posMax;
		if (state.src.charCodeAt(pos) !== 38) return false;
		if (pos + 1 < max2) {
			ch = state.src.charCodeAt(pos + 1);
			if (ch === 35) {
				match = state.src.slice(pos).match(DIGITAL_RE);
				if (match) {
					if (!silent) {
						code2 = match[1][0].toLowerCase() === "x" ? parseInt(match[1].slice(1), 16) : parseInt(match[1], 10);
						state.pending += isValidEntityCode(code2) ? fromCodePoint(code2) : fromCodePoint(65533);
					}
					state.pos += match[0].length;
					return true;
				}
			} else {
				match = state.src.slice(pos).match(NAMED_RE);
				if (match) {
					if (has(entities, match[1])) {
						if (!silent) state.pending += entities[match[1]];
						state.pos += match[0].length;
						return true;
					}
				}
			}
		}
		if (!silent) state.pending += "&";
		state.pos++;
		return true;
	};
} });
var require_balance_pairs = __commonJS({ "node_modules/markdown-it/lib/rules_inline/balance_pairs.js"(exports, module) {
	"use strict";
	function processDelimiters(state, delimiters) {
		var closerIdx, openerIdx, closer, opener, minOpenerIdx, newMinOpenerIdx, isOddMatch, lastJump, openersBottom = {}, max2 = delimiters.length;
		if (!max2) return;
		var headerIdx = 0;
		var lastTokenIdx = -2;
		var jumps = [];
		for (closerIdx = 0; closerIdx < max2; closerIdx++) {
			closer = delimiters[closerIdx];
			jumps.push(0);
			if (delimiters[headerIdx].marker !== closer.marker || lastTokenIdx !== closer.token - 1) headerIdx = closerIdx;
			lastTokenIdx = closer.token;
			closer.length = closer.length || 0;
			if (!closer.close) continue;
			if (!openersBottom.hasOwnProperty(closer.marker)) openersBottom[closer.marker] = [
				-1,
				-1,
				-1,
				-1,
				-1,
				-1
			];
			minOpenerIdx = openersBottom[closer.marker][(closer.open ? 3 : 0) + closer.length % 3];
			openerIdx = headerIdx - jumps[headerIdx] - 1;
			newMinOpenerIdx = openerIdx;
			for (; openerIdx > minOpenerIdx; openerIdx -= jumps[openerIdx] + 1) {
				opener = delimiters[openerIdx];
				if (opener.marker !== closer.marker) continue;
				if (opener.open && opener.end < 0) {
					isOddMatch = false;
					if (opener.close || closer.open) {
						if ((opener.length + closer.length) % 3 === 0) {
							if (opener.length % 3 !== 0 || closer.length % 3 !== 0) isOddMatch = true;
						}
					}
					if (!isOddMatch) {
						lastJump = openerIdx > 0 && !delimiters[openerIdx - 1].open ? jumps[openerIdx - 1] + 1 : 0;
						jumps[closerIdx] = closerIdx - openerIdx + lastJump;
						jumps[openerIdx] = lastJump;
						closer.open = false;
						opener.end = closerIdx;
						opener.close = false;
						newMinOpenerIdx = -1;
						lastTokenIdx = -2;
						break;
					}
				}
			}
			if (newMinOpenerIdx !== -1) openersBottom[closer.marker][(closer.open ? 3 : 0) + (closer.length || 0) % 3] = newMinOpenerIdx;
		}
	}
	module.exports = function link_pairs(state) {
		var curr, tokens_meta = state.tokens_meta, max2 = state.tokens_meta.length;
		processDelimiters(state, state.delimiters);
		for (curr = 0; curr < max2; curr++) if (tokens_meta[curr] && tokens_meta[curr].delimiters) processDelimiters(state, tokens_meta[curr].delimiters);
	};
} });
var require_text_collapse = __commonJS({ "node_modules/markdown-it/lib/rules_inline/text_collapse.js"(exports, module) {
	"use strict";
	module.exports = function text_collapse(state) {
		var curr, last, level = 0, tokens = state.tokens, max2 = state.tokens.length;
		for (curr = last = 0; curr < max2; curr++) {
			if (tokens[curr].nesting < 0) level--;
			tokens[curr].level = level;
			if (tokens[curr].nesting > 0) level++;
			if (tokens[curr].type === "text" && curr + 1 < max2 && tokens[curr + 1].type === "text") tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
			else {
				if (curr !== last) tokens[last] = tokens[curr];
				last++;
			}
		}
		if (curr !== last) tokens.length = last;
	};
} });
var require_state_inline = __commonJS({ "node_modules/markdown-it/lib/rules_inline/state_inline.js"(exports, module) {
	"use strict";
	var Token = require_token();
	var isWhiteSpace = require_utils().isWhiteSpace;
	var isPunctChar = require_utils().isPunctChar;
	var isMdAsciiPunct = require_utils().isMdAsciiPunct;
	function StateInline(src, md, env, outTokens) {
		this.src = src;
		this.env = env;
		this.md = md;
		this.tokens = outTokens;
		this.tokens_meta = Array(outTokens.length);
		this.pos = 0;
		this.posMax = this.src.length;
		this.level = 0;
		this.pending = "";
		this.pendingLevel = 0;
		this.cache = {};
		this.delimiters = [];
		this._prev_delimiters = [];
		this.backticks = {};
		this.backticksScanned = false;
	}
	StateInline.prototype.pushPending = function() {
		var token = new Token("text", "", 0);
		token.content = this.pending;
		token.level = this.pendingLevel;
		this.tokens.push(token);
		this.pending = "";
		return token;
	};
	StateInline.prototype.push = function(type, tag, nesting) {
		if (this.pending) this.pushPending();
		var token = new Token(type, tag, nesting);
		var token_meta = null;
		if (nesting < 0) {
			this.level--;
			this.delimiters = this._prev_delimiters.pop();
		}
		token.level = this.level;
		if (nesting > 0) {
			this.level++;
			this._prev_delimiters.push(this.delimiters);
			this.delimiters = [];
			token_meta = { delimiters: this.delimiters };
		}
		this.pendingLevel = this.level;
		this.tokens.push(token);
		this.tokens_meta.push(token_meta);
		return token;
	};
	StateInline.prototype.scanDelims = function(start, canSplitWord) {
		var pos = start, lastChar, nextChar, count, can_open, can_close, isLastWhiteSpace, isLastPunctChar, isNextWhiteSpace, isNextPunctChar, left_flanking = true, right_flanking = true, max2 = this.posMax, marker = this.src.charCodeAt(start);
		lastChar = start > 0 ? this.src.charCodeAt(start - 1) : 32;
		while (pos < max2 && this.src.charCodeAt(pos) === marker) pos++;
		count = pos - start;
		nextChar = pos < max2 ? this.src.charCodeAt(pos) : 32;
		isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctChar(String.fromCharCode(lastChar));
		isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctChar(String.fromCharCode(nextChar));
		isLastWhiteSpace = isWhiteSpace(lastChar);
		isNextWhiteSpace = isWhiteSpace(nextChar);
		if (isNextWhiteSpace) left_flanking = false;
		else if (isNextPunctChar) {
			if (!(isLastWhiteSpace || isLastPunctChar)) left_flanking = false;
		}
		if (isLastWhiteSpace) right_flanking = false;
		else if (isLastPunctChar) {
			if (!(isNextWhiteSpace || isNextPunctChar)) right_flanking = false;
		}
		if (!canSplitWord) {
			can_open = left_flanking && (!right_flanking || isLastPunctChar);
			can_close = right_flanking && (!left_flanking || isNextPunctChar);
		} else {
			can_open = left_flanking;
			can_close = right_flanking;
		}
		return {
			can_open,
			can_close,
			length: count
		};
	};
	StateInline.prototype.Token = Token;
	module.exports = StateInline;
} });
var require_parser_inline = __commonJS({ "node_modules/markdown-it/lib/parser_inline.js"(exports, module) {
	"use strict";
	var Ruler = require_ruler();
	var _rules = [
		["text", require_text()],
		["newline", require_newline()],
		["escape", require_escape()],
		["backticks", require_backticks()],
		["strikethrough", require_strikethrough().tokenize],
		["emphasis", require_emphasis().tokenize],
		["link", require_link()],
		["image", require_image()],
		["autolink", require_autolink()],
		["html_inline", require_html_inline()],
		["entity", require_entity()]
	];
	var _rules2 = [
		["balance_pairs", require_balance_pairs()],
		["strikethrough", require_strikethrough().postProcess],
		["emphasis", require_emphasis().postProcess],
		["text_collapse", require_text_collapse()]
	];
	function ParserInline() {
		var i;
		this.ruler = new Ruler();
		for (i = 0; i < _rules.length; i++) this.ruler.push(_rules[i][0], _rules[i][1]);
		this.ruler2 = new Ruler();
		for (i = 0; i < _rules2.length; i++) this.ruler2.push(_rules2[i][0], _rules2[i][1]);
	}
	ParserInline.prototype.skipToken = function(state) {
		var ok, i, pos = state.pos, rules = this.ruler.getRules(""), len = rules.length, maxNesting = state.md.options.maxNesting, cache = state.cache;
		if (typeof cache[pos] !== "undefined") {
			state.pos = cache[pos];
			return;
		}
		if (state.level < maxNesting) for (i = 0; i < len; i++) {
			state.level++;
			ok = rules[i](state, true);
			state.level--;
			if (ok) break;
		}
		else state.pos = state.posMax;
		if (!ok) state.pos++;
		cache[pos] = state.pos;
	};
	ParserInline.prototype.tokenize = function(state) {
		var ok, i, rules = this.ruler.getRules(""), len = rules.length, end = state.posMax, maxNesting = state.md.options.maxNesting;
		while (state.pos < end) {
			if (state.level < maxNesting) for (i = 0; i < len; i++) {
				ok = rules[i](state, false);
				if (ok) break;
			}
			if (ok) {
				if (state.pos >= end) break;
				continue;
			}
			state.pending += state.src[state.pos++];
		}
		if (state.pending) state.pushPending();
	};
	ParserInline.prototype.parse = function(str, md, env, outTokens) {
		var i, rules, len;
		var state = new this.State(str, md, env, outTokens);
		this.tokenize(state);
		rules = this.ruler2.getRules("");
		len = rules.length;
		for (i = 0; i < len; i++) rules[i](state);
	};
	ParserInline.prototype.State = require_state_inline();
	module.exports = ParserInline;
} });
var require_re = __commonJS({ "node_modules/linkify-it/lib/re.js"(exports, module) {
	"use strict";
	module.exports = function(opts) {
		var re = {};
		re.src_Any = require_regex2().source;
		re.src_Cc = require_regex3().source;
		re.src_Z = require_regex5().source;
		re.src_P = require_regex().source;
		re.src_ZPCc = [
			re.src_Z,
			re.src_P,
			re.src_Cc
		].join("|");
		re.src_ZCc = [re.src_Z, re.src_Cc].join("|");
		var text_separators = "[><｜]";
		re.src_pseudo_letter = "(?:(?!" + text_separators + "|" + re.src_ZPCc + ")" + re.src_Any + ")";
		re.src_ip4 = "(?:(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)";
		re.src_auth = "(?:(?:(?!" + re.src_ZCc + "|[@/\\[\\]()]).)+@)?";
		re.src_port = "(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?";
		re.src_host_terminator = "(?=$|" + text_separators + "|" + re.src_ZPCc + ")(?!-|_|:\\d|\\.-|\\.(?!$|" + re.src_ZPCc + "))";
		re.src_path = "(?:[/?#](?:(?!" + re.src_ZCc + "|" + text_separators + `|[()[\\]{}.,"'?!\\-;]).|\\[(?:(?!` + re.src_ZCc + "|\\]).)*\\]|\\((?:(?!" + re.src_ZCc + "|[)]).)*\\)|\\{(?:(?!" + re.src_ZCc + "|[}]).)*\\}|\\\"(?:(?!" + re.src_ZCc + `|["]).)+\\"|\\'(?:(?!` + re.src_ZCc + "|[']).)+\\'|\\'(?=" + re.src_pseudo_letter + "|[-]).|\\.{2,}[a-zA-Z0-9%/&]|\\.(?!" + re.src_ZCc + "|[.]).|" + (opts && opts["---"] ? "\\-(?!--(?:[^-]|$))(?:-*)|" : "\\-+|") + ",(?!" + re.src_ZCc + ").|;(?!" + re.src_ZCc + ").|\\!+(?!" + re.src_ZCc + "|[!]).|\\?(?!" + re.src_ZCc + "|[?]).)+|\\/)?";
		re.src_email_name = "[\\-;:&=\\+\\$,\\.a-zA-Z0-9_][\\-;:&=\\+\\$,\\\"\\.a-zA-Z0-9_]*";
		re.src_xn = "xn--[a-z0-9\\-]{1,59}";
		re.src_domain_root = "(?:" + re.src_xn + "|" + re.src_pseudo_letter + "{1,63})";
		re.src_domain = "(?:" + re.src_xn + "|(?:" + re.src_pseudo_letter + ")|(?:" + re.src_pseudo_letter + "(?:-|" + re.src_pseudo_letter + "){0,61}" + re.src_pseudo_letter + "))";
		re.src_host = "(?:(?:(?:(?:" + re.src_domain + ")\\.)*" + re.src_domain + "))";
		re.tpl_host_fuzzy = "(?:" + re.src_ip4 + "|(?:(?:(?:" + re.src_domain + ")\\.)+(?:%TLDS%)))";
		re.tpl_host_no_ip_fuzzy = "(?:(?:(?:" + re.src_domain + ")\\.)+(?:%TLDS%))";
		re.src_host_strict = re.src_host + re.src_host_terminator;
		re.tpl_host_fuzzy_strict = re.tpl_host_fuzzy + re.src_host_terminator;
		re.src_host_port_strict = re.src_host + re.src_port + re.src_host_terminator;
		re.tpl_host_port_fuzzy_strict = re.tpl_host_fuzzy + re.src_port + re.src_host_terminator;
		re.tpl_host_port_no_ip_fuzzy_strict = re.tpl_host_no_ip_fuzzy + re.src_port + re.src_host_terminator;
		re.tpl_host_fuzzy_test = "localhost|www\\.|\\.\\d{1,3}\\.|(?:\\.(?:%TLDS%)(?:" + re.src_ZPCc + "|>|$))";
		re.tpl_email_fuzzy = "(^|" + text_separators + "|\"|\\(|" + re.src_ZCc + ")(" + re.src_email_name + "@" + re.tpl_host_fuzzy_strict + ")";
		re.tpl_link_fuzzy = "(^|(?![.:/\\-_@])(?:[$+<=>^`|｜]|" + re.src_ZPCc + "))((?![$+<=>^`|｜])" + re.tpl_host_port_fuzzy_strict + re.src_path + ")";
		re.tpl_link_no_ip_fuzzy = "(^|(?![.:/\\-_@])(?:[$+<=>^`|｜]|" + re.src_ZPCc + "))((?![$+<=>^`|｜])" + re.tpl_host_port_no_ip_fuzzy_strict + re.src_path + ")";
		return re;
	};
} });
var require_linkify_it = __commonJS({ "node_modules/linkify-it/index.js"(exports, module) {
	"use strict";
	function assign(obj) {
		Array.prototype.slice.call(arguments, 1).forEach(function(source) {
			if (!source) return;
			Object.keys(source).forEach(function(key) {
				obj[key] = source[key];
			});
		});
		return obj;
	}
	function _class(obj) {
		return Object.prototype.toString.call(obj);
	}
	function isString(obj) {
		return _class(obj) === "[object String]";
	}
	function isObject(obj) {
		return _class(obj) === "[object Object]";
	}
	function isRegExp(obj) {
		return _class(obj) === "[object RegExp]";
	}
	function isFunction2(obj) {
		return _class(obj) === "[object Function]";
	}
	function escapeRE(str) {
		return str.replace(/[.?*+^$[\]\\(){}|-]/g, "\\$&");
	}
	var defaultOptions = {
		fuzzyLink: true,
		fuzzyEmail: true,
		fuzzyIP: false
	};
	function isOptionsObj(obj) {
		return Object.keys(obj || {}).reduce(function(acc, k) {
			return acc || defaultOptions.hasOwnProperty(k);
		}, false);
	}
	var defaultSchemas = {
		"http:": { validate: function(text2, pos, self) {
			var tail = text2.slice(pos);
			if (!self.re.http) self.re.http = new RegExp("^\\/\\/" + self.re.src_auth + self.re.src_host_port_strict + self.re.src_path, "i");
			if (self.re.http.test(tail)) return tail.match(self.re.http)[0].length;
			return 0;
		} },
		"https:": "http:",
		"ftp:": "http:",
		"//": { validate: function(text2, pos, self) {
			var tail = text2.slice(pos);
			if (!self.re.no_http) self.re.no_http = new RegExp("^" + self.re.src_auth + "(?:localhost|(?:(?:" + self.re.src_domain + ")\\.)+" + self.re.src_domain_root + ")" + self.re.src_port + self.re.src_host_terminator + self.re.src_path, "i");
			if (self.re.no_http.test(tail)) {
				if (pos >= 3 && text2[pos - 3] === ":") return 0;
				if (pos >= 3 && text2[pos - 3] === "/") return 0;
				return tail.match(self.re.no_http)[0].length;
			}
			return 0;
		} },
		"mailto:": { validate: function(text2, pos, self) {
			var tail = text2.slice(pos);
			if (!self.re.mailto) self.re.mailto = new RegExp("^" + self.re.src_email_name + "@" + self.re.src_host_strict, "i");
			if (self.re.mailto.test(tail)) return tail.match(self.re.mailto)[0].length;
			return 0;
		} }
	};
	var tlds_2ch_src_re = "a[cdefgilmnoqrstuwxz]|b[abdefghijmnorstvwyz]|c[acdfghiklmnoruvwxyz]|d[ejkmoz]|e[cegrstu]|f[ijkmor]|g[abdefghilmnpqrstuwy]|h[kmnrtu]|i[delmnoqrst]|j[emop]|k[eghimnprwyz]|l[abcikrstuvy]|m[acdeghklmnopqrstuvwxyz]|n[acefgilopruz]|om|p[aefghklmnrstwy]|qa|r[eosuw]|s[abcdeghijklmnortuvxyz]|t[cdfghjklmnortvwz]|u[agksyz]|v[aceginu]|w[fs]|y[et]|z[amw]";
	var tlds_default = "biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|рф".split("|");
	function resetScanCache(self) {
		self.__index__ = -1;
		self.__text_cache__ = "";
	}
	function createValidator(re) {
		return function(text2, pos) {
			var tail = text2.slice(pos);
			if (re.test(tail)) return tail.match(re)[0].length;
			return 0;
		};
	}
	function createNormalizer() {
		return function(match, self) {
			self.normalize(match);
		};
	}
	function compile(self) {
		var re = self.re = require_re()(self.__opts__);
		var tlds = self.__tlds__.slice();
		self.onCompile();
		if (!self.__tlds_replaced__) tlds.push(tlds_2ch_src_re);
		tlds.push(re.src_xn);
		re.src_tlds = tlds.join("|");
		function untpl(tpl) {
			return tpl.replace("%TLDS%", re.src_tlds);
		}
		re.email_fuzzy = RegExp(untpl(re.tpl_email_fuzzy), "i");
		re.link_fuzzy = RegExp(untpl(re.tpl_link_fuzzy), "i");
		re.link_no_ip_fuzzy = RegExp(untpl(re.tpl_link_no_ip_fuzzy), "i");
		re.host_fuzzy_test = RegExp(untpl(re.tpl_host_fuzzy_test), "i");
		var aliases = [];
		self.__compiled__ = {};
		function schemaError(name, val) {
			throw new Error("(LinkifyIt) Invalid schema \"" + name + "\": " + val);
		}
		Object.keys(self.__schemas__).forEach(function(name) {
			var val = self.__schemas__[name];
			if (val === null) return;
			var compiled = {
				validate: null,
				link: null
			};
			self.__compiled__[name] = compiled;
			if (isObject(val)) {
				if (isRegExp(val.validate)) compiled.validate = createValidator(val.validate);
				else if (isFunction2(val.validate)) compiled.validate = val.validate;
				else schemaError(name, val);
				if (isFunction2(val.normalize)) compiled.normalize = val.normalize;
				else if (!val.normalize) compiled.normalize = createNormalizer();
				else schemaError(name, val);
				return;
			}
			if (isString(val)) {
				aliases.push(name);
				return;
			}
			schemaError(name, val);
		});
		aliases.forEach(function(alias) {
			if (!self.__compiled__[self.__schemas__[alias]]) return;
			self.__compiled__[alias].validate = self.__compiled__[self.__schemas__[alias]].validate;
			self.__compiled__[alias].normalize = self.__compiled__[self.__schemas__[alias]].normalize;
		});
		self.__compiled__[""] = {
			validate: null,
			normalize: createNormalizer()
		};
		var slist = Object.keys(self.__compiled__).filter(function(name) {
			return name.length > 0 && self.__compiled__[name];
		}).map(escapeRE).join("|");
		self.re.schema_test = RegExp("(^|(?!_)(?:[><｜]|" + re.src_ZPCc + "))(" + slist + ")", "i");
		self.re.schema_search = RegExp("(^|(?!_)(?:[><｜]|" + re.src_ZPCc + "))(" + slist + ")", "ig");
		self.re.pretest = RegExp("(" + self.re.schema_test.source + ")|(" + self.re.host_fuzzy_test.source + ")|@", "i");
		resetScanCache(self);
	}
	function Match(self, shift) {
		var start = self.__index__, end = self.__last_index__, text2 = self.__text_cache__.slice(start, end);
		this.schema = self.__schema__.toLowerCase();
		this.index = start + shift;
		this.lastIndex = end + shift;
		this.raw = text2;
		this.text = text2;
		this.url = text2;
	}
	function createMatch(self, shift) {
		var match = new Match(self, shift);
		self.__compiled__[match.schema].normalize(match, self);
		return match;
	}
	function LinkifyIt(schemas, options) {
		if (!(this instanceof LinkifyIt)) return new LinkifyIt(schemas, options);
		if (!options) {
			if (isOptionsObj(schemas)) {
				options = schemas;
				schemas = {};
			}
		}
		this.__opts__ = assign({}, defaultOptions, options);
		this.__index__ = -1;
		this.__last_index__ = -1;
		this.__schema__ = "";
		this.__text_cache__ = "";
		this.__schemas__ = assign({}, defaultSchemas, schemas);
		this.__compiled__ = {};
		this.__tlds__ = tlds_default;
		this.__tlds_replaced__ = false;
		this.re = {};
		compile(this);
	}
	LinkifyIt.prototype.add = function add(schema, definition) {
		this.__schemas__[schema] = definition;
		compile(this);
		return this;
	};
	LinkifyIt.prototype.set = function set(options) {
		this.__opts__ = assign(this.__opts__, options);
		return this;
	};
	LinkifyIt.prototype.test = function test(text2) {
		this.__text_cache__ = text2;
		this.__index__ = -1;
		if (!text2.length) return false;
		var m, ml, me, len, shift, next, re, tld_pos, at_pos;
		if (this.re.schema_test.test(text2)) {
			re = this.re.schema_search;
			re.lastIndex = 0;
			while ((m = re.exec(text2)) !== null) {
				len = this.testSchemaAt(text2, m[2], re.lastIndex);
				if (len) {
					this.__schema__ = m[2];
					this.__index__ = m.index + m[1].length;
					this.__last_index__ = m.index + m[0].length + len;
					break;
				}
			}
		}
		if (this.__opts__.fuzzyLink && this.__compiled__["http:"]) {
			tld_pos = text2.search(this.re.host_fuzzy_test);
			if (tld_pos >= 0) {
				if (this.__index__ < 0 || tld_pos < this.__index__) {
					if ((ml = text2.match(this.__opts__.fuzzyIP ? this.re.link_fuzzy : this.re.link_no_ip_fuzzy)) !== null) {
						shift = ml.index + ml[1].length;
						if (this.__index__ < 0 || shift < this.__index__) {
							this.__schema__ = "";
							this.__index__ = shift;
							this.__last_index__ = ml.index + ml[0].length;
						}
					}
				}
			}
		}
		if (this.__opts__.fuzzyEmail && this.__compiled__["mailto:"]) {
			at_pos = text2.indexOf("@");
			if (at_pos >= 0) {
				if ((me = text2.match(this.re.email_fuzzy)) !== null) {
					shift = me.index + me[1].length;
					next = me.index + me[0].length;
					if (this.__index__ < 0 || shift < this.__index__ || shift === this.__index__ && next > this.__last_index__) {
						this.__schema__ = "mailto:";
						this.__index__ = shift;
						this.__last_index__ = next;
					}
				}
			}
		}
		return this.__index__ >= 0;
	};
	LinkifyIt.prototype.pretest = function pretest(text2) {
		return this.re.pretest.test(text2);
	};
	LinkifyIt.prototype.testSchemaAt = function testSchemaAt(text2, schema, pos) {
		if (!this.__compiled__[schema.toLowerCase()]) return 0;
		return this.__compiled__[schema.toLowerCase()].validate(text2, pos, this);
	};
	LinkifyIt.prototype.match = function match(text2) {
		var shift = 0, result = [];
		if (this.__index__ >= 0 && this.__text_cache__ === text2) {
			result.push(createMatch(this, shift));
			shift = this.__last_index__;
		}
		var tail = shift ? text2.slice(shift) : text2;
		while (this.test(tail)) {
			result.push(createMatch(this, shift));
			tail = tail.slice(this.__last_index__);
			shift += this.__last_index__;
		}
		if (result.length) return result;
		return null;
	};
	LinkifyIt.prototype.tlds = function tlds(list2, keepOld) {
		list2 = Array.isArray(list2) ? list2 : [list2];
		if (!keepOld) {
			this.__tlds__ = list2.slice();
			this.__tlds_replaced__ = true;
			compile(this);
			return this;
		}
		this.__tlds__ = this.__tlds__.concat(list2).sort().filter(function(el, idx, arr) {
			return el !== arr[idx - 1];
		}).reverse();
		compile(this);
		return this;
	};
	LinkifyIt.prototype.normalize = function normalize(match) {
		if (!match.schema) match.url = "http://" + match.url;
		if (match.schema === "mailto:" && !/^mailto:/i.test(match.url)) match.url = "mailto:" + match.url;
	};
	LinkifyIt.prototype.onCompile = function onCompile() {};
	module.exports = LinkifyIt;
} });
var require_punycode = __commonJS({ "node_modules/punycode/punycode.js"(exports, module) {
	"use strict";
	var maxInt = 0x7fffffff;
	var base = 36;
	var tMin = 1;
	var tMax = 26;
	var skew = 38;
	var damp = 700;
	var initialBias = 72;
	var initialN = 128;
	var delimiter = "-";
	var regexPunycode = /^xn--/;
	var regexNonASCII = /[^\0-\x7E]/;
	var regexSeparators = /[\x2E\u3002\uFF0E\uFF61]/g;
	var errors = {
		"overflow": "Overflow: input needs wider integers to process",
		"not-basic": "Illegal input >= 0x80 (not a basic code point)",
		"invalid-input": "Invalid input"
	};
	var baseMinusTMin = base - tMin;
	var floor = Math.floor;
	var stringFromCharCode = String.fromCharCode;
	function error2(type) {
		throw new RangeError(errors[type]);
	}
	function map(array, fn) {
		const result = [];
		let length = array.length;
		while (length--) result[length] = fn(array[length]);
		return result;
	}
	function mapDomain(string, fn) {
		const parts = string.split("@");
		let result = "";
		if (parts.length > 1) {
			result = parts[0] + "@";
			string = parts[1];
		}
		string = string.replace(regexSeparators, ".");
		const encoded = map(string.split("."), fn).join(".");
		return result + encoded;
	}
	function ucs2decode(string) {
		const output = [];
		let counter = 0;
		const length = string.length;
		while (counter < length) {
			const value = string.charCodeAt(counter++);
			if (value >= 55296 && value <= 56319 && counter < length) {
				const extra = string.charCodeAt(counter++);
				if ((extra & 64512) == 56320) output.push(((value & 1023) << 10) + (extra & 1023) + 65536);
				else {
					output.push(value);
					counter--;
				}
			} else output.push(value);
		}
		return output;
	}
	var ucs2encode = (array) => String.fromCodePoint(...array);
	var basicToDigit = function(codePoint) {
		if (codePoint - 48 < 10) return codePoint - 22;
		if (codePoint - 65 < 26) return codePoint - 65;
		if (codePoint - 97 < 26) return codePoint - 97;
		return base;
	};
	var digitToBasic = function(digit, flag) {
		return digit + 22 + 75 * (digit < 26) - ((flag != 0) << 5);
	};
	var adapt = function(delta, numPoints, firstTime) {
		let k = 0;
		delta = firstTime ? floor(delta / damp) : delta >> 1;
		delta += floor(delta / numPoints);
		for (; delta > baseMinusTMin * tMax >> 1; k += base) delta = floor(delta / baseMinusTMin);
		return floor(k + (baseMinusTMin + 1) * delta / (delta + skew));
	};
	var decode = function(input) {
		const output = [];
		const inputLength = input.length;
		let i = 0;
		let n = initialN;
		let bias = initialBias;
		let basic = input.lastIndexOf(delimiter);
		if (basic < 0) basic = 0;
		for (let j = 0; j < basic; ++j) {
			if (input.charCodeAt(j) >= 128) error2("not-basic");
			output.push(input.charCodeAt(j));
		}
		for (let index = basic > 0 ? basic + 1 : 0; index < inputLength;) {
			let oldi = i;
			for (let w = 1, k = base;; k += base) {
				if (index >= inputLength) error2("invalid-input");
				const digit = basicToDigit(input.charCodeAt(index++));
				if (digit >= base || digit > floor((maxInt - i) / w)) error2("overflow");
				i += digit * w;
				const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
				if (digit < t) break;
				const baseMinusT = base - t;
				if (w > floor(maxInt / baseMinusT)) error2("overflow");
				w *= baseMinusT;
			}
			const out = output.length + 1;
			bias = adapt(i - oldi, out, oldi == 0);
			if (floor(i / out) > maxInt - n) error2("overflow");
			n += floor(i / out);
			i %= out;
			output.splice(i++, 0, n);
		}
		return String.fromCodePoint(...output);
	};
	var encode = function(input) {
		const output = [];
		input = ucs2decode(input);
		let inputLength = input.length;
		let n = initialN;
		let delta = 0;
		let bias = initialBias;
		for (const currentValue of input) if (currentValue < 128) output.push(stringFromCharCode(currentValue));
		let basicLength = output.length;
		let handledCPCount = basicLength;
		if (basicLength) output.push(delimiter);
		while (handledCPCount < inputLength) {
			let m = maxInt;
			for (const currentValue of input) if (currentValue >= n && currentValue < m) m = currentValue;
			const handledCPCountPlusOne = handledCPCount + 1;
			if (m - n > floor((maxInt - delta) / handledCPCountPlusOne)) error2("overflow");
			delta += (m - n) * handledCPCountPlusOne;
			n = m;
			for (const currentValue of input) {
				if (currentValue < n && ++delta > maxInt) error2("overflow");
				if (currentValue == n) {
					let q = delta;
					for (let k = base;; k += base) {
						const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
						if (q < t) break;
						const qMinusT = q - t;
						const baseMinusT = base - t;
						output.push(stringFromCharCode(digitToBasic(t + qMinusT % baseMinusT, 0)));
						q = floor(qMinusT / baseMinusT);
					}
					output.push(stringFromCharCode(digitToBasic(q, 0)));
					bias = adapt(delta, handledCPCountPlusOne, handledCPCount == basicLength);
					delta = 0;
					++handledCPCount;
				}
			}
			++delta;
			++n;
		}
		return output.join("");
	};
	var toUnicode = function(input) {
		return mapDomain(input, function(string) {
			return regexPunycode.test(string) ? decode(string.slice(4).toLowerCase()) : string;
		});
	};
	var toASCII = function(input) {
		return mapDomain(input, function(string) {
			return regexNonASCII.test(string) ? "xn--" + encode(string) : string;
		});
	};
	module.exports = {
		"version": "2.1.0",
		"ucs2": {
			"decode": ucs2decode,
			"encode": ucs2encode
		},
		"decode": decode,
		"encode": encode,
		"toASCII": toASCII,
		"toUnicode": toUnicode
	};
} });
var require_default = __commonJS({ "node_modules/markdown-it/lib/presets/default.js"(exports, module) {
	"use strict";
	module.exports = {
		options: {
			html: false,
			xhtmlOut: false,
			breaks: false,
			langPrefix: "language-",
			linkify: false,
			typographer: false,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 100
		},
		components: {
			core: {},
			block: {},
			inline: {}
		}
	};
} });
var require_zero = __commonJS({ "node_modules/markdown-it/lib/presets/zero.js"(exports, module) {
	"use strict";
	module.exports = {
		options: {
			html: false,
			xhtmlOut: false,
			breaks: false,
			langPrefix: "language-",
			linkify: false,
			typographer: false,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 20
		},
		components: {
			core: { rules: [
				"normalize",
				"block",
				"inline"
			] },
			block: { rules: ["paragraph"] },
			inline: {
				rules: ["text"],
				rules2: ["balance_pairs", "text_collapse"]
			}
		}
	};
} });
var require_commonmark = __commonJS({ "node_modules/markdown-it/lib/presets/commonmark.js"(exports, module) {
	"use strict";
	module.exports = {
		options: {
			html: true,
			xhtmlOut: true,
			breaks: false,
			langPrefix: "language-",
			linkify: false,
			typographer: false,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 20
		},
		components: {
			core: { rules: [
				"normalize",
				"block",
				"inline"
			] },
			block: { rules: [
				"blockquote",
				"code",
				"fence",
				"heading",
				"hr",
				"html_block",
				"lheading",
				"list",
				"reference",
				"paragraph"
			] },
			inline: {
				rules: [
					"autolink",
					"backticks",
					"emphasis",
					"entity",
					"escape",
					"html_inline",
					"image",
					"link",
					"newline",
					"text"
				],
				rules2: [
					"balance_pairs",
					"emphasis",
					"text_collapse"
				]
			}
		}
	};
} });
var require_lib = __commonJS({ "node_modules/markdown-it/lib/index.js"(exports, module) {
	"use strict";
	var utils = require_utils();
	var helpers = require_helpers();
	var Renderer = require_renderer();
	var ParserCore = require_parser_core();
	var ParserBlock = require_parser_block();
	var ParserInline = require_parser_inline();
	var LinkifyIt = require_linkify_it();
	var mdurl = require_mdurl();
	var punycode = require_punycode();
	var config = {
		default: require_default(),
		zero: require_zero(),
		commonmark: require_commonmark()
	};
	var BAD_PROTO_RE = /^(vbscript|javascript|file|data):/;
	var GOOD_DATA_RE = /^data:image\/(gif|png|jpeg|webp);/;
	function validateLink(url) {
		var str = url.trim().toLowerCase();
		return BAD_PROTO_RE.test(str) ? GOOD_DATA_RE.test(str) ? true : false : true;
	}
	var RECODE_HOSTNAME_FOR = [
		"http:",
		"https:",
		"mailto:"
	];
	function normalizeLink(url) {
		var parsed = mdurl.parse(url, true);
		if (parsed.hostname) {
			if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) try {
				parsed.hostname = punycode.toASCII(parsed.hostname);
			} catch (er) {}
		}
		return mdurl.encode(mdurl.format(parsed));
	}
	function normalizeLinkText(url) {
		var parsed = mdurl.parse(url, true);
		if (parsed.hostname) {
			if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) try {
				parsed.hostname = punycode.toUnicode(parsed.hostname);
			} catch (er) {}
		}
		return mdurl.decode(mdurl.format(parsed), mdurl.decode.defaultChars + "%");
	}
	function MarkdownIt3(presetName, options) {
		if (!(this instanceof MarkdownIt3)) return new MarkdownIt3(presetName, options);
		if (!options) {
			if (!utils.isString(presetName)) {
				options = presetName || {};
				presetName = "default";
			}
		}
		this.inline = new ParserInline();
		this.block = new ParserBlock();
		this.core = new ParserCore();
		this.renderer = new Renderer();
		this.linkify = new LinkifyIt();
		this.validateLink = validateLink;
		this.normalizeLink = normalizeLink;
		this.normalizeLinkText = normalizeLinkText;
		this.utils = utils;
		this.helpers = utils.assign({}, helpers);
		this.options = {};
		this.configure(presetName);
		if (options) this.set(options);
	}
	MarkdownIt3.prototype.set = function(options) {
		utils.assign(this.options, options);
		return this;
	};
	MarkdownIt3.prototype.configure = function(presets) {
		var self = this, presetName;
		if (utils.isString(presets)) {
			presetName = presets;
			presets = config[presetName];
			if (!presets) throw new Error("Wrong `markdown-it` preset \"" + presetName + "\", check name");
		}
		if (!presets) throw new Error("Wrong `markdown-it` preset, can't be empty");
		if (presets.options) self.set(presets.options);
		if (presets.components) Object.keys(presets.components).forEach(function(name) {
			if (presets.components[name].rules) self[name].ruler.enableOnly(presets.components[name].rules);
			if (presets.components[name].rules2) self[name].ruler2.enableOnly(presets.components[name].rules2);
		});
		return this;
	};
	MarkdownIt3.prototype.enable = function(list2, ignoreInvalid) {
		var result = [];
		if (!Array.isArray(list2)) list2 = [list2];
		[
			"core",
			"block",
			"inline"
		].forEach(function(chain) {
			result = result.concat(this[chain].ruler.enable(list2, true));
		}, this);
		result = result.concat(this.inline.ruler2.enable(list2, true));
		var missed = list2.filter(function(name) {
			return result.indexOf(name) < 0;
		});
		if (missed.length && !ignoreInvalid) throw new Error("MarkdownIt. Failed to enable unknown rule(s): " + missed);
		return this;
	};
	MarkdownIt3.prototype.disable = function(list2, ignoreInvalid) {
		var result = [];
		if (!Array.isArray(list2)) list2 = [list2];
		[
			"core",
			"block",
			"inline"
		].forEach(function(chain) {
			result = result.concat(this[chain].ruler.disable(list2, true));
		}, this);
		result = result.concat(this.inline.ruler2.disable(list2, true));
		var missed = list2.filter(function(name) {
			return result.indexOf(name) < 0;
		});
		if (missed.length && !ignoreInvalid) throw new Error("MarkdownIt. Failed to disable unknown rule(s): " + missed);
		return this;
	};
	MarkdownIt3.prototype.use = function(plugin4) {
		var args = [this].concat(Array.prototype.slice.call(arguments, 1));
		plugin4.apply(plugin4, args);
		return this;
	};
	MarkdownIt3.prototype.parse = function(src, env) {
		if (typeof src !== "string") throw new Error("Input data should be a String");
		var state = new this.core.State(src, this, env);
		this.core.process(state);
		return state.tokens;
	};
	MarkdownIt3.prototype.render = function(src, env) {
		env = env || {};
		return this.renderer.render(this.parse(src, env), this.options, env);
	};
	MarkdownIt3.prototype.parseInline = function(src, env) {
		var state = new this.core.State(src, this, env);
		state.inlineMode = true;
		this.core.process(state);
		return state.tokens;
	};
	MarkdownIt3.prototype.renderInline = function(src, env) {
		env = env || {};
		return this.renderer.render(this.parseInline(src, env), this.options, env);
	};
	module.exports = MarkdownIt3;
} });
var require_markdown_it = __commonJS({ "node_modules/markdown-it/index.js"(exports, module) {
	"use strict";
	module.exports = require_lib();
} });
var base_exports = {};
__export(base_exports, {
	getAstValues: () => getAstValues,
	isAst: () => isAst,
	isFunction: () => isFunction,
	isVariable: () => isVariable,
	resolve: () => resolve
});
function isAst(value) {
	return !!value?.$$mdtype;
}
function isFunction(value) {
	return !!(value?.$$mdtype === "Function");
}
function isVariable(value) {
	return !!(value?.$$mdtype === "Variable");
}
function* getAstValues(value) {
	if (value == null || typeof value !== "object") return;
	if (Array.isArray(value)) for (const v of value) yield* getAstValues(v);
	if (isAst(value)) yield value;
	if (Object.getPrototypeOf(value) !== Object.prototype) return;
	for (const v of Object.values(value)) yield* getAstValues(v);
}
function resolve(value, config = {}) {
	if (value == null || typeof value !== "object") return value;
	if (Array.isArray(value)) return value.map((item2) => resolve(item2, config));
	if (isAst(value) && value?.resolve instanceof Function) return value.resolve(config);
	if (Object.getPrototypeOf(value) !== Object.prototype) return value;
	const output = {};
	for (const [k, v] of Object.entries(value)) output[k] = resolve(v, config);
	return output;
}
var Tag = class {
	constructor(name = "div", attributes = {}, children = []) {
		this.$$mdtype = "Tag";
		this.name = name;
		this.attributes = attributes;
		this.children = children;
	}
};
Tag.isTag = (tag) => {
	return !!(tag?.$$mdtype === "Tag");
};
var Class = class {
	validate(value, _config, key) {
		if (typeof value === "string" || typeof value === "object") return [];
		return [{
			id: "attribute-type-invalid",
			level: "error",
			message: `Attribute '${key}' must be type 'string | object'`
		}];
	}
	transform(value) {
		if (!value || typeof value === "string") return value;
		const classes = [];
		for (const [k, v] of Object.entries(value ?? {})) if (v) classes.push(k);
		return classes.join(" ");
	}
};
var Id = class {
	validate(value) {
		if (typeof value === "string" && value.match(/^[a-zA-Z]/)) return [];
		return [{
			id: "attribute-value-invalid",
			level: "error",
			message: "The 'id' attribute must start with a letter"
		}];
	}
};
var import_tag = __toModule(require_tag());
var Variable = class {
	constructor(path = []) {
		this.$$mdtype = "Variable";
		this.path = path;
	}
	resolve({ variables } = {}) {
		return variables instanceof Function ? variables(this.path) : this.path.reduce((obj = {}, key) => obj[key], variables);
	}
};
var Function2 = class {
	constructor(name, parameters) {
		this.$$mdtype = "Function";
		this.name = name;
		this.parameters = parameters;
	}
	resolve(config = {}) {
		const fn = config?.functions?.[this.name];
		if (!fn) return null;
		const parameters = resolve(this.parameters, config);
		return fn.transform?.(parameters, config);
	}
};
var STATES;
(function(STATES2) {
	STATES2[STATES2["normal"] = 0] = "normal";
	STATES2[STATES2["string"] = 1] = "string";
	STATES2[STATES2["escape"] = 2] = "escape";
})(STATES || (STATES = {}));
var OPEN = "{%";
var CLOSE = "%}";
var IDENTIFIER_REGEX = /^[a-zA-Z0-9_-]+$/;
function isIdentifier(s2) {
	return typeof s2 === "string" && IDENTIFIER_REGEX.test(s2);
}
function isPromise(a) {
	return a && typeof a === "object" && typeof a.then === "function";
}
function findTagEnd(content, start = 0) {
	let state = 0;
	for (let pos = start; pos < content.length; pos++) {
		const char = content[pos];
		switch (state) {
			case 1:
				switch (char) {
					case "\"":
						state = 0;
						break;
					case "\\": state = 2;
				}
				break;
			case 2:
				state = 1;
				break;
			case 0: if (char === "\"") state = 1;
			else if (content.startsWith(CLOSE, pos)) return pos;
		}
	}
	return null;
}
function parseTag(content, line, contentStart) {
	try {
		return (0, import_tag.parse)(content, {
			Variable,
			Function: Function2
		});
	} catch (error2) {
		if (!(error2 instanceof import_tag.SyntaxError)) throw error2;
		const { message, location: { start, end } } = error2;
		return {
			type: "error",
			meta: { error: {
				message,
				location: {
					start: {
						line,
						character: start.offset + contentStart
					},
					end: {
						line: line + 1,
						character: end.offset + contentStart
					}
				}
			} }
		};
	}
}
function parseTags(content, firstLine = 0) {
	let line = firstLine + 1;
	const output = [];
	let start = 0;
	for (let pos = 0; pos < content.length; pos++) {
		if (content[pos] === "\n") {
			line++;
			continue;
		}
		if (!content.startsWith(OPEN, pos)) continue;
		const end = findTagEnd(content, pos);
		if (end == null) {
			pos = pos + OPEN.length;
			continue;
		}
		const text2 = content.slice(pos, end + CLOSE.length);
		const inner = content.slice(pos + OPEN.length, end);
		const lineStart = content.lastIndexOf("\n", pos);
		const lineEnd = content.indexOf("\n", end);
		const lineContent = content.slice(lineStart, lineEnd);
		const tag = parseTag(inner.trim(), line, pos - lineStart);
		const precedingTextEnd = lineContent.trim() === text2 ? lineStart : pos;
		const precedingText = content.slice(start, precedingTextEnd);
		output.push({
			type: "text",
			start,
			end: pos - 1,
			content: precedingText
		});
		output.push({
			map: [line, line + 1],
			position: {
				start: pos - lineStart,
				end: pos - lineStart + text2.length
			},
			start: pos,
			end: pos + text2.length - 1,
			info: text2,
			...tag
		});
		start = end + CLOSE.length;
		pos = start - 1;
	}
	output.push({
		type: "text",
		start,
		end: content.length - 1,
		content: content.slice(start)
	});
	return output;
}
var globalAttributes = {
	class: {
		type: Class,
		render: true
	},
	id: {
		type: Id,
		render: true
	}
};
var transformer_default = {
	findSchema(node2, { nodes = {}, tags = {} } = {}) {
		return node2.tag ? tags[node2.tag] : nodes[node2.type];
	},
	attributes(node2, config = {}) {
		const schema = this.findSchema(node2, config) ?? {};
		const output = {};
		const attrs = {
			...globalAttributes,
			...schema.attributes
		};
		for (const [key, attr] of Object.entries(attrs)) {
			if (attr.render == false) continue;
			const name = typeof attr.render === "string" ? attr.render : key;
			let value = node2.attributes[key];
			if (typeof attr.type === "function") {
				const instance = new attr.type();
				if (instance.transform) value = instance.transform(value, config);
			}
			value = value === void 0 ? attr.default : value;
			if (value === void 0) continue;
			output[name] = value;
		}
		if (schema.slots) for (const [key, slot2] of Object.entries(schema.slots)) {
			if (slot2.render === false) continue;
			const name = typeof slot2.render === "string" ? slot2.render : key;
			if (node2.slots[key]) output[name] = this.node(node2.slots[key], config);
		}
		return output;
	},
	children(node2, config = {}) {
		const children = node2.children.flatMap((child) => this.node(child, config));
		if (children.some(isPromise)) return Promise.all(children);
		return children;
	},
	node(node2, config = {}) {
		const schema = this.findSchema(node2, config) ?? {};
		if (schema && schema.transform instanceof Function) return schema.transform(node2, config);
		const children = this.children(node2, config);
		if (!schema || !schema.render) return children;
		const attributes = this.attributes(node2, config);
		if (isPromise(attributes) || isPromise(children)) return Promise.all([attributes, children]).then((values) => new Tag(schema.render, ...values));
		return new Tag(schema.render, attributes, children);
	}
};
var Node = class {
	constructor(type = "node", attributes = {}, children = [], tag) {
		this.$$mdtype = "Node";
		this.errors = [];
		this.lines = [];
		this.inline = false;
		this.attributes = attributes;
		this.children = children;
		this.type = type;
		this.tag = tag;
		this.annotations = [];
		this.slots = {};
	}
	*walk() {
		for (const child of [...Object.values(this.slots), ...this.children]) {
			yield child;
			yield* child.walk();
		}
	}
	push(node2) {
		this.children.push(node2);
	}
	resolve(config = {}) {
		return Object.assign(new Node(), this, {
			children: this.children.map((child) => child.resolve(config)),
			attributes: resolve(this.attributes, config),
			slots: Object.fromEntries(Object.entries(this.slots).map(([name, slot2]) => [name, slot2.resolve(config)]))
		});
	}
	findSchema(config = {}) {
		return transformer_default.findSchema(this, config);
	}
	transformAttributes(config = {}) {
		return transformer_default.attributes(this, config);
	}
	transformChildren(config) {
		return transformer_default.children(this, config);
	}
	transform(config) {
		return transformer_default.node(this, config);
	}
};
var AstTypes = {
	Function: Function2,
	Node,
	Variable
};
function reviver(_, value) {
	if (!value) return value;
	const klass = AstTypes[value.$$mdtype];
	return klass ? Object.assign(new klass(), value) : value;
}
function fromJSON(text2) {
	return JSON.parse(text2, reviver);
}
var ast_default = {
	...AstTypes,
	...base_exports,
	fromJSON
};
var SPACE = " ";
var SEP = ", ";
var NL = "\n";
var OL = ".";
var UL = "-";
var MAX_TAG_OPENING_WIDTH = 80;
var WRAPPING_TYPES = [
	"strong",
	"em",
	"s"
];
var max = (a, b) => Math.max(a, b);
var increment = (o, n = 2) => ({
	...o,
	indent: (o.indent || 0) + n
});
function* formatChildren(a, options) {
	for (const child of a.children) yield* formatValue(child, options);
}
function* formatInline(g) {
	yield [...g].join("").trim();
}
function* formatTableRow(items) {
	yield `| ${items.join(" | ")} |`;
}
function formatScalar(v) {
	if (v === void 0) return;
	if (ast_default.isAst(v)) return format(v);
	if (v === null) return "null";
	if (Array.isArray(v)) return "[" + v.map(formatScalar).join(SEP) + "]";
	if (typeof v === "object") return "{" + Object.entries(v).map(([key, value]) => `${isIdentifier(key) ? key : `"${key}"`}: ${formatScalar(value)}`).join(SEP) + "}";
	return JSON.stringify(v);
}
function formatAnnotationValue(a) {
	const formattedValue = formatScalar(a.value);
	if (formattedValue === void 0) return void 0;
	if (a.name === "primary") return formattedValue;
	if (a.name === "id" && typeof a.value === "string" && isIdentifier(a.value)) return "#" + a.value;
	if (a.type === "class" && isIdentifier(a.name)) return "." + a.name;
	return `${a.name}=${formattedValue}`;
}
function* formatAttributes(n) {
	for (const [key, value] of Object.entries(n.attributes)) if (key === "class" && typeof value === "object" && !ast_default.isAst(value)) for (const name of Object.keys(value)) yield formatAnnotationValue({
		type: "class",
		name,
		value
	});
	else yield formatAnnotationValue({
		type: "attribute",
		name: key,
		value
	});
}
function* formatAnnotations(n) {
	if (n.annotations.length) {
		yield OPEN + SPACE;
		yield n.annotations.map(formatAnnotationValue).join(SPACE);
		yield SPACE + CLOSE;
	}
}
function* formatVariable(v) {
	yield "$";
	yield v.path.map((p, i) => {
		if (i === 0) return p;
		if (isIdentifier(p)) return "." + p;
		if (typeof p === "number") return `[${p}]`;
		return `["${p}"]`;
	}).join("");
}
function* formatFunction(f) {
	yield f.name;
	yield "(";
	yield Object.values(f.parameters).map(formatScalar).join(SEP);
	yield ")";
}
function* trimStart(g) {
	let n;
	do {
		const { value, done } = g.next();
		if (done) return;
		n = value.trimStart();
	} while (!n.length);
	yield n;
	yield* g;
}
function* escapeMarkdownCharacters(s2, characters) {
	yield s2.replace(characters, "\\$&").replace(/* @__PURE__ */ new RegExp("\xA0", "g"), "&nbsp;");
}
function* formatNode(n, o = {}) {
	const no = {
		...o,
		parent: n
	};
	const indent = SPACE.repeat(no.indent || 0);
	switch (n.type) {
		case "document":
			if (n.attributes.frontmatter && n.attributes.frontmatter.length) yield "---" + NL + n.attributes.frontmatter + NL + "---" + NL + NL;
			yield* trimStart(formatChildren(n, no));
			break;
		case "heading":
			yield NL;
			yield indent;
			yield "#".repeat(n.attributes.level || 1);
			yield SPACE;
			yield* trimStart(formatChildren(n, no));
			yield* formatAnnotations(n);
			yield NL;
			break;
		case "paragraph":
			yield NL;
			yield* formatChildren(n, no);
			yield* formatAnnotations(n);
			yield NL;
			break;
		case "inline":
			yield indent;
			yield* formatChildren(n, no);
			break;
		case "image":
			yield "!";
			yield "[";
			yield* formatValue(n.attributes.alt, no);
			yield "]";
			yield "(";
			yield* typeof n.attributes.src === "string" ? escapeMarkdownCharacters(n.attributes.src, /[()]/) : formatValue(n.attributes.src, no);
			if (n.attributes.title) yield SPACE + `"${n.attributes.title}"`;
			yield ")";
			break;
		case "link":
			yield "[";
			yield* formatChildren(n, no);
			yield "]";
			yield "(";
			yield* typeof n.attributes.href === "string" ? escapeMarkdownCharacters(n.attributes.href, /[()]/g) : formatValue(n.attributes.href, no);
			if (n.attributes.title) yield SPACE + `"${n.attributes.title}"`;
			yield ")";
			break;
		case "text": {
			const { content } = n.attributes;
			if (ast_default.isAst(content)) {
				yield OPEN + SPACE;
				yield* formatValue(content, no);
				yield SPACE + CLOSE;
			} else if (o.parent && WRAPPING_TYPES.includes(o.parent.type)) yield* escapeMarkdownCharacters(content, /[*_~]/g);
			else yield* escapeMarkdownCharacters(content, /^[*>#]/);
			break;
		}
		case "blockquote": {
			const prefix = ">" + SPACE;
			yield n.children.map((child) => format(child, no).trimStart()).map((d) => NL + indent + prefix + d).join(indent + prefix);
			break;
		}
		case "hr":
			yield NL;
			yield indent;
			yield "---";
			yield NL;
			break;
		case "fence": {
			yield NL;
			yield indent;
			const innerFenceLength = (n.attributes.content.match(/`{3,}/g) || []).map((s2) => s2.length).reduce(max, 0);
			const boundary = "`".repeat(innerFenceLength ? innerFenceLength + 1 : 3);
			yield boundary;
			if (n.attributes.language) yield n.attributes.language;
			if (n.annotations.length) yield SPACE;
			yield* formatAnnotations(n);
			yield NL;
			yield indent;
			yield n.attributes.content.split(NL).join(NL + indent);
			yield boundary;
			yield NL;
			break;
		}
		case "tag": {
			if (!n.inline) {
				yield NL;
				yield indent;
			}
			const open = OPEN + SPACE;
			const attributes = [...formatAttributes(n)].filter((v) => v !== void 0);
			const tag = [open + n.tag, ...attributes];
			const inlineTag = tag.join(SPACE);
			const isLongTagOpening = inlineTag.length + open.length * 2 > (o.maxTagOpeningWidth || MAX_TAG_OPENING_WIDTH);
			yield (!n.inline && isLongTagOpening ? tag.join(NL + SPACE.repeat(open.length) + indent) : inlineTag) + SPACE + (n.children.length ? "" : "/") + CLOSE;
			if (n.children.length) {
				yield* formatChildren(n, no.allowIndentation ? increment(no) : no);
				if (!n.inline) yield indent;
				yield OPEN + SPACE + "/" + n.tag + SPACE + CLOSE;
			}
			if (!n.inline) yield NL;
			break;
		}
		case "list": {
			const isLoose = n.children.some((n2) => n2.children.some((c) => c.type === "paragraph"));
			for (let i = 0; i < n.children.length; i++) {
				const prefix = n.attributes.ordered ? `${i === 0 ? n.attributes.start ?? "1" : "1"}${n.attributes.marker ?? OL}` : n.attributes.marker ?? UL;
				let d = format(n.children[i], increment(no, prefix.length + 1));
				if (!isLoose || i === n.children.length - 1) d = d.trim();
				yield NL + indent + prefix + " " + d;
			}
			yield NL;
			break;
		}
		case "item":
			for (let i = 0; i < n.children.length; i++) {
				yield* formatValue(n.children[i], no);
				if (i === 0) yield* formatAnnotations(n);
			}
			break;
		case "strong":
			yield n.attributes.marker ?? "**";
			yield* formatInline(formatChildren(n, no));
			yield n.attributes.marker ?? "**";
			break;
		case "em":
			yield n.attributes.marker ?? "*";
			yield* formatInline(formatChildren(n, no));
			yield n.attributes.marker ?? "*";
			break;
		case "code":
			yield "`";
			yield* formatInline(formatValue(n.attributes.content, no));
			yield "`";
			break;
		case "s":
			yield "~~";
			yield* formatInline(formatChildren(n, no));
			yield "~~";
			break;
		case "hardbreak":
			yield "\\" + NL;
			yield indent;
			break;
		case "softbreak":
			yield NL;
			yield indent;
			break;
		case "table": {
			const table3 = [...formatChildren(n, increment(no))];
			if (o.parent && o.parent.type === "tag" && o.parent.tag === "table") {
				for (let i = 0; i < table3.length; i++) {
					const row = table3[i];
					if (typeof row === "string") {
						if (row.trim().length) {
							yield NL;
							yield row;
						}
					} else {
						if (i !== 0) {
							yield NL;
							yield indent + "---";
						}
						for (const d of row) yield NL + indent + UL + " " + d;
					}
				}
				yield NL;
			} else {
				const widths = [];
				for (const row of table3) for (let i = 0; i < row.length; i++) widths[i] = widths[i] ? Math.max(widths[i], row[i].length) : row[i].length;
				const [head, ...rows] = table3;
				yield NL;
				yield* formatTableRow(head.map((cell, i) => cell + SPACE.repeat(widths[i] - cell.length)));
				yield NL;
				yield* formatTableRow(head.map((cell, i) => "-".repeat(widths[i])));
				yield NL;
				for (const row of rows) {
					yield* formatTableRow(row.map((cell, i) => cell + SPACE.repeat(widths[i] - cell.length)));
					yield NL;
				}
			}
			break;
		}
		case "thead": {
			const [head] = [...formatChildren(n, no)];
			yield head || [];
			break;
		}
		case "tr":
			yield [...formatChildren(n, no)];
			break;
		case "td":
		case "th":
			yield [...formatChildren(n, no), ...formatAnnotations(n)].join("").trim();
			break;
		case "tbody":
			yield* formatChildren(n, no);
			break;
		case "comment": yield "<!-- " + n.attributes.content + " -->\n";
	}
}
function* formatValue(v, o = {}) {
	switch (typeof v) {
		case "undefined": break;
		case "boolean":
		case "number":
		case "string":
			yield v.toString();
			break;
		case "object":
			if (v === null) break;
			if (Array.isArray(v)) {
				for (const n of v) yield* formatValue(n, o);
				break;
			}
			switch (v.$$mdtype) {
				case "Function":
					yield* formatFunction(v);
					break;
				case "Node":
					yield* formatNode(v, o);
					break;
				case "Variable":
					yield* formatVariable(v);
					break;
				default: throw new Error(`Unimplemented: "${v.$$mdtype}"`);
			}
	}
}
function format(v, options) {
	let doc = "";
	for (const s2 of formatValue(v, options)) doc += s2;
	return doc.trimStart();
}
function truthy(value) {
	return value !== false && value !== void 0 && value !== null;
}
function renderConditions(node2) {
	const conditions = [{
		condition: node2.attributes.primary,
		children: []
	}];
	for (const child of node2.children) if (child.type === "tag" && child.tag === "else") conditions.push({
		condition: "primary" in child.attributes ? child.attributes.primary : true,
		children: []
	});
	else conditions[conditions.length - 1].children.push(child);
	return conditions;
}
var tagIf = {
	attributes: { primary: {
		type: Object,
		render: false
	} },
	transform(node2, config) {
		const conditions = renderConditions(node2);
		for (const { condition, children } of conditions) if (truthy(condition)) {
			const nodes = children.flatMap((child) => child.transform(config));
			if (nodes.some(isPromise)) return Promise.all(nodes).then((nodes2) => nodes2.flat());
			return nodes;
		}
		return [];
	}
};
var tagElse = {
	selfClosing: true,
	attributes: { primary: {
		type: Object,
		render: false
	} }
};
var functions_default = {
	and: { transform(parameters) {
		return Object.values(parameters).every((x) => truthy(x));
	} },
	or: { transform(parameters) {
		return Object.values(parameters).find((x) => truthy(x)) !== void 0;
	} },
	not: {
		parameters: { 0: { required: true } },
		transform(parameters) {
			return !truthy(parameters[0]);
		}
	},
	equals: { transform(parameters) {
		const values = Object.values(parameters);
		return values.every((v) => v === values[0]);
	} },
	default: { transform(parameters) {
		return parameters[0] === void 0 ? parameters[1] : parameters[0];
	} },
	debug: { transform(parameters) {
		return JSON.stringify(parameters[0], null, 2);
	} }
};
function convertToRow(node2, cellType = "td") {
	node2.type = "tr";
	node2.attributes = {};
	for (const cell of node2.children) cell.type = cellType;
	return node2;
}
function transform(document2) {
	for (const node2 of document2.walk()) {
		if (node2.type !== "tag" || node2.tag !== "table") continue;
		const [first, ...rest] = node2.children;
		if (!first || first.type === "table") continue;
		const table3 = new ast_default.Node("table", node2.attributes, [new ast_default.Node("thead"), new ast_default.Node("tbody")]);
		const [thead2, tbody2] = table3.children;
		if (first.type === "list") thead2.push(convertToRow(first, "th"));
		for (const row of rest) {
			if (row.type === "list") convertToRow(row);
			else if (row.type === "tag" && row.tag === "if") {
				const children = [];
				for (const child of row.children) {
					if (child.type === "hr") continue;
					if (child.type === "list") convertToRow(child);
					children.push(child);
				}
				row.children = children;
			} else continue;
			tbody2.push(row);
		}
		node2.children = [table3];
	}
}
var transforms_default = [transform];
var mappings = {
	ordered_list: "list",
	bullet_list: "list",
	code_inline: "code",
	list_item: "item",
	variable: "text"
};
function annotate(node2, attributes) {
	for (const attribute of attributes) {
		node2.annotations.push(attribute);
		const { name, value, type } = attribute;
		if (type === "attribute") {
			if (node2.attributes[name] !== void 0) node2.errors.push({
				id: "duplicate-attribute",
				level: "warning",
				message: `Attribute '${name}' already set`
			});
			node2.attributes[name] = value;
		} else if (type === "class") if (node2.attributes.class) node2.attributes.class[name] = value;
		else node2.attributes.class = { [name]: value };
	}
}
function handleAttrs(token, type) {
	switch (type) {
		case "heading": return { level: Number(token.tag.replace("h", "")) };
		case "list": {
			const attrs = token.attrs ? Object.fromEntries(token.attrs) : void 0;
			const ordered = token.type.startsWith("ordered");
			return ordered && attrs?.start ? {
				ordered: true,
				start: attrs.start,
				marker: token.markup
			} : {
				ordered,
				marker: token.markup
			};
		}
		case "link": {
			const attrs = Object.fromEntries(token.attrs);
			return attrs.title ? {
				href: attrs.href,
				title: attrs.title
			} : { href: attrs.href };
		}
		case "image": {
			const attrs = Object.fromEntries(token.attrs);
			return attrs.title ? {
				alt: token.content,
				src: attrs.src,
				title: attrs.title
			} : {
				alt: token.content,
				src: attrs.src
			};
		}
		case "em":
		case "strong": return { marker: token.markup };
		case "text":
		case "code":
		case "comment": return { content: (token.meta || {}).variable || token.content };
		case "fence": {
			const [language] = token.info.split(" ", 1);
			return language === "" || language === OPEN ? { content: token.content } : {
				content: token.content,
				language
			};
		}
		case "td":
		case "th":
			if (token.attrs) {
				const attrs = Object.fromEntries(token.attrs);
				let align;
				if (attrs.style) {
					if (attrs.style.includes("left")) align = "left";
					else if (attrs.style.includes("center")) align = "center";
					else if (attrs.style.includes("right")) align = "right";
				}
				if (align) return { align };
			}
			return {};
		default: return {};
	}
}
function handleToken(token, nodes, file, handleSlots, addLocation, inlineParent) {
	if (token.type === "frontmatter") {
		nodes[0].attributes.frontmatter = token.content;
		return;
	}
	if (token.hidden || token.type === "text" && token.content === "") return;
	const errors = token.errors || [];
	const parent = nodes[nodes.length - 1];
	const { tag, attributes, error: error2 } = token.meta || {};
	if (token.type === "annotation") {
		if (inlineParent) return annotate(inlineParent, attributes);
		return parent.errors.push({
			id: "no-inline-annotations",
			level: "error",
			message: `Can't apply inline annotations to '${parent.type}'`
		});
	}
	let typeName = token.type.replace(/_(open|close)$/, "");
	if (mappings[typeName]) typeName = mappings[typeName];
	if (typeName === "error") {
		const { message, location } = error2;
		errors.push({
			id: "parse-error",
			level: "critical",
			message,
			location
		});
	}
	if (token.nesting < 0) {
		if (parent.type === typeName && parent.tag === tag) {
			if (parent.lines && token.map) parent.lines.push(...token.map);
			return nodes.pop();
		}
		errors.push({
			id: "missing-opening",
			level: "critical",
			message: `Node '${typeName}' is missing opening`
		});
	}
	const attrs = handleAttrs(token, typeName);
	const node2 = new Node(typeName, attrs, void 0, tag || void 0);
	const { position = {} } = token;
	node2.errors = errors;
	if (addLocation !== false) {
		node2.lines = token.map || parent.lines || [];
		node2.location = {
			file,
			start: {
				line: node2.lines[0],
				character: position.start
			},
			end: {
				line: node2.lines[1],
				character: position.end
			}
		};
	}
	if (inlineParent) node2.inline = true;
	if (attributes && [
		"tag",
		"fence",
		"image"
	].includes(typeName)) annotate(node2, attributes);
	if (handleSlots && tag === "slot" && typeof node2.attributes.primary === "string") parent.slots[node2.attributes.primary] = node2;
	else parent.push(node2);
	if (token.nesting > 0) nodes.push(node2);
	if (!Array.isArray(token.children)) return;
	if (node2.type === "inline") inlineParent = parent;
	nodes.push(node2);
	if (!(typeName === "image")) for (const child of token.children) handleToken(child, nodes, file, handleSlots, addLocation, inlineParent);
	nodes.pop();
}
function parser(tokens, args) {
	const doc = new Node("document");
	const nodes = [doc];
	if (typeof args === "string") args = { file: args };
	for (const token of tokens) handleToken(token, nodes, args?.file, args?.slots, args?.location);
	if (nodes.length > 1) for (const node2 of nodes.slice(1)) node2.errors.push({
		id: "missing-closing",
		level: "critical",
		message: `Node '${node2.tag || node2.type}' is missing closing`
	});
	for (const transform3 of transforms_default) transform3(doc);
	return doc;
}
var schema_exports = {};
__export(schema_exports, {
	blockquote: () => blockquote,
	code: () => code,
	comment: () => comment,
	document: () => document$1,
	em: () => em,
	error: () => error,
	fence: () => fence,
	hardbreak: () => hardbreak,
	heading: () => heading,
	hr: () => hr,
	image: () => image$1,
	inline: () => inline,
	item: () => item,
	link: () => link,
	list: () => list,
	node: () => node,
	paragraph: () => paragraph,
	s: () => s,
	softbreak: () => softbreak,
	strong: () => strong,
	table: () => table,
	tbody: () => tbody,
	td: () => td,
	text: () => text$1,
	th: () => th,
	thead: () => thead,
	tr: () => tr
});
var document$1 = {
	render: "article",
	children: [
		"heading",
		"paragraph",
		"image",
		"table",
		"tag",
		"fence",
		"blockquote",
		"comment",
		"list",
		"hr"
	],
	attributes: { frontmatter: { render: false } }
};
var heading = {
	children: ["inline"],
	attributes: { level: {
		type: Number,
		render: false,
		required: true
	} },
	transform(node2, config) {
		return new Tag(`h${node2.attributes["level"]}`, node2.transformAttributes(config), node2.transformChildren(config));
	}
};
var paragraph = {
	render: "p",
	children: ["inline"]
};
var image$1 = {
	render: "img",
	attributes: {
		src: {
			type: String,
			required: true
		},
		alt: { type: String },
		title: { type: String }
	}
};
var fence = {
	render: "pre",
	attributes: {
		content: {
			type: String,
			render: false,
			required: true
		},
		language: {
			type: String,
			render: "data-language"
		},
		process: {
			type: Boolean,
			render: false,
			default: true
		}
	},
	transform(node2, config) {
		return new Tag("pre", node2.transformAttributes(config), node2.children.length ? node2.transformChildren(config) : [node2.attributes.content]);
	}
};
var blockquote = {
	render: "blockquote",
	children: [
		"heading",
		"paragraph",
		"image",
		"table",
		"tag",
		"fence",
		"blockquote",
		"list",
		"hr"
	]
};
var item = {
	render: "li",
	children: [
		"inline",
		"heading",
		"paragraph",
		"image",
		"table",
		"tag",
		"fence",
		"blockquote",
		"list",
		"hr"
	]
};
var list = {
	children: ["item"],
	attributes: {
		ordered: {
			type: Boolean,
			render: false,
			required: true
		},
		start: { type: Number },
		marker: {
			type: String,
			render: false
		}
	},
	transform(node2, config) {
		return new Tag(node2.attributes.ordered ? "ol" : "ul", node2.transformAttributes(config), node2.transformChildren(config));
	}
};
var hr = { render: "hr" };
var table = { render: "table" };
var td = {
	render: "td",
	children: [
		"inline",
		"heading",
		"paragraph",
		"image",
		"table",
		"tag",
		"fence",
		"blockquote",
		"list",
		"hr"
	],
	attributes: {
		align: { type: String },
		colspan: {
			type: Number,
			render: "colSpan"
		},
		rowspan: {
			type: Number,
			render: "rowSpan"
		}
	}
};
var th = {
	render: "th",
	attributes: {
		width: { type: String },
		align: { type: String },
		colspan: {
			type: Number,
			render: "colSpan"
		},
		rowspan: {
			type: Number,
			render: "rowSpan"
		}
	}
};
var tr = {
	render: "tr",
	children: ["th", "td"]
};
var tbody = {
	render: "tbody",
	children: ["tr", "tag"]
};
var thead = {
	render: "thead",
	children: ["tr"]
};
var strong = {
	render: "strong",
	children: [
		"em",
		"s",
		"link",
		"code",
		"text",
		"tag"
	],
	attributes: { marker: {
		type: String,
		render: false
	} }
};
var em = {
	render: "em",
	children: [
		"strong",
		"s",
		"link",
		"code",
		"text",
		"tag"
	],
	attributes: { marker: {
		type: String,
		render: false
	} }
};
var s = {
	render: "s",
	children: [
		"strong",
		"em",
		"link",
		"code",
		"text",
		"tag"
	]
};
var inline = { children: [
	"strong",
	"em",
	"s",
	"code",
	"text",
	"tag",
	"link",
	"image",
	"hardbreak",
	"softbreak",
	"comment"
] };
var link = {
	render: "a",
	children: [
		"strong",
		"em",
		"s",
		"code",
		"text",
		"tag"
	],
	attributes: {
		href: {
			type: String,
			required: true
		},
		title: { type: String }
	}
};
var code = {
	render: "code",
	attributes: { content: {
		type: String,
		render: false,
		required: true
	} },
	transform(node2, config) {
		return new Tag("code", node2.transformAttributes(config), [node2.attributes.content]);
	}
};
var text$1 = {
	attributes: { content: {
		type: String,
		required: true
	} },
	transform(node2) {
		return node2.attributes.content;
	}
};
var hardbreak = { render: "br" };
var softbreak = { transform() {
	return " ";
} };
var comment = { attributes: { content: {
	type: String,
	required: true
} } };
var error = {};
var node = {};
var { escapeHtml } = (0, __toModule(require_markdown_it()).default)().utils;
var voidElements = /* @__PURE__ */ new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
]);
function render(node2) {
	if (typeof node2 === "string" || typeof node2 === "number") return escapeHtml(String(node2));
	if (Array.isArray(node2)) return node2.map(render).join("");
	if (node2 === null || typeof node2 !== "object" || !Tag.isTag(node2)) return "";
	const { name, attributes, children = [] } = node2;
	if (!name) return render(children);
	let output = `<${name}`;
	for (const [k, v] of Object.entries(attributes ?? {})) output += ` ${k.toLowerCase()}="${escapeHtml(String(v))}"`;
	output += ">";
	if (voidElements.has(name)) return output;
	if (children.length) output += render(children);
	output += `</${name}>`;
	return output;
}
function tagName(name, components) {
	return typeof name !== "string" ? name : name[0] !== name[0].toUpperCase() ? name : components instanceof Function ? components(name) : components[name];
}
function dynamic(node2, React, { components = {} } = {}) {
	function deepRender2(value) {
		if (value == null || typeof value !== "object") return value;
		if (Array.isArray(value)) return value.map((item2) => deepRender2(item2));
		if (value.$$mdtype === "Tag") return render3(value);
		if (typeof value !== "object") return value;
		const output = {};
		for (const [k, v] of Object.entries(value)) output[k] = deepRender2(v);
		return output;
	}
	function render3(node3) {
		if (Array.isArray(node3)) return React.createElement(React.Fragment, null, ...node3.map(render3));
		if (node3 === null || typeof node3 !== "object" || !Tag.isTag(node3)) return node3;
		const { name, attributes: { class: className, ...attrs } = {}, children = [] } = node3;
		if (className) attrs.className = className;
		return React.createElement(tagName(name, components), Object.keys(attrs).length == 0 ? null : deepRender2(attrs), ...children.map(render3));
	}
	return render3(node2);
}
function tagName2(name, components) {
	return typeof name !== "string" ? "Fragment" : name[0] !== name[0].toUpperCase() ? name : components instanceof Function ? components(name) : components[name];
}
function renderArray(children) {
	return children.map(render2).join(", ");
}
function deepRender(value) {
	if (value == null || typeof value !== "object") return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map((item2) => deepRender(item2)).join(", ")}]`;
	if (value.$$mdtype === "Tag") return render2(value);
	if (typeof value !== "object") return JSON.stringify(value);
	return `{${Object.entries(value).map(([k, v]) => [JSON.stringify(k), deepRender(v)].join(": ")).join(", ")}}`;
}
function render2(node2) {
	if (Array.isArray(node2)) return `React.createElement(React.Fragment, null, ${renderArray(node2)})`;
	if (node2 === null || typeof node2 !== "object" || !Tag.isTag(node2)) return JSON.stringify(node2);
	const { name, attributes: { class: className, ...attrs } = {}, children = [] } = node2;
	if (className) attrs.className = className;
	return `React.createElement(
    tagName(${JSON.stringify(name)}, components),
    ${Object.keys(attrs).length == 0 ? "null" : deepRender(attrs)},
    ${renderArray(children)})`;
}
function reactStatic(node2) {
	return `
  (({components = {}} = {}) => {
    ${tagName2}
    return ${render2(node2)};
  })
`;
}
var renderers_default = {
	html: render,
	react: dynamic,
	reactStatic
};
var PartialFile = class {
	validate(file, config) {
		const { partials = {} } = config;
		if (!partials[file]) return [{
			id: "attribute-value-invalid",
			level: "error",
			message: `Partial \`${file}\` not found. The 'file' attribute must be set in \`config.partials\``
		}];
		return [];
	}
};
var tags_default = {
	else: tagElse,
	if: tagIf,
	partial: {
		inline: false,
		selfClosing: true,
		attributes: {
			file: {
				type: PartialFile,
				render: false,
				required: true
			},
			variables: {
				type: Object,
				render: false
			}
		},
		transform(node2, config) {
			const { partials = {} } = config;
			const { file, variables } = node2.attributes;
			const partial2 = partials[file];
			if (!partial2) return null;
			const scopedConfig = {
				...config,
				variables: {
					...config.variables,
					...variables,
					["$$partial:filename"]: file
				}
			};
			const transformChildren = (part) => part.resolve(scopedConfig).transformChildren(scopedConfig);
			return Array.isArray(partial2) ? partial2.flatMap(transformChildren) : transformChildren(partial2);
		}
	},
	slot: { attributes: { primary: {
		type: String,
		required: true
	} } },
	table: {
		children: ["table"],
		inline: false
	}
};
var import_lib = __toModule(require_lib());
var import_tag7 = __toModule(require_tag());
function createToken(state, content, contentStart) {
	try {
		const { type, meta, nesting = 0 } = (0, import_tag7.parse)(content, {
			Variable,
			Function: Function2
		});
		const token = state.push(type, "", nesting);
		token.info = content;
		token.meta = meta;
		if (!state.delimiters) state.delimiters = [];
		return token;
	} catch (error2) {
		if (!(error2 instanceof import_tag7.SyntaxError)) throw error2;
		const { message, location: { start, end } } = error2;
		const location = contentStart ? {
			start: { offset: start.offset + contentStart },
			end: { offset: end.offset + contentStart }
		} : null;
		const token = state.push("error", "", 0);
		token.meta = { error: {
			message,
			location
		} };
		return token;
	}
}
function block(state, startLine, endLine, silent) {
	const start = state.bMarks[startLine] + state.tShift[startLine];
	const finish = state.eMarks[startLine];
	if (!state.src.startsWith(OPEN, start)) return false;
	const tagEnd = findTagEnd(state.src, start);
	const lastPossible = state.src.slice(0, finish).trim().length;
	if (!tagEnd || tagEnd < lastPossible - CLOSE.length) return false;
	const contentStart = start + OPEN.length;
	const content = state.src.slice(contentStart, tagEnd).trim();
	const lines = state.src.slice(start, tagEnd + CLOSE.length).split("\n").length;
	if (content[0] === "$") return false;
	if (silent) return true;
	const token = createToken(state, content, contentStart);
	token.map = [startLine, startLine + lines];
	state.line += lines;
	return true;
}
function inline2(state, silent) {
	if (!state.src.startsWith(OPEN, state.pos)) return false;
	const tagEnd = findTagEnd(state.src, state.pos);
	if (!tagEnd) return false;
	const content = state.src.slice(state.pos + OPEN.length, tagEnd);
	if (!silent) createToken(state, content.trim());
	state.pos = tagEnd + CLOSE.length;
	return true;
}
function core(state) {
	let token;
	for (token of state.tokens) {
		if (token.type !== "fence") continue;
		if (token.info.includes(OPEN)) {
			const start = token.info.indexOf(OPEN);
			const end = findTagEnd(token.info, start);
			const content = token.info.slice(start + OPEN.length, end);
			try {
				const { meta } = (0, import_tag7.parse)(content.trim(), {
					Variable,
					Function: Function2
				});
				token.meta = meta;
			} catch (error2) {
				if (!(error2 instanceof import_tag7.SyntaxError)) throw error2;
				if (!token.errors) token.errors = [];
				token.errors.push({
					id: "fence-tag-error",
					level: "error",
					message: `Syntax error in fence tag: ${error2.message}`
				});
			}
		}
		if (token?.meta?.attributes?.find((attr) => attr.name === "process" && !attr.value)) continue;
		token.children = parseTags(token.content, token.map[0]);
	}
}
function plugin(md) {
	md.block.ruler.before("paragraph", "annotations", block, { alt: ["paragraph", "blockquote"] });
	md.inline.ruler.push("containers", inline2);
	md.core.ruler.push("annotations", core);
}
var fence2 = "---";
function getLine(state, n) {
	return state.src.slice(state.bMarks[n], state.eMarks[n]).trim();
}
function findClose(state, endLine) {
	for (let line = 1; line < endLine; line++) if (getLine(state, line) === fence2) return line;
}
function block2(state, startLine, endLine, silent) {
	if (startLine != 0 || getLine(state, 0) != fence2) return false;
	const close = findClose(state, endLine);
	if (!close) return false;
	if (silent) return true;
	const token = state.push("frontmatter", "", 0);
	token.content = state.src.slice(state.eMarks[0], state.bMarks[close]).trim();
	token.map = [0, close];
	token.hidden = true;
	state.line = close + 1;
	return true;
}
function plugin2(md) {
	md.block.ruler.before("hr", "frontmatter", block2);
}
var OPEN2 = "<!--";
var CLOSE2 = "-->";
function block3(state, startLine, endLine, silent) {
	const start = state.bMarks[startLine] + state.tShift[startLine];
	if (!state.src.startsWith(OPEN2, start)) return false;
	const close = state.src.indexOf(CLOSE2, start);
	if (!close) return false;
	if (silent) return true;
	const content = state.src.slice(start + OPEN2.length, close);
	const lines = content.split("\n").length;
	const token = state.push("comment", "", 0);
	token.content = content.trim();
	token.map = [startLine, startLine + lines];
	state.line += lines;
	return true;
}
function inline3(state, silent) {
	if (!state.src.startsWith(OPEN2, state.pos)) return false;
	const close = state.src.indexOf(CLOSE2, state.pos);
	if (!close) return false;
	if (silent) return true;
	const content = state.src.slice(state.pos + OPEN2.length, close);
	const token = state.push("comment", "", 0);
	token.content = content.trim();
	state.pos = close + CLOSE2.length;
	return true;
}
function plugin3(md) {
	md.block.ruler.before("table", "comment", block3, { alt: ["paragraph"] });
	md.inline.ruler.push("comment", inline3);
}
var Tokenizer = class {
	constructor(config = {}) {
		this.parser = new import_lib.default(config);
		this.parser.use(plugin, "annotations", {});
		this.parser.use(plugin2, "frontmatter", {});
		this.parser.disable(["lheading", "code"]);
		if (config.allowComments) this.parser.use(plugin3, "comments", {});
	}
	tokenize(content) {
		return this.parser.parse(content.toString(), {});
	}
};
var TypeMappings = {
	String,
	Number,
	Array,
	Object,
	Boolean
};
function validateType(type, value, config, key) {
	if (!type) return true;
	if (ast_default.isFunction(value) && config.validation?.validateFunctions) {
		const schema = config.functions?.[value.name];
		return !schema?.returns ? true : Array.isArray(schema.returns) ? schema.returns.find((t) => t === type) !== void 0 : schema.returns === type;
	}
	if (ast_default.isAst(value)) return true;
	if (Array.isArray(type)) return type.some((t) => validateType(t, value, config, key));
	if (typeof type === "string") type = TypeMappings[type];
	if (typeof type === "function") {
		const instance = new type();
		if (instance.validate) return instance.validate(value, config, key);
	}
	return value != null && value.constructor === type;
}
function typeToString(type) {
	if (typeof type === "string") return type;
	if (Array.isArray(type)) return type.map(typeToString).join(" | ");
	return type.name;
}
function validateFunction(fn, config) {
	const schema = config.functions?.[fn.name];
	const errors = [];
	if (!schema) return [{
		id: "function-undefined",
		level: "critical",
		message: `Undefined function: '${fn.name}'`
	}];
	if (schema.validate) errors.push(...schema.validate(fn, config));
	if (schema.parameters) for (const [key, value] of Object.entries(fn.parameters)) {
		const param = schema.parameters?.[key];
		if (!param) {
			errors.push({
				id: "parameter-undefined",
				level: "error",
				message: `Invalid parameter: '${key}'`
			});
			continue;
		}
		if (ast_default.isAst(value) && !ast_default.isFunction(value)) continue;
		if (param.type) {
			const valid = validateType(param.type, value, config, key);
			if (valid === false) errors.push({
				id: "parameter-type-invalid",
				level: "error",
				message: `Parameter '${key}' of '${fn.name}' must be type of '${typeToString(param.type)}'`
			});
			else if (Array.isArray(valid)) errors.push(...valid);
		}
	}
	for (const [key, { required }] of Object.entries(schema.parameters ?? {})) if (required && fn.parameters[key] === void 0) errors.push({
		id: "parameter-missing-required",
		level: "error",
		message: `Missing required parameter: '${key}'`
	});
	return errors;
}
function displayMatches(matches, n) {
	if (matches.length <= n) return JSON.stringify(matches);
	return `[${matches.slice(0, n).map((item2) => JSON.stringify(item2)).join(",")}, ... ${matches.length - n} more]`;
}
function validator(node2, config) {
	const schema = node2.findSchema(config);
	const errors = [...node2.errors || []];
	if (!schema) {
		errors.push({
			id: node2.tag ? "tag-undefined" : "node-undefined",
			level: "critical",
			message: node2.tag ? `Undefined tag: '${node2.tag}'` : `Undefined node: '${node2.type}'`
		});
		return errors;
	}
	if (schema.inline != void 0 && node2.inline !== schema.inline) errors.push({
		id: "tag-placement-invalid",
		level: "critical",
		message: `'${node2.tag}' tag should be ${schema.inline ? "inline" : "block"}`
	});
	if (schema.selfClosing && node2.children.length > 0) errors.push({
		id: "tag-selfclosing-has-children",
		level: "critical",
		message: `'${node2.tag}' tag should be self-closing`
	});
	const attributes = {
		...globalAttributes,
		...schema.attributes
	};
	for (const key of Object.keys(node2.slots)) if (!schema.slots?.[key]) errors.push({
		id: "slot-undefined",
		level: "error",
		message: `Invalid slot: '${key}'`
	});
	for (let [key, value] of Object.entries(node2.attributes)) {
		const attrib = attributes[key];
		if (!attrib) {
			errors.push({
				id: "attribute-undefined",
				level: "error",
				message: `Invalid attribute: '${key}'`
			});
			continue;
		}
		let { type, matches, errorLevel } = attrib;
		if (ast_default.isAst(value)) {
			if (ast_default.isFunction(value) && config.validation?.validateFunctions) errors.push(...validateFunction(value, config));
			else if (ast_default.isVariable(value) && config.variables) {
				let missing = false;
				let variables = config.variables;
				for (const key2 of value.path) {
					if (!Object.prototype.hasOwnProperty.call(variables, key2)) {
						missing = true;
						break;
					}
					variables = variables[key2];
				}
				if (missing) errors.push({
					id: "variable-undefined",
					level: "error",
					message: `Undefined variable: '${value.path.join(".")}'`
				});
			} else continue;
		}
		value = value;
		if (type) {
			const valid = validateType(type, value, config, key);
			if (valid === false) errors.push({
				id: "attribute-type-invalid",
				level: errorLevel || "error",
				message: `Attribute '${key}' must be type of '${typeToString(type)}'`
			});
			if (Array.isArray(valid)) errors.push(...valid);
		}
		if (typeof matches === "function") matches = matches(config);
		if (Array.isArray(matches) && !matches.includes(value)) errors.push({
			id: "attribute-value-invalid",
			level: errorLevel || "error",
			message: `Attribute '${key}' must match one of ${displayMatches(matches, 8)}. Got '${value}' instead.`
		});
		if (matches instanceof RegExp && !matches.test(value)) errors.push({
			id: "attribute-value-invalid",
			level: errorLevel || "error",
			message: `Attribute '${key}' must match ${matches}. Got '${value}' instead.`
		});
		if (typeof attrib.validate === "function") {
			const attribErrors = attrib.validate(value, config, key);
			if (Array.isArray(attribErrors)) errors.push(...attribErrors);
		}
	}
	for (const [key, { required }] of Object.entries(attributes)) if (required && node2.attributes[key] === void 0) errors.push({
		id: "attribute-missing-required",
		level: "error",
		message: `Missing required attribute: '${key}'`
	});
	if (schema.slots) {
		for (const [key, { required }] of Object.entries(schema.slots)) if (required && node2.slots[key] === void 0) errors.push({
			id: "slot-missing-required",
			level: "error",
			message: `Missing required slot: '${key}'`
		});
	}
	for (const { type } of node2.children) if (schema.children && type !== "error" && !schema.children.includes(type)) errors.push({
		id: "child-invalid",
		level: "warning",
		message: `Can't nest '${type}' in '${node2.tag || node2.type}'`
	});
	if (schema.validate) {
		const schemaErrors = schema.validate(node2, config);
		if (isPromise(schemaErrors)) return schemaErrors.then((e) => errors.concat(e));
		errors.push(...schemaErrors);
	}
	return errors;
}
function* walkWithParents(node2, parents = []) {
	yield [node2, parents];
	for (const child of [...Object.values(node2.slots), ...node2.children]) yield* walkWithParents(child, [...parents, node2]);
}
function validateTree(content, config) {
	const output = [...walkWithParents(content)].map(([node2, parents]) => {
		const { type, lines, location } = node2;
		const errors = validator(node2, {
			...config,
			validation: {
				...config.validation,
				parents
			}
		});
		if (isPromise(errors)) return errors.then((e) => e.map((error2) => ({
			type,
			lines,
			location,
			error: error2
		})));
		return errors.map((error2) => ({
			type,
			lines,
			location,
			error: error2
		}));
	});
	if (output.some(isPromise)) return Promise.all(output).then((o) => o.flat());
	return output.flat();
}
var tokenizer = new Tokenizer();
function mergeConfig(config = {}) {
	return {
		...config,
		tags: {
			...tags_default,
			...config.tags
		},
		nodes: {
			...schema_exports,
			...config.nodes
		},
		functions: {
			...functions_default,
			...config.functions
		}
	};
}
function parse3(content, args) {
	if (typeof content === "string") content = tokenizer.tokenize(content);
	return parser(content, args);
}
function resolve2(content, config) {
	if (Array.isArray(content)) return content.flatMap((child) => child.resolve(config));
	return content.resolve(config);
}
function transform2(nodes, options) {
	const config = mergeConfig(options);
	const content = resolve2(nodes, config);
	if (Array.isArray(content)) return content.flatMap((child) => child.transform(config));
	return content.transform(config);
}
function validate(content, options) {
	return validateTree(content, mergeConfig(options));
}
function createElement(name, attributes = {}, ...children) {
	return {
		name,
		attributes,
		children
	};
}
var Markdoc = class {
	constructor(config) {
		this.parse = parse3;
		this.resolve = (content) => resolve2(content, this.config);
		this.transform = (content) => transform2(content, this.config);
		this.validate = (content) => validate(content, this.config);
		this.config = config;
	}
};
Markdoc.nodes = schema_exports;
Markdoc.tags = tags_default;
Markdoc.functions = functions_default;
Markdoc.globalAttributes = globalAttributes;
Markdoc.renderers = renderers_default;
Markdoc.transforms = transforms_default;
Markdoc.Ast = ast_default;
Markdoc.Tag = Tag;
Markdoc.Tokenizer = Tokenizer;
Markdoc.parseTags = parseTags;
Markdoc.transformer = transformer_default;
Markdoc.validator = validator;
Markdoc.parse = parse3;
Markdoc.transform = transform2;
Markdoc.validate = validate;
Markdoc.createElement = createElement;
Markdoc.truthy = truthy;
Markdoc.format = format;
// node_modules/emery/assertions/dist/emery-assertions.esm.js
/**
* Asserts that a condition is `true`, ensuring that whatever condition is being
* checked must be true for the remainder of the containing scope.
*
* @throws when the condition is `false`
*/
function assert(condition) {
	var message = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "Assert failed";
	if (!condition) throw new TypeError(message);
}
/**
* Asserts that allegedly unreachable code has been executed.
*
* @throws always
*/
function assertNever(arg) {
	throw new Error("Expected never to be called, but received: " + JSON.stringify(arg));
}
Number.isFinite;
Number.isInteger;
// node_modules/emery/guards/dist/emery-guards.esm.js
/** Checks whether a value is a string */
function isString(value) {
	return typeof value === "string";
}
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// node_modules/react/cjs/react-jsx-runtime.development.js
/**
* @license React
* react-jsx-runtime.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_development = /* @__PURE__ */ __commonJSMin(((exports) => {
	"production" !== process.env.NODE_ENV && (function() {
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStack, debugTask) {
			var children = config.children;
			if (void 0 !== children) if (isStaticChildren) if (isArrayImpl(children)) {
				for (isStaticChildren = 0; isStaticChildren < children.length; isStaticChildren++) validateChildKeys(children[isStaticChildren]);
				Object.freeze && Object.freeze(children);
			} else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
			else validateChildKeys(children);
			if (hasOwnProperty.call(config, "key")) {
				children = getComponentNameFromType(type);
				var keys = Object.keys(config).filter(function(k) {
					return "key" !== k;
				});
				isStaticChildren = 0 < keys.length ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
				didWarnAboutKeySpread[children + isStaticChildren] || (keys = 0 < keys.length ? "{" + keys.join(": ..., ") + ": ...}" : "{}", console.error("A props object containing a \"key\" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />", isStaticChildren, children, keys, children), didWarnAboutKeySpread[children + isStaticChildren] = !0);
			}
			children = null;
			void 0 !== maybeKey && (checkKeyStringCoercion(maybeKey), children = "" + maybeKey);
			hasValidKey(config) && (checkKeyStringCoercion(config.key), children = "" + config.key);
			if ("key" in config) {
				maybeKey = {};
				for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
			} else maybeKey = config;
			children && defineKeyPropWarningGetter(maybeKey, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			return ReactElement(type, children, maybeKey, getOwner(), debugStack, debugTask);
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		var React = require_react(), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, hasOwnProperty = Object.prototype.hasOwnProperty, isArrayImpl = Array.isArray, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		React = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = React.react_stack_bottom_frame.bind(React, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutKeySpread = {};
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.jsx = function(type, config, maybeKey) {
			var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
			if (trackActualOwner) {
				var previousStackTraceLimit = Error.stackTraceLimit;
				Error.stackTraceLimit = 10;
				var debugStackDEV = Error("react-stack-top-frame");
				Error.stackTraceLimit = previousStackTraceLimit;
			} else debugStackDEV = unknownOwnerDebugStack;
			return jsxDEVImpl(type, config, maybeKey, !1, debugStackDEV, trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.jsxs = function(type, config, maybeKey) {
			var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
			if (trackActualOwner) {
				var previousStackTraceLimit = Error.stackTraceLimit;
				Error.stackTraceLimit = 10;
				var debugStackDEV = Error("react-stack-top-frame");
				Error.stackTraceLimit = previousStackTraceLimit;
			} else debugStackDEV = unknownOwnerDebugStack;
			return jsxDEVImpl(type, config, maybeKey, !0, debugStackDEV, trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
	})();
}));
// node_modules/@keystatic/core/dist/index-1a9da0fb.node.js
var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_jsx_runtime_production();
	else module.exports = require_react_jsx_runtime_development();
})))();
var FieldDataError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "FieldDataError";
	}
};
function assertRequired(value, validation, label) {
	if (value === null && validation !== null && validation !== void 0 && validation.isRequired) throw new FieldDataError(`${label} is required`);
}
function basicFormFieldWithSimpleReaderParse(config) {
	return {
		kind: "form",
		Input: config.Input,
		defaultValue: config.defaultValue,
		parse: config.parse,
		serialize: config.serialize,
		validate: config.validate,
		reader: { parse(value) {
			return config.validate(config.parse(value));
		} },
		label: config.label
	};
}
function empty$1() {
	throw new Error("unexpected call to function that shouldn't be called in React server component environment");
}
var SlugFieldInput = empty$1;
var TextFieldInput = empty$1;
var UrlFieldInput = empty$1;
var SelectFieldInput = empty$1;
var RelationshipInput = empty$1;
var PathReferenceInput = empty$1;
var MultiselectFieldInput = empty$1;
var MultiRelationshipInput = empty$1;
var IntegerFieldInput = empty$1;
var NumberFieldInput = empty$1;
var ImageFieldInput = empty$1;
var FileFieldInput = empty$1;
var DatetimeFieldInput = empty$1;
var DateFieldInput = empty$1;
var CloudImageFieldInput = empty$1;
var BlocksFieldInput = empty$1;
var DocumentFieldInput = empty$1;
var CheckboxFieldInput = empty$1;
var createEditorSchema = empty$1;
var getDefaultValue = empty$1;
var parseToEditorState = empty$1;
var serializeFromEditorState = empty$1;
var parseToEditorStateMDX = empty$1;
var serializeFromEditorStateMDX = empty$1;
var createEditorStateFromYJS = empty$1;
var prosemirrorToYXmlFragment = empty$1;
var normalizeDocumentFieldChildren = empty$1;
var slugify = empty$1;
var serializeMarkdoc = empty$1;
function validateText(val, min, max, fieldLabel, slugInfo, pattern) {
	if (val.length < min) {
		if (min === 1) return `${fieldLabel} must not be empty`;
		else return `${fieldLabel} must be at least ${min} characters long`;
	}
	if (val.length > max) return `${fieldLabel} must be no longer than ${max} characters`;
	if (pattern && !pattern.regex.test(val)) return pattern.message || `${fieldLabel} must match the pattern ${pattern.regex}`;
	if (slugInfo) {
		if (val === "") return `${fieldLabel} must not be empty`;
		if (val === "..") return `${fieldLabel} must not be ..`;
		if (val === ".") return `${fieldLabel} must not be .`;
		if (slugInfo.glob === "**") {
			const split = val.split("/");
			if (split.some((s) => s === "..")) return `${fieldLabel} must not contain ..`;
			if (split.some((s) => s === ".")) return `${fieldLabel} must not be .`;
		}
		if ((slugInfo.glob === "*" ? /[\\/]/ : /[\\]/).test(val)) return `${fieldLabel} must not contain slashes`;
		if (/^\s|\s$/.test(val)) return `${fieldLabel} must not start or end with spaces`;
		if (slugInfo.slugs.has(val)) return `${fieldLabel} must be unique`;
	}
}
function parseAsNormalField(value) {
	if (value === void 0) return "";
	if (typeof value !== "string") throw new FieldDataError("Must be a string");
	return value;
}
var emptySet = /* @__PURE__ */ new Set();
function text({ label, defaultValue = "", validation: { length: { max = 1e400, min = 0 } = {}, pattern, isRequired } = {}, description, multiline = false }) {
	min = Math.max(isRequired ? 1 : 0, min);
	function validate(value, slugField) {
		const message = validateText(value, min, max, label, slugField, pattern);
		if (message !== void 0) throw new FieldDataError(message);
		return value;
	}
	return {
		kind: "form",
		formKind: "slug",
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(TextFieldInput, {
				label,
				description,
				min,
				max,
				multiline,
				pattern,
				...props
			});
		},
		defaultValue() {
			return typeof defaultValue === "string" ? defaultValue : defaultValue();
		},
		parse(value, args) {
			if ((args === null || args === void 0 ? void 0 : args.slug) !== void 0) return args.slug;
			return parseAsNormalField(value);
		},
		serialize(value) {
			return { value: value === "" ? void 0 : value };
		},
		serializeWithSlug(value) {
			return {
				slug: value,
				value: void 0
			};
		},
		reader: {
			parse(value) {
				return validate(parseAsNormalField(value), void 0);
			},
			parseWithSlug(_value, args) {
				validate(parseAsNormalField(args.slug), {
					glob: args.glob,
					slugs: emptySet
				});
				return null;
			}
		},
		validate(value, args) {
			return validate(value, args === null || args === void 0 ? void 0 : args.slugField);
		}
	};
}
// node_modules/@keystatic/core/dist/index-360e5820.node.js
function object(fields, opts) {
	return {
		...opts,
		kind: "object",
		fields
	};
}
function getValueAtPropPath(value, inputPath) {
	const path = [...inputPath];
	while (path.length) {
		const key = path.shift();
		value = value[key];
	}
	return value;
}
function transformProps(schema, value, visitors, path = []) {
	if (schema.kind === "form" || schema.kind === "child") {
		if (visitors[schema.kind]) return visitors[schema.kind](schema, value, path);
		return value;
	}
	if (schema.kind === "object") {
		const val = Object.fromEntries(Object.entries(schema.fields).map(([key, val]) => {
			return [key, transformProps(val, value[key], visitors, [...path, key])];
		}));
		if (visitors.object) return visitors[schema.kind](schema, val, path);
		return val;
	}
	if (schema.kind === "array") {
		const val = value.map((val, idx) => transformProps(schema.element, val, visitors, path.concat(idx)));
		if (visitors.array) return visitors[schema.kind](schema, val, path);
		return val;
	}
	if (schema.kind === "conditional") {
		const discriminant = transformProps(schema.discriminant, value.discriminant, visitors, path.concat("discriminant"));
		const val = {
			discriminant,
			value: transformProps(schema.values[discriminant.toString()], value.value, visitors, path.concat("value"))
		};
		if (visitors.conditional) return visitors[schema.kind](schema, val, path);
		return val;
	}
	assertNever(schema);
}
var currentlyActiveMarks = /* @__PURE__ */ new Set();
var currentlyDisabledMarks = /* @__PURE__ */ new Set();
var currentLink = null;
function addMarkToChildren(mark, cb) {
	const wasPreviouslyActive = currentlyActiveMarks.has(mark);
	currentlyActiveMarks.add(mark);
	try {
		return cb();
	} finally {
		if (!wasPreviouslyActive) currentlyActiveMarks.delete(mark);
	}
}
function setLinkForChildren(href, cb) {
	if (currentLink !== null) return cb();
	currentLink = href;
	try {
		return cb();
	} finally {
		currentLink = null;
	}
}
/**
* This type is more strict than `Element & { type: 'link'; }` because `children`
* is constrained to only contain Text nodes. This can't be assumed generally around the editor
* (because of potentially future inline components or nested links(which are normalized away but the editor needs to not break if it happens))
* but where this type is used, we're only going to allow links to contain Text and that's important
* so that we know a block will never be inside an inline because Slate gets unhappy when that happens
* (really the link inline should probably be a mark rather than an inline,
* non-void inlines are probably always bad but that would imply changing the document
* structure which would be such unnecessary breakage)
*/
function getInlineNodes(text) {
	const node = { text };
	for (const mark of currentlyActiveMarks) if (!currentlyDisabledMarks.has(mark)) node[mark] = true;
	if (currentLink !== null) return [
		{ text: "" },
		{
			type: "link",
			href: currentLink,
			children: [node]
		},
		{ text: "" }
	];
	return [node];
}
var VariableChildFields = class extends Error {
	constructor() {
		super("There are a variable number of child fields");
	}
};
function findSingleChildField(schema) {
	try {
		const result = _findConstantChildFields(schema, [], /* @__PURE__ */ new Set());
		if (result.length === 1) return result[0];
		return;
	} catch (err) {
		if (err instanceof VariableChildFields) return;
		throw err;
	}
}
function _findConstantChildFields(schema, path, seenSchemas) {
	if (seenSchemas.has(schema)) return [];
	seenSchemas.add(schema);
	switch (schema.kind) {
		case "form": return [];
		case "child": return [{
			relativePath: path,
			options: schema.options,
			kind: "child"
		}];
		case "conditional":
			if (couldContainChildField(schema)) throw new VariableChildFields();
			return [];
		case "array":
			if (schema.asChildTag) {
				const child = _findConstantChildFields(schema.element, [], seenSchemas);
				if (child.length > 1) return [];
				return [{
					kind: "array",
					asChildTag: schema.asChildTag,
					field: schema,
					relativePath: path,
					child: child[0]
				}];
			}
			if (couldContainChildField(schema)) throw new VariableChildFields();
			return [];
		case "object": {
			const paths = [];
			for (const [key, value] of Object.entries(schema.fields)) paths.push(..._findConstantChildFields(value, path.concat(key), seenSchemas));
			return paths;
		}
	}
}
function couldContainChildField(schema, seen = /* @__PURE__ */ new Set()) {
	if (seen.has(schema)) return false;
	seen.add(schema);
	switch (schema.kind) {
		case "form": return false;
		case "child": return true;
		case "conditional": return Object.values(schema.values).some((value) => couldContainChildField(value, seen));
		case "object": return Object.keys(schema.fields).some((key) => couldContainChildField(schema.fields[key], seen));
		case "array": return couldContainChildField(schema.element, seen);
	}
}
function inlineNodeFromMarkdoc(node) {
	if (node.type === "inline") return inlineChildrenFromMarkdoc(node.children);
	if (node.type === "link") return setLinkForChildren(node.attributes.href, () => inlineChildrenFromMarkdoc(node.children));
	if (node.type === "text") return getInlineNodes(node.attributes.content);
	if (node.type === "strong") return addMarkToChildren("bold", () => inlineChildrenFromMarkdoc(node.children));
	if (node.type === "code") return addMarkToChildren("code", () => getInlineNodes(node.attributes.content));
	if (node.type === "em") return addMarkToChildren("italic", () => inlineChildrenFromMarkdoc(node.children));
	if (node.type === "s") return addMarkToChildren("strikethrough", () => inlineChildrenFromMarkdoc(node.children));
	if (node.type === "tag") {
		if (node.tag === "u") return addMarkToChildren("underline", () => inlineChildrenFromMarkdoc(node.children));
		if (node.tag === "kbd") return addMarkToChildren("keyboard", () => inlineChildrenFromMarkdoc(node.children));
		if (node.tag === "sub") return addMarkToChildren("subscript", () => inlineChildrenFromMarkdoc(node.children));
		if (node.tag === "sup") return addMarkToChildren("superscript", () => inlineChildrenFromMarkdoc(node.children));
	}
	if (node.type === "softbreak") return getInlineNodes(" ");
	if (node.type === "hardbreak") return getInlineNodes("\n");
	if (node.tag === "component-inline-prop" && Array.isArray(node.attributes.propPath) && node.attributes.propPath.every((x) => typeof x === "string" || typeof x === "number")) return {
		type: "component-inline-prop",
		children: inlineFromMarkdoc(node.children),
		propPath: node.attributes.propPath
	};
	throw new Error(`Unknown inline node type: ${node.type}`);
}
function inlineChildrenFromMarkdoc(nodes) {
	return nodes.flatMap(inlineNodeFromMarkdoc);
}
function inlineFromMarkdoc(nodes) {
	const transformedNodes = nodes.flatMap(inlineNodeFromMarkdoc);
	const nextNodes = [];
	let lastNode;
	for (const [idx, node] of transformedNodes.entries()) {
		var _lastNode;
		if (node.type === void 0 && node.text === "" && ((_lastNode = lastNode) === null || _lastNode === void 0 ? void 0 : _lastNode.type) === void 0 && idx !== transformedNodes.length - 1) continue;
		nextNodes.push(node);
		lastNode = node;
	}
	if (!nextNodes.length) nextNodes.push({ text: "" });
	return nextNodes;
}
function fromMarkdoc(node, componentBlocks) {
	const nodes = node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks));
	if (nodes.length === 0) return [{
		type: "paragraph",
		children: [{ text: "" }]
	}];
	if (nodes[nodes.length - 1].type !== "paragraph") nodes.push({
		type: "paragraph",
		children: [{ text: "" }]
	});
	return nodes;
}
function fromMarkdocNode(node, componentBlocks) {
	if (node.type === "blockquote") return {
		type: "blockquote",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "fence") {
		const { language, content, ...rest } = node.attributes;
		return {
			type: "code",
			children: [{ text: content.replace(/\n$/, "") }],
			...typeof language === "string" ? { language } : {},
			...rest
		};
	}
	if (node.type === "heading") return {
		...node.attributes,
		level: node.attributes.level,
		type: "heading",
		children: inlineFromMarkdoc(node.children)
	};
	if (node.type === "list") return {
		type: node.attributes.ordered ? "ordered-list" : "unordered-list",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "item") {
		var _node$children$;
		const children = [{
			type: "list-item-content",
			children: node.children.length ? inlineFromMarkdoc([node.children[0]]) : [{ text: "" }]
		}];
		if (((_node$children$ = node.children[1]) === null || _node$children$ === void 0 ? void 0 : _node$children$.type) === "list") {
			const list = node.children[1];
			children.push({
				type: list.attributes.ordered ? "ordered-list" : "unordered-list",
				children: list.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
			});
		}
		return {
			type: "list-item",
			children
		};
	}
	if (node.type === "paragraph") {
		if (node.children.length === 1 && node.children[0].type === "inline" && node.children[0].children.length === 1 && node.children[0].children[0].type === "image") {
			var _image$attributes$tit;
			const image = node.children[0].children[0];
			return {
				type: "image",
				src: decodeURI(image.attributes.src),
				alt: image.attributes.alt,
				title: (_image$attributes$tit = image.attributes.title) !== null && _image$attributes$tit !== void 0 ? _image$attributes$tit : "",
				children: [{ text: "" }]
			};
		}
		const children = inlineFromMarkdoc(node.children);
		if (children.length === 1 && children[0].type === "component-inline-prop") return children[0];
		return {
			type: "paragraph",
			children,
			textAlign: node.attributes.textAlign
		};
	}
	if (node.type === "hr") return {
		type: "divider",
		children: [{ text: "" }]
	};
	if (node.type === "table") return {
		type: "table",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "tbody") return {
		type: "table-body",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "thead") {
		if (!node.children.length) return [];
		return {
			type: "table-head",
			children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
		};
	}
	if (node.type === "tr") return {
		type: "table-row",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "td") return {
		type: "table-cell",
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "th") return {
		type: "table-cell",
		header: true,
		children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
	};
	if (node.type === "tag") {
		if (node.tag === "table") return fromMarkdocNode(node.children[0], componentBlocks);
		if (node.tag === "layout") return {
			type: "layout",
			layout: node.attributes.layout,
			children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
		};
		if (node.tag === "layout-area") return {
			type: "layout-area",
			children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
		};
		if (node.tag === "component-block") return {
			type: "component-block",
			component: node.attributes.component,
			props: node.attributes.props,
			children: node.children.length === 0 ? [{
				type: "component-inline-prop",
				children: [{ text: "" }]
			}] : node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
		};
		if (node.tag === "component-block-prop" && Array.isArray(node.attributes.propPath) && node.attributes.propPath.every((x) => typeof x === "string" || typeof x === "number")) return {
			type: "component-block-prop",
			children: node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks)),
			propPath: node.attributes.propPath
		};
		if (node.tag) {
			const componentBlock = componentBlocks[node.tag];
			if (componentBlock) {
				const singleChildField = findSingleChildField({
					kind: "object",
					fields: componentBlock.schema
				});
				if (singleChildField) {
					const newAttributes = JSON.parse(JSON.stringify(node.attributes));
					const children = [];
					toChildrenAndProps(node.children, children, newAttributes, singleChildField, [], componentBlocks);
					return {
						type: "component-block",
						component: node.tag,
						props: newAttributes,
						children
					};
				}
				return {
					type: "component-block",
					component: node.tag,
					props: node.attributes,
					children: node.children.length === 0 ? [{
						type: "component-inline-prop",
						children: [{ text: "" }]
					}] : node.children.flatMap((x) => fromMarkdocNode(x, componentBlocks))
				};
			}
		}
		throw new Error(`Unknown tag: ${node.tag}`);
	}
	return inlineNodeFromMarkdoc(node);
}
function toChildrenAndProps(fromMarkdoc, resultingChildren, value, singleChildField, parentPropPath, componentBlocks) {
	if (singleChildField.kind === "child") {
		const children = fromMarkdoc.flatMap((x) => fromMarkdocNode(x, componentBlocks));
		resultingChildren.push({
			type: `component-${singleChildField.options.kind}-prop`,
			propPath: [...parentPropPath, ...singleChildField.relativePath],
			children
		});
	}
	if (singleChildField.kind === "array") {
		const arr = [];
		for (let [idx, child] of fromMarkdoc.entries()) {
			if (child.type === "paragraph") child = child.children[0].children[0];
			if (child.type !== "tag") throw new Error(`expected tag ${singleChildField.asChildTag}, found type: ${child.type}`);
			if (child.tag !== singleChildField.asChildTag) throw new Error(`expected tag ${singleChildField.asChildTag}, found tag: ${child.tag}`);
			const attributes = JSON.parse(JSON.stringify(child.attributes));
			if (singleChildField.child) toChildrenAndProps(child.children, resultingChildren, attributes, singleChildField.child, [
				...parentPropPath,
				...singleChildField.relativePath,
				idx
			], componentBlocks);
			arr.push(attributes);
		}
		const key = singleChildField.relativePath[singleChildField.relativePath.length - 1];
		const parent = getValueAtPropPath(value, singleChildField.relativePath.slice(0, -1));
		parent[key] = arr;
	}
}
var emptyCacheNode = Symbol("emptyCacheNode");
function memoize(func) {
	const cacheNode = {
		value: emptyCacheNode,
		strong: void 0,
		weak: void 0
	};
	return (...args) => {
		let currentCacheNode = cacheNode;
		for (const arg of args) {
			if (typeof arg === "string" || typeof arg === "number") {
				if (currentCacheNode.strong === void 0) currentCacheNode.strong = /* @__PURE__ */ new Map();
				if (!currentCacheNode.strong.has(arg)) currentCacheNode.strong.set(arg, {
					value: emptyCacheNode,
					strong: void 0,
					weak: void 0
				});
				currentCacheNode = currentCacheNode.strong.get(arg);
				continue;
			}
			if (typeof arg === "object") {
				if (currentCacheNode.weak === void 0) currentCacheNode.weak = /* @__PURE__ */ new WeakMap();
				if (!currentCacheNode.weak.has(arg)) currentCacheNode.weak.set(arg, {
					value: emptyCacheNode,
					strong: void 0,
					weak: void 0
				});
				currentCacheNode = currentCacheNode.weak.get(arg);
				continue;
			}
		}
		if (currentCacheNode.value !== emptyCacheNode) return currentCacheNode.value;
		const result = func(...args);
		currentCacheNode.value = result;
		return result;
	};
}
function fixPath(path) {
	return path.replace(/^\.?\/+/, "").replace(/\/*$/, "");
}
var collectionPath = /\/\*\*?(?:$|\/)/;
function getConfiguredCollectionPath(config, collection) {
	var _collectionConfig$pat;
	const path = (_collectionConfig$pat = config.collections[collection].path) !== null && _collectionConfig$pat !== void 0 ? _collectionConfig$pat : `${collection}/*/`;
	if (!collectionPath.test(path)) throw new Error(`Collection path must end with /* or /** or include /*/ or /**/ but ${collection} has ${path}`);
	return path;
}
function getCollectionPath(config, collection) {
	return fixPath(getConfiguredCollectionPath(config, collection).replace(/\*\*?.*$/, ""));
}
function getSingletonFormat(config, singleton) {
	return getFormatInfo(config, "singletons", singleton);
}
function getSingletonPath(config, singleton) {
	var _singleton$path, _singleton$path2;
	if ((_singleton$path = config.singletons[singleton].path) !== null && _singleton$path !== void 0 && _singleton$path.includes("*")) throw new Error(`Singleton paths cannot include * but ${singleton} has ${config.singletons[singleton].path}`);
	return fixPath((_singleton$path2 = config.singletons[singleton].path) !== null && _singleton$path2 !== void 0 ? _singleton$path2 : singleton);
}
function getDataFileExtension(formatInfo) {
	return formatInfo.contentField ? formatInfo.contentField.contentExtension : "." + formatInfo.data;
}
var getFormatInfo = memoize(_getFormatInfo);
function _getFormatInfo(config, type, key) {
	var _collectionOrSingleto, _format$data;
	const collectionOrSingleton = type === "collections" ? config.collections[key] : config.singletons[key];
	const dataLocation = (type === "collections" ? getConfiguredCollectionPath(config, key) : (_collectionOrSingleto = collectionOrSingleton.path) !== null && _collectionOrSingleto !== void 0 ? _collectionOrSingleto : `${key}/`).endsWith("/") ? "index" : "outer";
	const { schema, format = "yaml" } = collectionOrSingleton;
	if (typeof format === "string") return {
		dataLocation,
		contentField: void 0,
		data: format
	};
	let contentField;
	if (format.contentField) {
		let field = {
			kind: "object",
			fields: schema
		};
		let path = Array.isArray(format.contentField) ? format.contentField : [format.contentField];
		let contentExtension;
		try {
			contentExtension = getContentExtension(path, field, () => JSON.stringify(format.contentField));
		} catch (err) {
			if (err instanceof ContentFieldLocationError) throw new Error(`${err.message} (${type}.${key})`);
			throw err;
		}
		contentField = {
			path,
			contentExtension
		};
	}
	return {
		data: (_format$data = format.data) !== null && _format$data !== void 0 ? _format$data : "yaml",
		contentField,
		dataLocation
	};
}
var ContentFieldLocationError = class extends Error {
	constructor(message) {
		super(message);
	}
};
function getContentExtension(path, schema, debugName) {
	if (path.length === 0) {
		if (schema.kind !== "form" || schema.formKind !== "content") throw new ContentFieldLocationError(`Content field for ${debugName()} is not a content field`);
		return schema.contentExtension;
	}
	if (schema.kind === "object") {
		const field = schema.fields[path[0]];
		if (!field) throw new ContentFieldLocationError(`Field ${debugName()} specified in contentField does not exist`);
		return getContentExtension(path.slice(1), field, debugName);
	}
	if (schema.kind === "conditional") {
		if (path[0] !== "value") throw new ContentFieldLocationError(`Conditional fields referenced in a contentField path must only reference the value field (${debugName()})`);
		let contentExtension;
		const innerPath = path.slice(1);
		for (const value of Object.values(schema.values)) {
			const foundContentExtension = getContentExtension(innerPath, value, debugName);
			if (!contentExtension) {
				contentExtension = foundContentExtension;
				continue;
			}
			if (contentExtension !== foundContentExtension) throw new ContentFieldLocationError(`contentField ${debugName()} has conflicting content extensions`);
		}
		if (!contentExtension) throw new ContentFieldLocationError(`contentField ${debugName()} does not point to a content field`);
		return contentExtension;
	}
	throw new ContentFieldLocationError(`Path specified in contentField ${debugName()} does not point to a content field`);
}
function getSrcPrefix(publicPath, slug) {
	return typeof publicPath === "string" ? `${publicPath.replace(/\/*$/, "")}/${slug === void 0 ? "" : slug + "/"}` : "";
}
function deserializeFiles(nodes, componentBlocks, files, otherFiles, mode, documentFeatures, slug) {
	return nodes.map((node) => {
		if (node.type === "component-block") {
			const componentBlock = componentBlocks[node.component];
			if (!componentBlock) return node;
			const schema = object(componentBlock.schema);
			return {
				...node,
				props: deserializeProps(schema, node.props, files, otherFiles, mode, slug)
			};
		}
		if (node.type === "image" && typeof node.src === "string" && mode === "edit") {
			var _ref;
			const prefix = getSrcPrefixForImageBlock(documentFeatures, slug);
			const filename = node.src.slice(prefix.length);
			const content = (_ref = typeof documentFeatures.images === "object" && typeof documentFeatures.images.directory === "string" ? otherFiles.get(fixPath(documentFeatures.images.directory)) : files) === null || _ref === void 0 ? void 0 : _ref.get(filename);
			if (!content) return {
				type: "paragraph",
				children: [{ text: `Missing image ${filename}` }]
			};
			return {
				type: "image",
				src: {
					filename,
					content
				},
				alt: node.alt,
				title: node.title,
				children: [{ text: "" }]
			};
		}
		if (typeof node.type === "string") {
			const children = deserializeFiles(node.children, componentBlocks, files, otherFiles, mode, documentFeatures, slug);
			return {
				...node,
				children
			};
		}
		return node;
	});
}
function deserializeProps(schema, value, files, otherFiles, mode, slug) {
	return transformProps(schema, value, { form: (schema, value) => {
		if (schema.formKind === "asset") {
			var _otherFiles$get;
			if (mode === "read") return schema.reader.parse(value);
			const filename = schema.filename(value, {
				slug,
				suggestedFilenamePrefix: void 0
			});
			return schema.parse(value, {
				asset: filename ? schema.directory ? (_otherFiles$get = otherFiles.get(schema.directory)) === null || _otherFiles$get === void 0 ? void 0 : _otherFiles$get.get(filename) : files.get(filename) : void 0,
				slug
			});
		}
		if (schema.formKind === "content" || schema.formKind === "assets") throw new Error("Not implemented");
		if (mode === "read") return schema.reader.parse(value);
		return schema.parse(value, void 0);
	} });
}
function getSrcPrefixForImageBlock(documentFeatures, slug) {
	return getSrcPrefix(typeof documentFeatures.images === "object" ? documentFeatures.images.publicPath : void 0, slug);
}
async function sha1(content) {
	return createHash("sha1").update(content).digest("hex");
}
var textEncoder$1 = new TextEncoder();
var blobShaCache = /* @__PURE__ */ new WeakMap();
async function blobSha(contents) {
	const cached = blobShaCache.get(contents);
	if (cached !== void 0) return cached;
	const blobPrefix = textEncoder$1.encode("blob " + contents.length + "\0");
	const array = new Uint8Array(blobPrefix.byteLength + contents.byteLength);
	array.set(blobPrefix, 0);
	array.set(contents, blobPrefix.byteLength);
	const digestPromise = sha1(array);
	blobShaCache.set(contents, digestPromise);
	digestPromise.then((digest) => blobShaCache.set(contents, digest));
	return digestPromise;
}
function getNodeAtPath(tree, path) {
	if (path === "") return tree;
	let node = tree;
	for (const part of path.split("/")) {
		if (!node.has(part)) node.set(part, /* @__PURE__ */ new Map());
		const innerNode = node.get(part);
		assert(innerNode instanceof Map, "expected tree");
		node = innerNode;
	}
	return node;
}
function getFilename(path) {
	return path.replace(/.*\//, "");
}
function getDirname(path) {
	if (!path.includes("/")) return "";
	return path.replace(/\/[^/]+$/, "");
}
function toTreeChanges(changes) {
	const changesRoot = /* @__PURE__ */ new Map();
	for (const deletion of changes.deletions) getNodeAtPath(changesRoot, getDirname(deletion)).set(getFilename(deletion), "delete");
	for (const addition of changes.additions) getNodeAtPath(changesRoot, getDirname(addition.path)).set(getFilename(addition.path), addition.contents);
	return changesRoot;
}
var space = new Uint8Array([32]);
var nullchar = new Uint8Array([0]);
var tree$1 = textEncoder$1.encode("tree ");
function treeSha(children) {
	const entries = [...children].map(([name, node]) => ({
		name,
		sha: node.entry.sha,
		mode: node.entry.mode
	}));
	entries.sort((a, b) => {
		const aName = a.mode === "040000" ? a.name + "/" : a.name;
		const bName = b.mode === "040000" ? b.name + "/" : b.name;
		return aName === bName ? 0 : aName < bName ? -1 : 1;
	});
	const treeObject = entries.flatMap((entry) => {
		return [
			textEncoder$1.encode(entry.mode.replace(/^0/, "")),
			space,
			textEncoder$1.encode(entry.name),
			nullchar,
			hexToBytes(entry.sha)
		];
	});
	return sha1(concatBytes([
		tree$1,
		textEncoder$1.encode(treeObject.reduce((sum, val) => sum + val.byteLength, 0).toString()),
		nullchar,
		...treeObject
	]));
}
function concatBytes(byteArrays) {
	const totalLength = byteArrays.reduce((sum, arr) => sum + arr.byteLength, 0);
	const result = new Uint8Array(totalLength);
	let offset = 0;
	for (const arr of byteArrays) {
		result.set(arr, offset);
		offset += arr.byteLength;
	}
	return result;
}
function hexToBytes(str) {
	const bytes = new Uint8Array(str.length / 2);
	for (var i = 0; i < bytes.byteLength; i += 1) {
		const start = i * 2;
		bytes[i] = parseInt(str.slice(start, start + 2), 16);
	}
	return bytes;
}
async function createTreeNodeEntry(path, children) {
	return {
		path,
		mode: "040000",
		type: "tree",
		sha: await treeSha(children)
	};
}
async function createBlobNodeEntry(path, contents) {
	return {
		path,
		mode: "100644",
		type: "blob",
		sha: "sha" in contents ? contents.sha : await blobSha(contents)
	};
}
async function updateTreeWithChanges(tree, changes) {
	var _await$updateTree;
	const newTree = (_await$updateTree = await updateTree(tree, toTreeChanges(changes), [])) !== null && _await$updateTree !== void 0 ? _await$updateTree : /* @__PURE__ */ new Map();
	return {
		entries: treeToEntries(newTree),
		sha: await treeSha(newTree !== null && newTree !== void 0 ? newTree : /* @__PURE__ */ new Map())
	};
}
function treeToEntries(tree) {
	return [...tree.values()].flatMap((x) => x.children ? [x.entry, ...treeToEntries(x.children)] : [x.entry]);
}
async function updateTree(tree, changedTree, path) {
	const newTree = new Map(tree);
	for (const [key, value] of changedTree) {
		if (value === "delete") newTree.delete(key);
		if (value instanceof Map) {
			var _newTree$get$children, _newTree$get;
			const children = await updateTree((_newTree$get$children = (_newTree$get = newTree.get(key)) === null || _newTree$get === void 0 ? void 0 : _newTree$get.children) !== null && _newTree$get$children !== void 0 ? _newTree$get$children : /* @__PURE__ */ new Map(), value, path.concat(key));
			if (children === void 0) {
				newTree.delete(key);
				continue;
			}
			const entry = await createTreeNodeEntry(path.concat(key).join("/"), children);
			newTree.set(key, {
				entry,
				children
			});
		}
		if (value instanceof Uint8Array || typeof value === "object" && "sha" in value) {
			const entry = await createBlobNodeEntry(path.concat(key).join("/"), value);
			newTree.set(key, { entry });
		}
	}
	if (newTree.size === 0) return;
	return newTree;
}
function collectDirectoriesUsedInSchemaInner(schema, directories, seenSchemas) {
	if (seenSchemas.has(schema)) return;
	seenSchemas.add(schema);
	if (schema.kind === "array") return collectDirectoriesUsedInSchemaInner(schema.element, directories, seenSchemas);
	if (schema.kind === "child") return;
	if (schema.kind === "form") {
		if (schema.formKind === "asset" && schema.directory !== void 0) directories.add(fixPath(schema.directory));
		if ((schema.formKind === "content" || schema.formKind === "assets") && schema.directories !== void 0) for (const directory of schema.directories) directories.add(fixPath(directory));
		return;
	}
	if (schema.kind === "object") {
		for (const field of Object.values(schema.fields)) collectDirectoriesUsedInSchemaInner(field, directories, seenSchemas);
		return;
	}
	if (schema.kind === "conditional") {
		for (const innerSchema of Object.values(schema.values)) collectDirectoriesUsedInSchemaInner(innerSchema, directories, seenSchemas);
		return;
	}
	assertNever(schema);
}
function collectDirectoriesUsedInSchema(schema) {
	const directories = /* @__PURE__ */ new Set();
	collectDirectoriesUsedInSchemaInner(schema, directories, /* @__PURE__ */ new Set());
	return directories;
}
function getDirectoriesForTreeKey(schema, directory, slug, format) {
	const directories = [fixPath(directory)];
	if (format.dataLocation === "outer") directories.push(fixPath(directory) + getDataFileExtension(format));
	const toAdd = slug === void 0 ? "" : `/${slug}`;
	for (const directory of collectDirectoriesUsedInSchema(schema)) directories.push(directory + toAdd);
	return directories;
}
var textDecoder$1 = new TextDecoder();
var defaultAltField$1 = text({
	label: "Alt text",
	description: "This text will be used by screen readers and search engines."
});
var emptyTitleField$1 = basicFormFieldWithSimpleReaderParse({
	Input() {
		return null;
	},
	defaultValue() {
		return "";
	},
	parse(value) {
		if (value === void 0) return "";
		if (typeof value !== "string") throw new FieldDataError("Must be string");
		return value;
	},
	validate(value) {
		return value;
	},
	serialize(value) {
		return { value };
	},
	label: "Title"
});
function normaliseDocumentFeatures(config) {
	var _config$formatting, _formatting$alignment, _formatting$alignment2, _formatting$blockType, _formatting$inlineMar, _formatting$inlineMar2, _formatting$inlineMar3, _formatting$inlineMar4, _formatting$inlineMar5, _formatting$inlineMar6, _formatting$inlineMar7, _formatting$inlineMar8, _formatting$listTypes, _formatting$listTypes2, _imagesConfig$schema$, _imagesConfig$schema, _imagesConfig$schema$2, _imagesConfig$schema2;
	const formatting = config.formatting === true ? {
		blockTypes: true,
		headingLevels: true,
		inlineMarks: true,
		listTypes: true,
		softBreaks: true
	} : (_config$formatting = config.formatting) !== null && _config$formatting !== void 0 ? _config$formatting : {};
	const imagesConfig = config.images === true ? {} : config.images;
	return {
		formatting: {
			alignment: formatting.alignment === true ? {
				center: true,
				end: true
			} : {
				center: !!((_formatting$alignment = formatting.alignment) !== null && _formatting$alignment !== void 0 && _formatting$alignment.center),
				end: !!((_formatting$alignment2 = formatting.alignment) !== null && _formatting$alignment2 !== void 0 && _formatting$alignment2.end)
			},
			blockTypes: (formatting === null || formatting === void 0 ? void 0 : formatting.blockTypes) === true ? {
				blockquote: true,
				code: { schema: object({}) }
			} : {
				blockquote: !!((_formatting$blockType = formatting.blockTypes) !== null && _formatting$blockType !== void 0 && _formatting$blockType.blockquote),
				code: ((_formatting$blockType2) => {
					if (((_formatting$blockType2 = formatting.blockTypes) === null || _formatting$blockType2 === void 0 ? void 0 : _formatting$blockType2.code) === void 0) return false;
					if (formatting.blockTypes.code === true || !formatting.blockTypes.code.schema) return { schema: object({}) };
					for (const key of [
						"type",
						"children",
						"language"
					]) if (key in formatting.blockTypes.code.schema) throw new Error(`"${key}" cannot be a key in the schema for code blocks`);
					return { schema: object(formatting.blockTypes.code.schema) };
				})()
			},
			headings: ((_obj$schema) => {
				const opt = formatting === null || formatting === void 0 ? void 0 : formatting.headingLevels;
				const obj = typeof opt === "object" && "levels" in opt ? opt : {
					levels: opt,
					schema: void 0
				};
				if (obj.schema) {
					for (const key of [
						"type",
						"children",
						"level",
						"textAlign"
					]) if (key in obj.schema) throw new Error(`"${key}" cannot be a key in the schema for headings`);
				}
				return {
					levels: [...new Set(obj.levels === true ? [
						1,
						2,
						3,
						4,
						5,
						6
					] : obj.levels)],
					schema: object((_obj$schema = obj.schema) !== null && _obj$schema !== void 0 ? _obj$schema : {})
				};
			})(),
			inlineMarks: formatting.inlineMarks === true ? {
				bold: true,
				code: true,
				italic: true,
				keyboard: false,
				strikethrough: true,
				subscript: false,
				superscript: false,
				underline: false
			} : {
				bold: !!((_formatting$inlineMar = formatting.inlineMarks) !== null && _formatting$inlineMar !== void 0 && _formatting$inlineMar.bold),
				code: !!((_formatting$inlineMar2 = formatting.inlineMarks) !== null && _formatting$inlineMar2 !== void 0 && _formatting$inlineMar2.code),
				italic: !!((_formatting$inlineMar3 = formatting.inlineMarks) !== null && _formatting$inlineMar3 !== void 0 && _formatting$inlineMar3.italic),
				strikethrough: !!((_formatting$inlineMar4 = formatting.inlineMarks) !== null && _formatting$inlineMar4 !== void 0 && _formatting$inlineMar4.strikethrough),
				underline: !!((_formatting$inlineMar5 = formatting.inlineMarks) !== null && _formatting$inlineMar5 !== void 0 && _formatting$inlineMar5.underline),
				keyboard: !!((_formatting$inlineMar6 = formatting.inlineMarks) !== null && _formatting$inlineMar6 !== void 0 && _formatting$inlineMar6.keyboard),
				subscript: !!((_formatting$inlineMar7 = formatting.inlineMarks) !== null && _formatting$inlineMar7 !== void 0 && _formatting$inlineMar7.subscript),
				superscript: !!((_formatting$inlineMar8 = formatting.inlineMarks) !== null && _formatting$inlineMar8 !== void 0 && _formatting$inlineMar8.superscript)
			},
			listTypes: formatting.listTypes === true ? {
				ordered: true,
				unordered: true
			} : {
				ordered: !!((_formatting$listTypes = formatting.listTypes) !== null && _formatting$listTypes !== void 0 && _formatting$listTypes.ordered),
				unordered: !!((_formatting$listTypes2 = formatting.listTypes) !== null && _formatting$listTypes2 !== void 0 && _formatting$listTypes2.unordered)
			},
			softBreaks: !!formatting.softBreaks
		},
		links: !!config.links,
		layouts: [...new Set((config.layouts || []).map((x) => JSON.stringify(x)))].map((x) => JSON.parse(x)),
		dividers: !!config.dividers,
		images: imagesConfig === void 0 ? false : {
			...imagesConfig,
			schema: {
				alt: (_imagesConfig$schema$ = (_imagesConfig$schema = imagesConfig.schema) === null || _imagesConfig$schema === void 0 ? void 0 : _imagesConfig$schema.alt) !== null && _imagesConfig$schema$ !== void 0 ? _imagesConfig$schema$ : defaultAltField$1,
				title: (_imagesConfig$schema$2 = (_imagesConfig$schema2 = imagesConfig.schema) === null || _imagesConfig$schema2 === void 0 ? void 0 : _imagesConfig$schema2.title) !== null && _imagesConfig$schema$2 !== void 0 ? _imagesConfig$schema$2 : emptyTitleField$1
			}
		},
		tables: !!config.tables
	};
}
/**
* @deprecated `fields.markdoc` has superseded this field. `fields.mdx` is also available if you prefer MDX.
*/
function document({ label, componentBlocks = {}, description, ...documentFeaturesConfig }) {
	const documentFeatures = normaliseDocumentFeatures(documentFeaturesConfig);
	return {
		kind: "form",
		formKind: "content",
		defaultValue() {
			return [{
				type: "paragraph",
				children: [{ text: "" }]
			}];
		},
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DocumentFieldInput, {
				componentBlocks,
				description,
				label,
				documentFeatures,
				...props
			});
		},
		parse(_, data) {
			fromMarkdoc(parse3(textDecoder$1.decode(data.content)), componentBlocks);
			return deserializeFiles(normalizeDocumentFieldChildren(), componentBlocks, data.other, data.external, "edit", documentFeatures, data.slug);
		},
		contentExtension: ".mdoc",
		validate(value) {
			return value;
		},
		directories: [...collectDirectoriesUsedInSchema(object(Object.fromEntries(Object.entries(componentBlocks).map(([name, block]) => [name, object(block.schema)])))), ...typeof documentFeatures.images === "object" && typeof documentFeatures.images.directory === "string" ? [fixPath(documentFeatures.images.directory)] : []],
		serialize(value, opts) {
			return serializeMarkdoc();
		},
		reader: { parse(value, data) {
			return deserializeFiles(fromMarkdoc(parse3(textDecoder$1.decode(data.content)), componentBlocks), componentBlocks, /* @__PURE__ */ new Map(), /* @__PURE__ */ new Map(), "read", documentFeatures, void 0);
		} }
	};
}
var defaultAltField = text({
	label: "Alt text",
	description: "This text will be used by screen readers and search engines."
});
var emptyTitleField = basicFormFieldWithSimpleReaderParse({
	Input() {
		return null;
	},
	defaultValue() {
		return "";
	},
	parse(value) {
		if (value === void 0) return "";
		if (typeof value !== "string") throw new FieldDataError("Must be string");
		return value;
	},
	validate(value) {
		return value;
	},
	serialize(value) {
		return { value };
	},
	label: "Title"
});
function editorOptionsToConfig(options) {
	var _options$bold, _options$italic, _options$strikethroug, _options$code, _options$blockquote, _options$orderedList, _options$unorderedLis, _options$table, _options$link, _options$divider;
	return {
		bold: (_options$bold = options.bold) !== null && _options$bold !== void 0 ? _options$bold : true,
		italic: (_options$italic = options.italic) !== null && _options$italic !== void 0 ? _options$italic : true,
		strikethrough: (_options$strikethroug = options.strikethrough) !== null && _options$strikethroug !== void 0 ? _options$strikethroug : true,
		code: (_options$code = options.code) !== null && _options$code !== void 0 ? _options$code : true,
		heading: (() => {
			let levels = [];
			let levelsOpt = typeof options.heading === "object" && !Array.isArray(options.heading) ? options.heading.levels : options.heading;
			if (levelsOpt === true || levelsOpt === void 0) levels = [
				1,
				2,
				3,
				4,
				5,
				6
			];
			if (Array.isArray(levelsOpt)) levels = levelsOpt;
			return {
				levels,
				schema: options.heading && typeof options.heading === "object" && "schema" in options.heading ? options.heading.schema : {}
			};
		})(),
		blockquote: (_options$blockquote = options.blockquote) !== null && _options$blockquote !== void 0 ? _options$blockquote : true,
		orderedList: (_options$orderedList = options.orderedList) !== null && _options$orderedList !== void 0 ? _options$orderedList : true,
		unorderedList: (_options$unorderedLis = options.unorderedList) !== null && _options$unorderedLis !== void 0 ? _options$unorderedLis : true,
		table: (_options$table = options.table) !== null && _options$table !== void 0 ? _options$table : true,
		link: (_options$link = options.link) !== null && _options$link !== void 0 ? _options$link : true,
		image: options.image !== false ? ((_opts$transformFilena, _opts$schema$alt, _opts$schema, _opts$schema$title, _opts$schema2) => {
			const opts = options.image === true ? void 0 : options.image;
			return {
				directory: opts === null || opts === void 0 ? void 0 : opts.directory,
				publicPath: opts === null || opts === void 0 ? void 0 : opts.publicPath,
				transformFilename: (_opts$transformFilena = opts === null || opts === void 0 ? void 0 : opts.transformFilename) !== null && _opts$transformFilena !== void 0 ? _opts$transformFilena : (x) => x,
				schema: {
					alt: (_opts$schema$alt = opts === null || opts === void 0 || (_opts$schema = opts.schema) === null || _opts$schema === void 0 ? void 0 : _opts$schema.alt) !== null && _opts$schema$alt !== void 0 ? _opts$schema$alt : defaultAltField,
					title: (_opts$schema$title = opts === null || opts === void 0 || (_opts$schema2 = opts.schema) === null || _opts$schema2 === void 0 ? void 0 : _opts$schema2.title) !== null && _opts$schema$title !== void 0 ? _opts$schema$title : emptyTitleField
				}
			};
		})() : void 0,
		divider: (_options$divider = options.divider) !== null && _options$divider !== void 0 ? _options$divider : true,
		codeBlock: options.codeBlock === false ? void 0 : { schema: typeof options.codeBlock === "object" ? options.codeBlock.schema : {} }
	};
}
function getTypeForField(field) {
	if (field.kind === "object" || field.kind === "conditional") return {
		type: Object,
		required: true
	};
	if (field.kind === "array") return {
		type: Array,
		required: true
	};
	if (field.kind === "child") return {};
	if (field.formKind === void 0) {
		if (typeof field.defaultValue === "string" && "options" in field && Array.isArray(field.options) && field.options.every((val) => typeof val === "object" && val !== null && "value" in val && typeof val.value === "string")) return {
			type: String,
			matches: field.options.map((x) => x.value),
			required: true
		};
		if (typeof field.defaultValue === "string") {
			let required = false;
			try {
				field.parse("");
			} catch {
				required = true;
			}
			return {
				type: String,
				required
			};
		}
		try {
			field.parse(1);
			return { type: Number };
		} catch {}
		if (typeof field.defaultValue === "boolean") return {
			type: Boolean,
			required: true
		};
		return {};
	}
	if (field.formKind === "slug") {
		let required = false;
		try {
			field.parse("", void 0);
		} catch {
			required = true;
		}
		return {
			type: String,
			required
		};
	}
	if (field.formKind === "asset") {
		let required = false;
		try {
			field.validate(null);
		} catch {
			required = true;
		}
		return {
			type: String,
			required
		};
	}
	return {};
}
function fieldsToMarkdocAttributes(fields) {
	return Object.fromEntries(Object.entries(fields).map(([name, field]) => {
		return [name, getTypeForField(field)];
	}));
}
function createMarkdocConfig(opts) {
	const editorConfig = editorOptionsToConfig(opts.options || {});
	const config = {
		nodes: { ...schema_exports },
		tags: {}
	};
	if (editorConfig.heading.levels.length) config.nodes.heading = {
		...schema_exports.heading,
		attributes: {
			...schema_exports.heading.attributes,
			...fieldsToMarkdocAttributes(editorConfig.heading.schema)
		}
	};
	else config.nodes.heading = void 0;
	if (!editorConfig.blockquote) config.nodes.blockquote = void 0;
	if (editorConfig.codeBlock) config.nodes.fence = {
		...schema_exports.fence,
		attributes: {
			...schema_exports.fence.attributes,
			...fieldsToMarkdocAttributes(editorConfig.codeBlock.schema)
		}
	};
	else config.nodes.fence = void 0;
	if (!editorConfig.orderedList && !editorConfig.unorderedList) config.nodes.list = void 0;
	if (!editorConfig.bold) config.nodes.strong = void 0;
	if (!editorConfig.italic) config.nodes.em = void 0;
	if (!editorConfig.strikethrough) config.nodes.s = void 0;
	if (!editorConfig.link) config.nodes.link = void 0;
	if (!editorConfig.image) config.nodes.image = void 0;
	if (!editorConfig.divider) config.nodes.hr = void 0;
	if (!editorConfig.table) config.nodes.table = void 0;
	for (const [name, component] of Object.entries(opts.components || {})) {
		var _opts$render;
		const isEmpty = component.kind === "block" || component.kind === "inline";
		config.tags[name] = {
			render: (_opts$render = opts.render) === null || _opts$render === void 0 || (_opts$render = _opts$render.tags) === null || _opts$render === void 0 ? void 0 : _opts$render[name],
			children: isEmpty ? [] : void 0,
			selfClosing: isEmpty,
			attributes: fieldsToMarkdocAttributes(component.schema),
			description: "description" in component ? component.description : void 0,
			inline: component.kind === "inline" || component.kind === "mark"
		};
	}
	for (const [name, render] of Object.entries(((_opts$render2 = opts.render) === null || _opts$render2 === void 0 ? void 0 : _opts$render2.nodes) || {})) {
		var _opts$render2;
		const nodeSchema = config.nodes[name];
		if (nodeSchema) nodeSchema.render = render;
	}
	return config;
}
var textDecoder = new TextDecoder();
var textEncoder = new TextEncoder();
function getDirectoriesForEditorField(components, config) {
	return [...collectDirectoriesUsedInSchema(object(Object.fromEntries(Object.entries(components).map(([name, component]) => [name, object(component.schema)])))), ...typeof config.image === "object" && typeof config.image.directory === "string" ? [fixPath(config.image.directory)] : []];
}
function markdoc({ label, description, options = {}, components = {}, extension = "mdoc" }) {
	let schema;
	const config = editorOptionsToConfig(options);
	let getSchema = () => {
		if (!schema) schema = createEditorSchema();
		return schema;
	};
	return {
		kind: "form",
		formKind: "content",
		defaultValue() {
			return getDefaultValue(getSchema());
		},
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DocumentFieldInput, {
				description,
				label,
				...props
			});
		},
		parse: (_, { content, other, external, slug }) => {
			return parseToEditorState(textDecoder.decode(content), getSchema());
		},
		contentExtension: `.${extension}`,
		validate(value) {
			return value;
		},
		directories: getDirectoriesForEditorField(components, config),
		serialize(value, { slug }) {
			const out = serializeFromEditorState();
			return {
				content: textEncoder.encode(out.content),
				external: out.external,
				other: out.other,
				value: void 0
			};
		},
		reader: { parse: (_, { content }) => {
			return { node: parse3(textDecoder.decode(content)) };
		} },
		collaboration: {
			toYjs(value) {
				return prosemirrorToYXmlFragment(value.doc);
			},
			fromYjs(yjsValue, awareness) {
				return createEditorStateFromYJS(getSchema());
			}
		}
	};
}
markdoc.createMarkdocConfig = createMarkdocConfig;
markdoc.inline = function inlineMarkdoc({ label, description, options = {}, components = {} }) {
	let schema;
	const config = editorOptionsToConfig(options);
	let getSchema = () => {
		if (!schema) schema = createEditorSchema();
		return schema;
	};
	return {
		kind: "form",
		formKind: "assets",
		defaultValue() {
			return getDefaultValue(getSchema());
		},
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DocumentFieldInput, {
				description,
				label,
				...props
			});
		},
		parse: (value, { other, external, slug }) => {
			if (value === void 0) value = "";
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return parseToEditorState(value, getSchema());
		},
		validate(value) {
			return value;
		},
		directories: getDirectoriesForEditorField(components, config),
		serialize(value, { slug }) {
			const out = serializeFromEditorState();
			return {
				external: out.external,
				other: out.other,
				value: out.content
			};
		},
		reader: { parse: (value) => {
			if (value === void 0) value = "";
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return { node: parse3(value) };
		} },
		collaboration: {
			toYjs(value) {
				return prosemirrorToYXmlFragment(value.doc);
			},
			fromYjs(yjsValue, awareness) {
				return createEditorStateFromYJS(getSchema());
			}
		}
	};
};
function mdx({ label, description, options = {}, components = {}, extension = "mdx" }) {
	let schema;
	const config = editorOptionsToConfig(options);
	let getSchema = () => {
		if (!schema) schema = createEditorSchema();
		return schema;
	};
	return {
		kind: "form",
		formKind: "content",
		defaultValue() {
			return getDefaultValue(getSchema());
		},
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DocumentFieldInput, {
				description,
				label,
				...props
			});
		},
		parse: (_, { content, other, external, slug }) => {
			return parseToEditorStateMDX(textDecoder.decode(content), getSchema());
		},
		contentExtension: `.${extension}`,
		validate(value) {
			return value;
		},
		directories: getDirectoriesForEditorField(components, config),
		serialize(value, { slug }) {
			const out = serializeFromEditorStateMDX();
			return {
				content: textEncoder.encode(out.content),
				external: out.external,
				other: out.other,
				value: void 0
			};
		},
		reader: { parse: (_, { content }) => {
			return textDecoder.decode(content);
		} },
		collaboration: {
			toYjs(value) {
				return prosemirrorToYXmlFragment(value.doc);
			},
			fromYjs(yjsValue, awareness) {
				return createEditorStateFromYJS(getSchema());
			}
		}
	};
}
mdx.inline = function mdx({ label, description, options = {}, components = {} }) {
	let schema;
	const config = editorOptionsToConfig(options);
	let getSchema = () => {
		if (!schema) schema = createEditorSchema();
		return schema;
	};
	return {
		kind: "form",
		formKind: "assets",
		defaultValue() {
			return getDefaultValue(getSchema());
		},
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DocumentFieldInput, {
				description,
				label,
				...props
			});
		},
		parse: (value, { other, external, slug }) => {
			if (value === void 0) value = "";
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return parseToEditorStateMDX(value, getSchema());
		},
		validate(value) {
			return value;
		},
		directories: getDirectoriesForEditorField(components, config),
		serialize(value, { slug }) {
			const out = serializeFromEditorStateMDX();
			return {
				external: out.external,
				other: out.other,
				value: out.content
			};
		},
		reader: { parse: (value) => {
			if (value === void 0) value = "";
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return value;
		} },
		collaboration: {
			toYjs(value) {
				return prosemirrorToYXmlFragment(value.doc);
			},
			fromYjs(yjsValue, awareness) {
				return createEditorStateFromYJS(getSchema());
			}
		}
	};
};
// node_modules/@braintree/sanitize-url/dist/index.js
var require_dist = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.sanitizeUrl = exports.BLANK_URL = void 0;
	var invalidProtocolRegex = /^([^\w]*)(javascript|data|vbscript)/im;
	var htmlEntitiesRegex = /&#(\w+)(^\w|;)?/g;
	var htmlCtrlEntityRegex = /&(newline|tab);/gi;
	var ctrlCharactersRegex = /[\u0000-\u001F\u007F-\u009F\u2000-\u200D\uFEFF]/gim;
	var urlSchemeRegex = /^.+(:|&colon;)/gim;
	var relativeFirstCharacters = [".", "/"];
	exports.BLANK_URL = "about:blank";
	function isRelativeUrlWithoutProtocol(url) {
		return relativeFirstCharacters.indexOf(url[0]) > -1;
	}
	function decodeHtmlCharacters(str) {
		return str.replace(ctrlCharactersRegex, "").replace(htmlEntitiesRegex, function(match, dec) {
			return String.fromCharCode(dec);
		});
	}
	function sanitizeUrl(url) {
		if (!url) return exports.BLANK_URL;
		var sanitizedUrl = decodeHtmlCharacters(url).replace(htmlCtrlEntityRegex, "").replace(ctrlCharactersRegex, "").trim();
		if (!sanitizedUrl) return exports.BLANK_URL;
		if (isRelativeUrlWithoutProtocol(sanitizedUrl)) return sanitizedUrl;
		var urlSchemeParseResults = sanitizedUrl.match(urlSchemeRegex);
		if (!urlSchemeParseResults) return sanitizedUrl;
		var urlScheme = urlSchemeParseResults[0];
		if (invalidProtocolRegex.test(urlScheme)) return exports.BLANK_URL;
		return sanitizedUrl;
	}
	exports.sanitizeUrl = sanitizeUrl;
}));
// node_modules/ignore/index.js
var require_ignore = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function makeArray(subject) {
		return Array.isArray(subject) ? subject : [subject];
	}
	var EMPTY = "";
	var SPACE = " ";
	var ESCAPE = "\\";
	var REGEX_TEST_BLANK_LINE = /^\s+$/;
	var REGEX_INVALID_TRAILING_BACKSLASH = /(?:[^\\]|^)\\$/;
	var REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION = /^\\!/;
	var REGEX_REPLACE_LEADING_EXCAPED_HASH = /^\\#/;
	var REGEX_SPLITALL_CRLF = /\r?\n/g;
	var REGEX_TEST_INVALID_PATH = /^\.*\/|^\.+$/;
	var SLASH = "/";
	var TMP_KEY_IGNORE = "node-ignore";
	/* istanbul ignore else */
	if (typeof Symbol !== "undefined") TMP_KEY_IGNORE = Symbol.for("node-ignore");
	var KEY_IGNORE = TMP_KEY_IGNORE;
	var define = (object, key, value) => Object.defineProperty(object, key, { value });
	var REGEX_REGEXP_RANGE = /([0-z])-([0-z])/g;
	var RETURN_FALSE = () => false;
	var sanitizeRange = (range) => range.replace(REGEX_REGEXP_RANGE, (match, from, to) => from.charCodeAt(0) <= to.charCodeAt(0) ? match : EMPTY);
	var cleanRangeBackSlash = (slashes) => {
		const { length } = slashes;
		return slashes.slice(0, length - length % 2);
	};
	var REPLACERS = [
		[/^\uFEFF/, () => EMPTY],
		[/((?:\\\\)*?)(\\?\s+)$/, (_, m1, m2) => m1 + (m2.indexOf("\\") === 0 ? SPACE : EMPTY)],
		[/(\\+?)\s/g, (_, m1) => {
			const { length } = m1;
			return m1.slice(0, length - length % 2) + SPACE;
		}],
		[/[\\$.|*+(){^]/g, (match) => `\\${match}`],
		[/(?!\\)\?/g, () => "[^/]"],
		[/^\//, () => "^"],
		[/\//g, () => "\\/"],
		[/^\^*\\\*\\\*\\\//, () => "^(?:.*\\/)?"],
		[/^(?=[^^])/, function startingReplacer() {
			return !/\/(?!$)/.test(this) ? "(?:^|\\/)" : "^";
		}],
		[/\\\/\\\*\\\*(?=\\\/|$)/g, (_, index, str) => index + 6 < str.length ? "(?:\\/[^\\/]+)*" : "\\/.+"],
		[/(^|[^\\]+)(\\\*)+(?=.+)/g, (_, p1, p2) => {
			return p1 + p2.replace(/\\\*/g, "[^\\/]*");
		}],
		[/\\\\\\(?=[$.|*+(){^])/g, () => ESCAPE],
		[/\\\\/g, () => ESCAPE],
		[/(\\)?\[([^\]/]*?)(\\*)($|\])/g, (match, leadEscape, range, endEscape, close) => leadEscape === ESCAPE ? `\\[${range}${cleanRangeBackSlash(endEscape)}${close}` : close === "]" ? endEscape.length % 2 === 0 ? `[${sanitizeRange(range)}${endEscape}]` : "[]" : "[]"],
		[/(?:[^*])$/, (match) => /\/$/.test(match) ? `${match}$` : `${match}(?=$|\\/$)`],
		[/(\^|\\\/)?\\\*$/, (_, p1) => {
			return `${p1 ? `${p1}[^/]+` : "[^/]*"}(?=$|\\/$)`;
		}]
	];
	var regexCache = Object.create(null);
	var makeRegex = (pattern, ignoreCase) => {
		let source = regexCache[pattern];
		if (!source) {
			source = REPLACERS.reduce((prev, [matcher, replacer]) => prev.replace(matcher, replacer.bind(pattern)), pattern);
			regexCache[pattern] = source;
		}
		return ignoreCase ? new RegExp(source, "i") : new RegExp(source);
	};
	var isString = (subject) => typeof subject === "string";
	var checkPattern = (pattern) => pattern && isString(pattern) && !REGEX_TEST_BLANK_LINE.test(pattern) && !REGEX_INVALID_TRAILING_BACKSLASH.test(pattern) && pattern.indexOf("#") !== 0;
	var splitPattern = (pattern) => pattern.split(REGEX_SPLITALL_CRLF);
	var IgnoreRule = class {
		constructor(origin, pattern, negative, regex) {
			this.origin = origin;
			this.pattern = pattern;
			this.negative = negative;
			this.regex = regex;
		}
	};
	var createRule = (pattern, ignoreCase) => {
		const origin = pattern;
		let negative = false;
		if (pattern.indexOf("!") === 0) {
			negative = true;
			pattern = pattern.substr(1);
		}
		pattern = pattern.replace(REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION, "!").replace(REGEX_REPLACE_LEADING_EXCAPED_HASH, "#");
		const regex = makeRegex(pattern, ignoreCase);
		return new IgnoreRule(origin, pattern, negative, regex);
	};
	var throwError = (message, Ctor) => {
		throw new Ctor(message);
	};
	var checkPath = (path, originalPath, doThrow) => {
		if (!isString(path)) return doThrow(`path must be a string, but got \`${originalPath}\``, TypeError);
		if (!path) return doThrow(`path must not be empty`, TypeError);
		if (checkPath.isNotRelative(path)) return doThrow(`path should be a \`path.relative()\`d string, but got "${originalPath}"`, RangeError);
		return true;
	};
	var isNotRelative = (path) => REGEX_TEST_INVALID_PATH.test(path);
	checkPath.isNotRelative = isNotRelative;
	checkPath.convert = (p) => p;
	var Ignore = class {
		constructor({ ignorecase = true, ignoreCase = ignorecase, allowRelativePaths = false } = {}) {
			define(this, KEY_IGNORE, true);
			this._rules = [];
			this._ignoreCase = ignoreCase;
			this._allowRelativePaths = allowRelativePaths;
			this._initCache();
		}
		_initCache() {
			this._ignoreCache = Object.create(null);
			this._testCache = Object.create(null);
		}
		_addPattern(pattern) {
			if (pattern && pattern[KEY_IGNORE]) {
				this._rules = this._rules.concat(pattern._rules);
				this._added = true;
				return;
			}
			if (checkPattern(pattern)) {
				const rule = createRule(pattern, this._ignoreCase);
				this._added = true;
				this._rules.push(rule);
			}
		}
		add(pattern) {
			this._added = false;
			makeArray(isString(pattern) ? splitPattern(pattern) : pattern).forEach(this._addPattern, this);
			if (this._added) this._initCache();
			return this;
		}
		addPattern(pattern) {
			return this.add(pattern);
		}
		_testOne(path, checkUnignored) {
			let ignored = false;
			let unignored = false;
			this._rules.forEach((rule) => {
				const { negative } = rule;
				if (unignored === negative && ignored !== unignored || negative && !ignored && !unignored && !checkUnignored) return;
				if (rule.regex.test(path)) {
					ignored = !negative;
					unignored = negative;
				}
			});
			return {
				ignored,
				unignored
			};
		}
		_test(originalPath, cache, checkUnignored, slices) {
			const path = originalPath && checkPath.convert(originalPath);
			checkPath(path, originalPath, this._allowRelativePaths ? RETURN_FALSE : throwError);
			return this._t(path, cache, checkUnignored, slices);
		}
		_t(path, cache, checkUnignored, slices) {
			if (path in cache) return cache[path];
			if (!slices) slices = path.split(SLASH);
			slices.pop();
			if (!slices.length) return cache[path] = this._testOne(path, checkUnignored);
			const parent = this._t(slices.join(SLASH) + SLASH, cache, checkUnignored, slices);
			return cache[path] = parent.ignored ? parent : this._testOne(path, checkUnignored);
		}
		ignores(path) {
			return this._test(path, this._ignoreCache, false).ignored;
		}
		createFilter() {
			return (path) => !this.ignores(path);
		}
		filter(paths) {
			return makeArray(paths).filter(this.createFilter());
		}
		test(path) {
			return this._test(path, this._testCache, true);
		}
	};
	var factory = (options) => new Ignore(options);
	var isPathValid = (path) => checkPath(path && checkPath.convert(path), path, RETURN_FALSE);
	factory.isPathValid = isPathValid;
	factory.default = factory;
	module.exports = factory;
	/* istanbul ignore if */
	if (typeof process !== "undefined" && (process.env && process.env.IGNORE_TEST_WIN32 || process.platform === "win32")) {
		const makePosix = (str) => /^\\\\\?\\/.test(str) || /["<>|\u0000-\u001F]+/u.test(str) ? str : str.replace(/\\/g, "/");
		checkPath.convert = makePosix;
		const REGIX_IS_WINDOWS_PATH_ABSOLUTE = /^[a-z]:\//i;
		checkPath.isNotRelative = (path) => REGIX_IS_WINDOWS_PATH_ABSOLUTE.test(path) || isNotRelative(path);
	}
}));
// node_modules/@keystatic/core/dist/read-local-bc5599c1.node.js
var import_dist$1 = require_dist();
var import_ignore = /* @__PURE__ */ __toESM(require_ignore(), 1);
async function readDirEntries(dir) {
	let entries;
	try {
		entries = await fs$1.readdir(dir, { withFileTypes: true });
	} catch (err) {
		if (err.code === "ENOENT") return [];
		throw err;
	}
	return entries;
}
async function collectEntriesInDir(baseDir, ancestors) {
	const currentRelativeDir = ancestors.map((p) => p.segment).join("/");
	const entries = await readDirEntries(path$1.join(baseDir, currentRelativeDir));
	const gitignore = entries.find((entry) => entry.isFile() && entry.name === ".gitignore");
	const gitignoreFilterForDescendents = gitignore ? (0, import_ignore.default)().add(await fs$1.readFile(path$1.join(baseDir, currentRelativeDir, gitignore.name), "utf8")).createFilter() : () => true;
	const pathSegments = ancestors.map((x) => x.segment);
	return (await Promise.all(entries.filter((entry) => {
		if (!entry.isDirectory() && !entry.isFile() || entry.name === ".git" || entry.name === "node_modules" || entry.name === ".next") return false;
		const innerPath = `${pathSegments.concat(entry.name).join("/")}${entry.isDirectory() ? "/" : ""}`;
		if (!gitignoreFilterForDescendents(innerPath)) return false;
		let currentPath = entry.name;
		for (let i = ancestors.length - 1; i >= 0; i--) {
			const ancestor = ancestors[i];
			currentPath = `${ancestor.segment}/${currentPath}`;
			if (!ancestor.gitignoreFilterForDescendents(currentPath)) return false;
		}
		return true;
	}).map(async (entry) => {
		if (entry.isDirectory()) return collectEntriesInDir(baseDir, [...ancestors, {
			gitignoreFilterForDescendents,
			segment: entry.name
		}]);
		else {
			const innerPath = pathSegments.concat(entry.name).join("/");
			const contents = await fs$1.readFile(path$1.join(baseDir, innerPath));
			return {
				path: innerPath,
				contents: {
					byteLength: contents.byteLength,
					sha: await blobSha(contents)
				}
			};
		}
	}))).flat();
}
async function readToDirEntries(baseDir) {
	const additions = await collectEntriesInDir(baseDir, []);
	const { entries } = await updateTreeWithChanges(/* @__PURE__ */ new Map(), {
		additions,
		deletions: []
	});
	return entries;
}
function getAllowedDirectories(config) {
	const allowedDirectories = [];
	for (const [collection, collectionConfig] of Object.entries((_config$collections = config.collections) !== null && _config$collections !== void 0 ? _config$collections : {})) {
		var _config$collections;
		allowedDirectories.push(...getDirectoriesForTreeKey(object(collectionConfig.schema), getCollectionPath(config, collection), void 0, {
			data: "yaml",
			contentField: void 0,
			dataLocation: "index"
		}));
		if (collectionConfig.template) allowedDirectories.push(collectionConfig.template);
	}
	for (const [singleton, singletonConfig] of Object.entries((_config$singletons = config.singletons) !== null && _config$singletons !== void 0 ? _config$singletons : {})) {
		var _config$singletons;
		allowedDirectories.push(...getDirectoriesForTreeKey(object(singletonConfig.schema), getSingletonPath(config, singleton), void 0, getSingletonFormat(config, singleton)));
	}
	return [...new Set(allowedDirectories)];
}
// node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js
function redirect(to, initialHeaders) {
	return {
		body: null,
		status: 307,
		headers: [...initialHeaders !== null && initialHeaders !== void 0 ? initialHeaders : [], ["Location", to]]
	};
}
function base64UrlDecode(base64) {
	const binString = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
	return Uint8Array.from(binString, (m) => m.codePointAt(0));
}
function base64UrlEncode(bytes) {
	return base64Encode(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
function base64Encode(bytes) {
	const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join("");
	return btoa(binString);
}
var ghAppSchema = type({
	slug: string(),
	client_id: string(),
	client_secret: string()
});
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function handleGitHubAppCreation(req, slugEnvVarName) {
	const code = new URL(req.url, "https://localhost").searchParams.get("code");
	if (typeof code !== "string" || !/^[a-zA-Z0-9]+$/.test(code)) return {
		status: 400,
		body: "Bad Request"
	};
	const ghAppRes = await fetch(`https://api.github.com/app-manifests/${code}/conversions`, {
		method: "POST",
		headers: { Accept: "application/json" }
	});
	if (!ghAppRes.ok) {
		console.log(ghAppRes);
		return {
			status: 500,
			body: "An error occurred while creating the GitHub App"
		};
	}
	const ghAppDataRaw = await ghAppRes.json();
	let ghAppDataResult;
	try {
		ghAppDataResult = create(ghAppDataRaw, ghAppSchema);
	} catch {
		console.log(ghAppDataRaw);
		return {
			status: 500,
			body: "An unexpected response was received from GitHub"
		};
	}
	const toAddToEnv = `# Keystatic
KEYSTATIC_GITHUB_CLIENT_ID=${ghAppDataResult.client_id}
KEYSTATIC_GITHUB_CLIENT_SECRET=${ghAppDataResult.client_secret}
KEYSTATIC_SECRET=${randomBytes(40).toString("hex")}
${slugEnvVarName ? `${slugEnvVarName}=${ghAppDataResult.slug} # https://github.com/apps/${ghAppDataResult.slug}\n` : ""}`;
	let prevEnv;
	try {
		prevEnv = await fs.readFile(".env", "utf-8");
	} catch (err) {
		if (err.code !== "ENOENT") throw err;
	}
	const newEnv = prevEnv ? `${prevEnv}\n\n${toAddToEnv}` : toAddToEnv;
	await fs.writeFile(".env", newEnv);
	await wait(200);
	return redirect("/keystatic/created-github-app?slug=" + ghAppDataResult.slug);
}
function localModeApiHandler(config, localBaseDirectory) {
	const baseDirectory = path.resolve(localBaseDirectory !== null && localBaseDirectory !== void 0 ? localBaseDirectory : process.cwd());
	return async (req, params) => {
		const joined = params.join("/");
		if (req.method === "GET" && joined === "tree") return tree(req, config, baseDirectory);
		if (req.method === "GET" && params[0] === "blob") return blob(req, config, params, baseDirectory);
		if (req.method === "POST" && joined === "update") return update(req, config, baseDirectory);
		return {
			status: 404,
			body: "Not Found"
		};
	};
}
async function tree(req, config, baseDirectory) {
	if (req.headers.get("no-cors") !== "1") return {
		status: 400,
		body: "Bad Request"
	};
	return {
		status: 200,
		headers: { "content-type": "application/json" },
		body: JSON.stringify(await readToDirEntries(baseDirectory))
	};
}
function getIsPathValid(config) {
	const allowedDirectories = getAllowedDirectories(config);
	return (filepath) => !filepath.includes("\\") && filepath.split("/").every((x) => x !== "." && x !== "..") && allowedDirectories.some((x) => filepath.startsWith(x));
}
async function blob(req, config, params, baseDirectory) {
	if (req.headers.get("no-cors") !== "1") return {
		status: 400,
		body: "Bad Request"
	};
	const expectedSha = params[1];
	const filepath = params.slice(2).join("/");
	if (!getIsPathValid(config)(filepath)) return {
		status: 400,
		body: "Bad Request"
	};
	let contents;
	try {
		contents = await fs.readFile(path.join(baseDirectory, filepath));
	} catch (err) {
		if (err.code === "ENOENT") return {
			status: 404,
			body: "Not Found"
		};
		throw err;
	}
	if (await blobSha(contents) !== expectedSha) return {
		status: 404,
		body: "Not Found"
	};
	return {
		status: 200,
		body: contents
	};
}
var base64Schema = coerce(instance(Uint8Array), string(), (val) => base64UrlDecode(val));
async function update(req, config, baseDirectory) {
	if (req.headers.get("no-cors") !== "1" || req.headers.get("content-type") !== "application/json") return {
		status: 400,
		body: "Bad Request"
	};
	const isFilepathValid = getIsPathValid(config);
	const filepath = refine(string(), "filepath", isFilepathValid);
	let updates;
	try {
		updates = create(await req.json(), object$1({
			additions: array$1(object$1({
				path: filepath,
				contents: base64Schema
			})),
			deletions: array$1(object$1({ path: filepath }))
		}));
	} catch {
		return {
			status: 400,
			body: "Bad data"
		};
	}
	for (const addition of updates.additions) {
		await fs.mkdir(path.dirname(path.join(baseDirectory, addition.path)), { recursive: true });
		await fs.writeFile(path.join(baseDirectory, addition.path), addition.contents);
	}
	for (const deletion of updates.deletions) await fs.rm(path.join(baseDirectory, deletion.path), { force: true });
	return {
		status: 200,
		headers: { "content-type": "application/json" },
		body: JSON.stringify(await readToDirEntries(baseDirectory))
	};
}
function bytesToHex(bytes) {
	let str = "";
	for (const byte of bytes) str += byte.toString(16).padStart(2, "0");
	return str;
}
var encoder = new TextEncoder();
var decoder = new TextDecoder();
async function deriveKey(secret, salt) {
	if (secret.length < 32) throw new Error("KEYSTATIC_SECRET must be at least 32 characters long");
	const encoded = encoder.encode(secret);
	const key = await webcrypto.subtle.importKey("raw", encoded, "HKDF", false, ["deriveKey"]);
	return webcrypto.subtle.deriveKey({
		name: "HKDF",
		salt,
		hash: "SHA-256",
		info: /* @__PURE__ */ new Uint8Array(0)
	}, key, {
		name: "AES-GCM",
		length: 256
	}, false, ["encrypt", "decrypt"]);
}
var SALT_LENGTH = 16;
var IV_LENGTH = 12;
async function encryptValue(value, secret) {
	const salt = webcrypto.getRandomValues(new Uint8Array(SALT_LENGTH));
	const iv = webcrypto.getRandomValues(new Uint8Array(IV_LENGTH));
	const key = await deriveKey(secret, salt);
	const encoded = encoder.encode(value);
	const encrypted = await webcrypto.subtle.encrypt({
		name: "AES-GCM",
		iv
	}, key, encoded);
	const full = new Uint8Array(28 + encrypted.byteLength);
	full.set(salt);
	full.set(iv, SALT_LENGTH);
	full.set(new Uint8Array(encrypted), 28);
	return base64UrlEncode(full);
}
async function decryptValue(encrypted, secret) {
	const decoded = base64UrlDecode(encrypted);
	const key = await deriveKey(secret, decoded.slice(0, SALT_LENGTH));
	const iv = decoded.slice(SALT_LENGTH, 28);
	const value = decoded.slice(28);
	const decrypted = await webcrypto.subtle.decrypt({
		name: "AES-GCM",
		iv
	}, key, value);
	return decoder.decode(decrypted);
}
var keystaticRouteRegex = /^branch\/[^]+(\/collection\/[^/]+(|\/(create|item\/[^/]+))|\/singleton\/[^/]+)?$/;
var keyToEnvVar = {
	clientId: "KEYSTATIC_GITHUB_CLIENT_ID",
	clientSecret: "KEYSTATIC_GITHUB_CLIENT_SECRET",
	secret: "KEYSTATIC_SECRET"
};
function tryOrUndefined(fn) {
	try {
		return fn();
	} catch {
		return;
	}
}
function makeGenericAPIRouteHandler(_config, options) {
	var _config$clientId, _config$clientSecret, _config$secret;
	const _config2 = {
		clientId: (_config$clientId = _config.clientId) !== null && _config$clientId !== void 0 ? _config$clientId : tryOrUndefined(() => process.env.KEYSTATIC_GITHUB_CLIENT_ID),
		clientSecret: (_config$clientSecret = _config.clientSecret) !== null && _config$clientSecret !== void 0 ? _config$clientSecret : tryOrUndefined(() => process.env.KEYSTATIC_GITHUB_CLIENT_SECRET),
		secret: (_config$secret = _config.secret) !== null && _config$secret !== void 0 ? _config$secret : tryOrUndefined(() => process.env.KEYSTATIC_SECRET),
		config: _config.config
	};
	const getParams = (req) => {
		let url;
		try {
			url = new URL(req.url);
		} catch (err) {
			throw new Error(`Found incomplete URL in Keystatic API route URL handler${(options === null || options === void 0 ? void 0 : options.slugEnvName) === "NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG" ? ". Make sure you're using the latest version of @keystatic/next" : ""}`);
		}
		return url.pathname.replace(/^\/api\/keystatic\/?/, "").split("/").map((x) => decodeURIComponent(x)).filter(Boolean);
	};
	if (_config2.config.storage.kind === "local") {
		const handler = localModeApiHandler(_config2.config, _config.localBaseDirectory);
		return (req) => {
			const params = getParams(req);
			return handler(req, params);
		};
	}
	if (_config2.config.storage.kind === "cloud") return async function keystaticAPIRoute() {
		return {
			status: 404,
			body: "Not Found"
		};
	};
	if (!_config2.clientId || !_config2.clientSecret || !_config2.secret) {
		if (process.env.NODE_ENV !== "development") {
			const missingKeys = [
				"clientId",
				"clientSecret",
				"secret"
			].filter((x) => !_config2[x]);
			throw new Error(`Missing required config in Keystatic API setup when using the 'github' storage mode:\n${missingKeys.map((key) => `- ${key} (can be provided via ${keyToEnvVar[key]} env var)`).join("\n")}\n\nIf you've created your GitHub app locally, make sure to copy the environment variables from your local env file to your deployed environment`);
		}
		return async function keystaticAPIRoute(req) {
			const joined = getParams(req).join("/");
			if (joined === "github/created-app") return createdGithubApp(req, options === null || options === void 0 ? void 0 : options.slugEnvName);
			if (joined === "github/login" || joined === "github/repo-not-found" || joined === "github/logout") return redirect("/keystatic/setup");
			return {
				status: 404,
				body: "Not Found"
			};
		};
	}
	const config = {
		clientId: _config2.clientId,
		clientSecret: _config2.clientSecret,
		secret: _config2.secret,
		config: _config2.config
	};
	return async function keystaticAPIRoute(req) {
		const joined = getParams(req).join("/");
		if (joined === "github/oauth/callback") return githubOauthCallback(req, config);
		if (joined === "github/login") return githubLogin(req, config);
		if (joined === "github/refresh-token") return githubRefreshToken(req, config);
		if (joined === "github/repo-not-found") return githubRepoNotFound(req, config);
		if (joined === "github/logout") {
			var _req$headers$get;
			const access_token = import_dist.parse((_req$headers$get = req.headers.get("cookie")) !== null && _req$headers$get !== void 0 ? _req$headers$get : "")["keystatic-gh-access-token"];
			if (access_token) await fetch(`https://api.github.com/applications/${config.clientId}/token`, {
				method: "DELETE",
				headers: { Authorization: `Basic ${btoa(config.clientId + ":" + config.clientSecret)}` },
				body: JSON.stringify({ access_token })
			});
			return redirect("/keystatic", [["Set-Cookie", immediatelyExpiringCookie("keystatic-gh-access-token")], ["Set-Cookie", immediatelyExpiringCookie("keystatic-gh-refresh-token")]]);
		}
		if (joined === "github/created-app") return {
			status: 404,
			body: "It looks like you just tried to create a GitHub App for Keystatic but there is already a GitHub App configured for Keystatic.\n\nYou may be here because you started creating a GitHub App but then started the process again elsewhere and completed it there. You should likely go back to Keystatic and sign in with GitHub to continue."
		};
		return {
			status: 404,
			body: "Not Found"
		};
	};
}
var tokenDataResultType = type({
	access_token: string(),
	expires_in: number$1(),
	refresh_token: string(),
	refresh_token_expires_in: number$1(),
	scope: string(),
	token_type: literal("bearer")
});
async function githubOauthCallback(req, config) {
	var _req$headers$get2;
	const searchParams = new URL(req.url, "http://localhost").searchParams;
	const error = searchParams.get("error");
	const errorDescription = searchParams.get("error_description");
	if (typeof errorDescription === "string") return {
		status: 400,
		body: `An error occurred when trying to authenticate with GitHub:\n${errorDescription}${error === "redirect_uri_mismatch" ? `\n\nIf you were trying to sign in locally and recently upgraded Keystatic from @keystatic/core@0.0.69 or below, you need to add \`http://127.0.0.1/api/keystatic/github/oauth/callback\` as a callback URL in your GitHub app.` : ""}`
	};
	const code = searchParams.get("code");
	const state = searchParams.get("state");
	if (typeof code !== "string") return {
		status: 400,
		body: "Bad Request"
	};
	const cookies = import_dist.parse((_req$headers$get2 = req.headers.get("cookie")) !== null && _req$headers$get2 !== void 0 ? _req$headers$get2 : "");
	const fromCookie = state ? cookies["ks-" + state] : void 0;
	const from = typeof fromCookie === "string" && keystaticRouteRegex.test(fromCookie) ? fromCookie : void 0;
	const url = new URL("https://github.com/login/oauth/access_token");
	url.searchParams.set("client_id", config.clientId);
	url.searchParams.set("client_secret", config.clientSecret);
	url.searchParams.set("code", code);
	const tokenRes = await fetch(url, {
		method: "POST",
		headers: { Accept: "application/json" }
	});
	if (!tokenRes.ok) return {
		status: 401,
		body: "Authorization failed"
	};
	const _tokenData = await tokenRes.json();
	let tokenData;
	try {
		tokenData = tokenDataResultType.create(_tokenData);
	} catch {
		return {
			status: 401,
			body: "Authorization failed"
		};
	}
	const headers = await getTokenCookies(tokenData, config);
	if (state === "close") return {
		headers: [...headers, ["Content-Type", "text/html"]],
		body: "<script>localStorage.setItem('ks-refetch-installations', 'true');window.close();<\/script>",
		status: 200
	};
	return redirect(`/keystatic${from ? `/${from}` : ""}`, headers);
}
async function getTokenCookies(tokenData, config) {
	return [["Set-Cookie", import_dist.serialize("keystatic-gh-access-token", tokenData.access_token, {
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		maxAge: tokenData.expires_in,
		expires: new Date(Date.now() + tokenData.expires_in * 1e3),
		path: "/"
	})], ["Set-Cookie", import_dist.serialize("keystatic-gh-refresh-token", await encryptValue(tokenData.refresh_token, config.secret), {
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		httpOnly: true,
		maxAge: tokenData.refresh_token_expires_in,
		expires: new Date(Date.now() + tokenData.refresh_token_expires_in * 100),
		path: "/"
	})]];
}
async function getRefreshToken(req, config) {
	const refreshTokenCookie = import_dist.parse(req.headers.get("cookie") || "")["keystatic-gh-refresh-token"];
	if (!refreshTokenCookie) return;
	let refreshToken;
	try {
		refreshToken = await decryptValue(refreshTokenCookie, config.secret);
	} catch {
		return;
	}
	return refreshToken;
}
async function githubRefreshToken(req, config) {
	const headers = await refreshGitHubAuth(req, config);
	if (!headers) return {
		status: 401,
		body: "Authorization failed"
	};
	return {
		status: 200,
		headers,
		body: ""
	};
}
async function refreshGitHubAuth(req, config) {
	const refreshToken = await getRefreshToken(req, config);
	if (!refreshToken) return;
	const url = new URL("https://github.com/login/oauth/access_token");
	url.searchParams.set("client_id", config.clientId);
	url.searchParams.set("client_secret", config.clientSecret);
	url.searchParams.set("grant_type", "refresh_token");
	url.searchParams.set("refresh_token", refreshToken);
	const tokenRes = await fetch(url, {
		method: "POST",
		headers: { Accept: "application/json" }
	});
	if (!tokenRes.ok) return;
	const _tokenData = await tokenRes.json();
	let tokenData;
	try {
		tokenData = tokenDataResultType.create(_tokenData);
	} catch {
		return;
	}
	return getTokenCookies(tokenData, config);
}
async function githubRepoNotFound(req, config) {
	const headers = await refreshGitHubAuth(req, config);
	if (headers) return redirect("/keystatic/repo-not-found", headers);
	return githubLogin(req, config);
}
async function githubLogin(req, config) {
	const reqUrl = new URL(req.url);
	const rawFrom = reqUrl.searchParams.get("from");
	const from = typeof rawFrom === "string" && keystaticRouteRegex.test(rawFrom) ? rawFrom : "/";
	const state = bytesToHex(webcrypto.getRandomValues(/* @__PURE__ */ new Uint8Array(10)));
	const url = new URL("https://github.com/login/oauth/authorize");
	url.searchParams.set("client_id", config.clientId);
	url.searchParams.set("redirect_uri", `${reqUrl.origin}/api/keystatic/github/oauth/callback`);
	if (from === "/") return redirect(url.toString());
	url.searchParams.set("state", state);
	return redirect(url.toString(), [["Set-Cookie", import_dist.serialize("ks-" + state, from, {
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		maxAge: 86400,
		expires: new Date(Date.now() + 864e5),
		path: "/",
		httpOnly: true
	})]]);
}
async function createdGithubApp(req, slugEnvVarName) {
	if (process.env.NODE_ENV !== "development") return {
		status: 400,
		body: "App setup only allowed in development"
	};
	return handleGitHubAppCreation(req, slugEnvVarName);
}
function immediatelyExpiringCookie(name) {
	return import_dist.serialize(name, "", {
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 0,
		expires: /* @__PURE__ */ new Date()
	});
}
// \0astro:env/server
/** @returns {string} */
var getEnv = (key) => {
	return getEnv$1(key);
};
var getSecret = (key) => {
	return getEnv(key);
};
setOnSetGetEnv(() => {});
// node_modules/@keystatic/astro/dist/keystatic-astro-api.js
function makeHandler(_config) {
	return async function keystaticAPIRoute(context) {
		var _config$clientId, _config$clientSecret, _config$secret;
		const { body, headers, status } = await makeGenericAPIRouteHandler({
			..._config,
			clientId: (_config$clientId = _config.clientId) !== null && _config$clientId !== void 0 ? _config$clientId : getSecret("KEYSTATIC_GITHUB_CLIENT_ID"),
			clientSecret: (_config$clientSecret = _config.clientSecret) !== null && _config$clientSecret !== void 0 ? _config$clientSecret : getSecret("KEYSTATIC_GITHUB_CLIENT_SECRET"),
			secret: (_config$secret = _config.secret) !== null && _config$secret !== void 0 ? _config$secret : getSecret("KEYSTATIC_SECRET")
		}, { slugEnvName: "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG" })(context.request);
		return new Response(body, {
			status,
			headers
		});
	};
}
// node_modules/@keystatic/core/dist/index-39d45899.node.js
function validateInteger(validation, value, label) {
	if (value !== null && (typeof value !== "number" || !Number.isInteger(value))) return `${label} must be a whole number`;
	if (validation !== null && validation !== void 0 && validation.isRequired && value === null) return `${label} is required`;
	if (value !== null) {
		if ((validation === null || validation === void 0 ? void 0 : validation.min) !== void 0 && value < validation.min) return `${label} must be at least ${validation.min}`;
		if ((validation === null || validation === void 0 ? void 0 : validation.max) !== void 0 && value > validation.max) return `${label} must be at most ${validation.max}`;
	}
}
function integer({ label, defaultValue, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(IntegerFieldInput, {
				label,
				description,
				validation,
				...props
			});
		},
		defaultValue() {
			return defaultValue !== null && defaultValue !== void 0 ? defaultValue : null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (typeof value === "number") return value;
			throw new FieldDataError("Must be a number");
		},
		validate(value) {
			const message = validateInteger(validation, value, label);
			if (message !== void 0) throw new FieldDataError(message);
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value) {
			return { value: value === null ? void 0 : value };
		}
	});
}
// node_modules/@keystatic/core/dist/keystatic-core.node.js
function config(config) {
	return config;
}
function collection(collection) {
	return collection;
}
function singleton(collection) {
	return collection;
}
function array(element, opts) {
	var _opts$label;
	return {
		kind: "array",
		element,
		label: (_opts$label = opts === null || opts === void 0 ? void 0 : opts.label) !== null && _opts$label !== void 0 ? _opts$label : "Items",
		description: opts === null || opts === void 0 ? void 0 : opts.description,
		itemLabel: opts === null || opts === void 0 ? void 0 : opts.itemLabel,
		asChildTag: opts === null || opts === void 0 ? void 0 : opts.asChildTag,
		slugField: opts === null || opts === void 0 ? void 0 : opts.slugField,
		validation: opts === null || opts === void 0 ? void 0 : opts.validation
	};
}
function select({ label, options, defaultValue, description }) {
	const optionValuesSet = new Set(options.map((x) => x.value));
	if (!optionValuesSet.has(defaultValue)) throw new Error(`A defaultValue of ${defaultValue} was provided to a select field but it does not match the value of one of the options provided`);
	return {
		...basicFormFieldWithSimpleReaderParse({
			label,
			Input(props) {
				return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(SelectFieldInput, {
					label,
					options,
					description,
					...props
				});
			},
			defaultValue() {
				return defaultValue;
			},
			parse(value) {
				if (value === void 0) return defaultValue;
				if (typeof value !== "string") throw new FieldDataError("Must be a string");
				if (!optionValuesSet.has(value)) throw new FieldDataError("Must be a valid option");
				return value;
			},
			validate(value) {
				return value;
			},
			serialize(value) {
				return { value };
			}
		}),
		options
	};
}
function conditional(discriminant, values) {
	return {
		kind: "conditional",
		discriminant,
		values
	};
}
function blocks(blocks, opts) {
	const entries = Object.entries(blocks);
	if (!entries.length) throw new Error("fields.blocks must have at least one entry");
	return {
		...array(conditional(select({
			label: "Kind",
			defaultValue: entries[0][0],
			options: Object.entries(blocks).map(([key, { label }]) => ({
				label,
				value: key
			}))
		}), Object.fromEntries(entries.map(([key, { schema }]) => [key, schema]))), {
			label: opts.label,
			description: opts.description,
			validation: opts.validation,
			itemLabel(props) {
				const block = blocks[props.discriminant];
				if (!block.itemLabel) return block.label;
				return block.itemLabel(props.value);
			}
		}),
		Input: BlocksFieldInput
	};
}
function checkbox({ label, defaultValue = false, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(CheckboxFieldInput, {
				...props,
				label,
				description
			});
		},
		defaultValue() {
			return defaultValue;
		},
		parse(value) {
			if (value === void 0) return defaultValue;
			if (typeof value !== "boolean") throw new FieldDataError("Must be a boolean");
			return value;
		},
		validate(value) {
			return value;
		},
		serialize(value) {
			return { value };
		}
	});
}
function child(options) {
	return {
		kind: "child",
		options: options.kind === "block" ? {
			...options,
			dividers: options.dividers,
			formatting: options.formatting === "inherit" ? {
				blockTypes: "inherit",
				headingLevels: "inherit",
				inlineMarks: "inherit",
				listTypes: "inherit",
				alignment: "inherit",
				softBreaks: "inherit"
			} : options.formatting,
			links: options.links,
			images: options.images,
			tables: options.tables,
			componentBlocks: options.componentBlocks
		} : {
			kind: "inline",
			placeholder: options.placeholder,
			formatting: options.formatting === "inherit" ? {
				inlineMarks: "inherit",
				softBreaks: "inherit"
			} : options.formatting,
			links: options.links
		}
	};
}
function cloudImage({ label, description, validation }) {
	return {
		...object({
			src: text({
				label: "URL",
				validation: { length: { min: validation !== null && validation !== void 0 && validation.isRequired ? 1 : 0 } }
			}),
			alt: text({ label: "Alt text" }),
			height: integer({ label: "Height" }),
			width: integer({ label: "Width" })
		}, {
			label,
			description
		}),
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(CloudImageFieldInput, {
				...props,
				isRequired: validation === null || validation === void 0 ? void 0 : validation.isRequired
			});
		}
	};
}
function validateDate(validation, value, label) {
	if (value !== null && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${label} is not a valid date`;
	if (validation !== null && validation !== void 0 && validation.isRequired && value === null) return `${label} is required`;
	if ((validation !== null && validation !== void 0 && validation.min || validation !== null && validation !== void 0 && validation.max) && value !== null) {
		const date = new Date(value);
		if ((validation === null || validation === void 0 ? void 0 : validation.min) !== void 0) {
			const min = new Date(validation.min);
			if (date < min) return `${label} must be after ${min.toLocaleDateString()}`;
		}
		if ((validation === null || validation === void 0 ? void 0 : validation.max) !== void 0) {
			const max = new Date(validation.max);
			if (date > max) return `${label} must be no later than ${max.toLocaleDateString()}`;
		}
	}
}
function date({ label, defaultValue, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DateFieldInput, {
				validation,
				label,
				description,
				...props
			});
		},
		defaultValue() {
			if (defaultValue === void 0) return null;
			if (typeof defaultValue === "string") return defaultValue;
			const today = /* @__PURE__ */ new Date();
			return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
		},
		parse(value) {
			if (value === void 0) return null;
			if (value instanceof Date) return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return value;
		},
		serialize(value) {
			if (value === null) return { value: void 0 };
			const date = new Date(value);
			date.toISOString = () => value;
			date.toString = () => value;
			return { value: date };
		},
		validate(value) {
			const message = validateDate(validation, value, label);
			if (message !== void 0) throw new FieldDataError(message);
			assertRequired(value, validation, label);
			return value;
		}
	});
}
function validateDatetime(validation, value, label) {
	if (value !== null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return `${label} is not a valid datetime`;
	if (validation !== null && validation !== void 0 && validation.isRequired && value === null) return `${label} is required`;
	if ((validation !== null && validation !== void 0 && validation.min || validation !== null && validation !== void 0 && validation.max) && value !== null) {
		const datetime = new Date(value);
		if ((validation === null || validation === void 0 ? void 0 : validation.min) !== void 0) {
			const min = new Date(validation.min);
			if (datetime < min) return `${label} must be after ${min.toISOString()}`;
		}
		if ((validation === null || validation === void 0 ? void 0 : validation.max) !== void 0) {
			const max = new Date(validation.max);
			if (datetime > max) return `${label} must be no later than ${max.toISOString()}`;
		}
	}
}
function datetime({ label, defaultValue, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(DatetimeFieldInput, {
				validation,
				label,
				description,
				...props
			});
		},
		defaultValue() {
			if (defaultValue === void 0) return null;
			if (typeof defaultValue === "string") return defaultValue;
			if (defaultValue.kind === "now") {
				const now = /* @__PURE__ */ new Date();
				return (/* @__PURE__ */ new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1e3)).toISOString().slice(0, -8);
			}
			return null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (value instanceof Date) return value.toISOString().slice(0, -8);
			if (typeof value !== "string") throw new FieldDataError("Must be a string or date");
			return value;
		},
		serialize(value) {
			if (value === null) return { value: void 0 };
			const date = /* @__PURE__ */ new Date(value + "Z");
			date.toJSON = () => date.toISOString().slice(0, -8);
			date.toString = () => date.toISOString().slice(0, -8);
			return { value: date };
		},
		validate(value) {
			const message = validateDatetime(validation, value, label);
			if (message !== void 0) throw new FieldDataError(message);
			assertRequired(value, validation, label);
			return value;
		}
	});
}
function empty() {
	return basicFormFieldWithSimpleReaderParse({
		Input() {
			return null;
		},
		defaultValue() {
			return null;
		},
		parse() {
			return null;
		},
		serialize() {
			return { value: void 0 };
		},
		validate(value) {
			return value;
		},
		label: "Empty"
	});
}
/**
* @deprecated `emptyDocument` has been replaced with the `emptyContent` field
*/
function emptyDocument() {
	return {
		kind: "form",
		formKind: "content",
		Input() {
			return null;
		},
		defaultValue() {
			return null;
		},
		parse() {
			return null;
		},
		contentExtension: ".mdoc",
		serialize() {
			return {
				value: void 0,
				content: /* @__PURE__ */ new Uint8Array(),
				external: /* @__PURE__ */ new Map(),
				other: /* @__PURE__ */ new Map()
			};
		},
		validate(value) {
			return value;
		},
		reader: { parse() {
			return null;
		} }
	};
}
function emptyContent(opts) {
	return {
		kind: "form",
		formKind: "content",
		Input() {
			return null;
		},
		defaultValue() {
			return null;
		},
		parse() {
			return null;
		},
		contentExtension: `.${opts.extension}`,
		serialize() {
			return {
				value: void 0,
				content: /* @__PURE__ */ new Uint8Array(),
				external: /* @__PURE__ */ new Map(),
				other: /* @__PURE__ */ new Map()
			};
		},
		validate(value) {
			return value;
		},
		reader: { parse() {
			return null;
		} }
	};
}
function file({ label, directory, validation, description, publicPath, transformFilename }) {
	return {
		kind: "form",
		formKind: "asset",
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(FileFieldInput, {
				label,
				description,
				validation,
				transformFilename,
				...props
			});
		},
		defaultValue() {
			return null;
		},
		filename(value, args) {
			if (typeof value === "string") return value.slice(getSrcPrefix(publicPath, args.slug).length);
		},
		parse(value, args) {
			var _value$match$, _value$match;
			if (value === void 0) return null;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			if (args.asset === void 0) return null;
			return {
				data: args.asset,
				filename: value.slice(getSrcPrefix(publicPath, args.slug).length),
				extension: (_value$match$ = (_value$match = value.match(/\.([^.]+$)/)) === null || _value$match === void 0 ? void 0 : _value$match[1]) !== null && _value$match$ !== void 0 ? _value$match$ : ""
			};
		},
		validate(value) {
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value, args) {
			if (value === null) return {
				value: void 0,
				asset: void 0
			};
			const filename = args.suggestedFilenamePrefix ? args.suggestedFilenamePrefix + "." + value.extension : value.filename;
			return {
				value: `${getSrcPrefix(publicPath, args.slug)}${filename}`,
				asset: {
					filename,
					content: value.data
				}
			};
		},
		directory: directory ? fixPath(directory) : void 0,
		reader: { parse(value) {
			if (typeof value !== "string" && value !== void 0) throw new FieldDataError("Must be a string");
			const val = value === void 0 ? null : value;
			assertRequired(val, validation, label);
			return val;
		} }
	};
}
function image({ label, directory, validation, description, publicPath, transformFilename }) {
	return {
		kind: "form",
		formKind: "asset",
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(ImageFieldInput, {
				label,
				description,
				validation,
				transformFilename,
				...props
			});
		},
		defaultValue() {
			return null;
		},
		filename(value, args) {
			if (typeof value === "string") return value.slice(getSrcPrefix(publicPath, args.slug).length);
		},
		parse(value, args) {
			var _value$match$, _value$match;
			if (value === void 0) return null;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			if (args.asset === void 0) return null;
			return {
				data: args.asset,
				filename: value.slice(getSrcPrefix(publicPath, args.slug).length),
				extension: (_value$match$ = (_value$match = value.match(/\.([^.]+$)/)) === null || _value$match === void 0 ? void 0 : _value$match[1]) !== null && _value$match$ !== void 0 ? _value$match$ : ""
			};
		},
		validate(value) {
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value, args) {
			if (value === null) return {
				value: void 0,
				asset: void 0
			};
			const filename = args.suggestedFilenamePrefix ? args.suggestedFilenamePrefix + "." + value.extension : value.filename;
			return {
				value: `${getSrcPrefix(publicPath, args.slug)}${filename}`,
				asset: {
					filename,
					content: value.data
				}
			};
		},
		directory: directory ? fixPath(directory) : void 0,
		reader: { parse(value) {
			if (typeof value !== "string" && value !== void 0) throw new FieldDataError("Must be a string");
			const val = value === void 0 ? null : value;
			assertRequired(val, validation, label);
			return val;
		} }
	};
}
function pluralize(count, options) {
	const { singular, plural = singular + "s", inclusive = true } = options;
	const variant = count === 1 ? singular : plural;
	return inclusive ? `${count} ${variant}` : variant;
}
function validateMultiRelationshipLength(validation, value) {
	var _validation$length$mi, _validation$length, _validation$length$ma, _validation$length2;
	const minLength = (_validation$length$mi = validation === null || validation === void 0 || (_validation$length = validation.length) === null || _validation$length === void 0 ? void 0 : _validation$length.min) !== null && _validation$length$mi !== void 0 ? _validation$length$mi : 0;
	if (value.length < minLength) return `Must have at least ${pluralize(minLength, { singular: "item" })}.`;
	const maxLength = (_validation$length$ma = validation === null || validation === void 0 || (_validation$length2 = validation.length) === null || _validation$length2 === void 0 ? void 0 : _validation$length2.max) !== null && _validation$length$ma !== void 0 ? _validation$length$ma : 1e400;
	if (value.length > maxLength) return `Must have at most ${pluralize(maxLength, { singular: "item" })}.`;
}
function multiRelationship({ label, collection, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(MultiRelationshipInput, {
				label,
				collection,
				description,
				validation,
				...props
			});
		},
		defaultValue() {
			return [];
		},
		parse(value) {
			if (value === void 0) return [];
			if (!Array.isArray(value) || !value.every(isString)) throw new FieldDataError("Must be an array of strings");
			return value;
		},
		validate(value) {
			const error = validateMultiRelationshipLength(validation, value);
			if (error) throw new FieldDataError(error);
			return value;
		},
		serialize(value) {
			return { value };
		}
	});
}
function multiselect({ label, options, defaultValue = [], description }) {
	const valuesToOption = new Map(options.map((x) => [x.value, x]));
	return {
		...basicFormFieldWithSimpleReaderParse({
			label,
			Input(props) {
				return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(MultiselectFieldInput, {
					label,
					description,
					options,
					...props
				});
			},
			defaultValue() {
				return defaultValue;
			},
			parse(value) {
				if (value === void 0) return [];
				if (!Array.isArray(value)) throw new FieldDataError("Must be an array of options");
				if (!value.every((x) => typeof x === "string" && valuesToOption.has(x))) throw new FieldDataError(`Must be an array with one of ${options.map((x) => x.value).join(", ")}`);
				return value;
			},
			validate(value) {
				return value;
			},
			serialize(value) {
				return { value };
			}
		}),
		options
	};
}
function validateNumber(validation, value, step, label) {
	if (value !== null && typeof value !== "number") return `${label} must be a number`;
	if (validation !== null && validation !== void 0 && validation.isRequired && value === null) return `${label} is required`;
	if (value !== null) {
		if ((validation === null || validation === void 0 ? void 0 : validation.min) !== void 0 && value < validation.min) return `${label} must be at least ${validation.min}`;
		if ((validation === null || validation === void 0 ? void 0 : validation.max) !== void 0 && value > validation.max) return `${label} must be at most ${validation.max}`;
		if (step !== void 0 && (validation === null || validation === void 0 ? void 0 : validation.validateStep) !== void 0 && !isAtStep(value, step)) return `${label} must be a multiple of ${step}`;
	}
}
function decimalPlaces(value) {
	const stringified = value.toString();
	const indexOfDecimal = stringified.indexOf(".");
	if (indexOfDecimal === -1) {
		const indexOfE = stringified.indexOf("e-");
		return indexOfE === -1 ? 0 : parseInt(stringified.slice(indexOfE + 2));
	}
	return stringified.length - indexOfDecimal - 1;
}
function isAtStep(value, step) {
	const dc = Math.max(decimalPlaces(step), decimalPlaces(value));
	const base = Math.pow(10, dc);
	return value * base % (step * base) === 0;
}
function number({ label, defaultValue, step, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(NumberFieldInput, {
				label,
				description,
				validation,
				step,
				...props
			});
		},
		defaultValue() {
			return defaultValue !== null && defaultValue !== void 0 ? defaultValue : null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (typeof value === "number") return value;
			throw new FieldDataError("Must be a number");
		},
		validate(value) {
			const message = validateNumber(validation, value, step, label);
			if (message !== void 0) throw new FieldDataError(message);
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value) {
			return { value: value === null ? void 0 : value };
		}
	});
}
function pathReference({ label, pattern, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(PathReferenceInput, {
				label,
				pattern,
				description,
				validation,
				...props
			});
		},
		defaultValue() {
			return null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return value;
		},
		validate(value) {
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value) {
			return { value: value === null ? void 0 : value };
		}
	});
}
function relationship({ label, collection, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(RelationshipInput, {
				label,
				collection,
				description,
				validation,
				...props
			});
		},
		defaultValue() {
			return null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return value;
		},
		validate(value) {
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value) {
			return { value: value === null ? void 0 : value };
		}
	});
}
function parseSlugFieldAsNormalField(value) {
	if (value === void 0) return {
		name: "",
		slug: ""
	};
	if (typeof value !== "object") throw new FieldDataError("Must be an object");
	if (Object.keys(value).length !== 2) throw new FieldDataError("Unexpected keys");
	if (!("name" in value) || !("slug" in value)) throw new FieldDataError("Missing name or slug");
	if (typeof value.name !== "string") throw new FieldDataError("name must be a string");
	if (typeof value.slug !== "string") throw new FieldDataError("slug must be a string");
	return {
		name: value.name,
		slug: value.slug
	};
}
function parseAsSlugField(value, slug) {
	if (value === void 0) return {
		name: "",
		slug
	};
	if (typeof value !== "string") throw new FieldDataError("Must be a string");
	return {
		name: value,
		slug
	};
}
function slug(_args) {
	var _args$name$validation, _args$name$validation2, _args$name$validation3, _args$name$validation4, _args$name$validation5, _args$slug;
	const args = {
		..._args,
		name: {
			..._args.name,
			validation: {
				pattern: (_args$name$validation = _args.name.validation) === null || _args$name$validation === void 0 ? void 0 : _args$name$validation.pattern,
				length: {
					min: Math.max((_args$name$validation2 = _args.name.validation) !== null && _args$name$validation2 !== void 0 && _args$name$validation2.isRequired ? 1 : 0, (_args$name$validation3 = (_args$name$validation4 = _args.name.validation) === null || _args$name$validation4 === void 0 || (_args$name$validation4 = _args$name$validation4.length) === null || _args$name$validation4 === void 0 ? void 0 : _args$name$validation4.min) !== null && _args$name$validation3 !== void 0 ? _args$name$validation3 : 0),
					max: (_args$name$validation5 = _args.name.validation) === null || _args$name$validation5 === void 0 || (_args$name$validation5 = _args$name$validation5.length) === null || _args$name$validation5 === void 0 ? void 0 : _args$name$validation5.max
				}
			}
		}
	};
	const naiveGenerateSlug = ((_args$slug = args.slug) === null || _args$slug === void 0 ? void 0 : _args$slug.generate) || slugify;
	let _defaultValue;
	function defaultValue() {
		if (!_defaultValue) {
			var _args$name$defaultVal, _args$name$defaultVal2;
			_defaultValue = {
				name: (_args$name$defaultVal = args.name.defaultValue) !== null && _args$name$defaultVal !== void 0 ? _args$name$defaultVal : "",
				slug: naiveGenerateSlug((_args$name$defaultVal2 = args.name.defaultValue) !== null && _args$name$defaultVal2 !== void 0 ? _args$name$defaultVal2 : "")
			};
		}
		return _defaultValue;
	}
	function validate(value, { slugField } = { slugField: void 0 }) {
		var _args$name$validation6, _args$name$validation7, _args$name$validation8, _args$name$validation9, _args$name$validation0, _args$slug$validation, _args$slug2, _args$slug$validation2, _args$slug3, _args$slug$label, _args$slug4, _args$slug5;
		const nameMessage = validateText(value.name, (_args$name$validation6 = (_args$name$validation7 = args.name.validation) === null || _args$name$validation7 === void 0 || (_args$name$validation7 = _args$name$validation7.length) === null || _args$name$validation7 === void 0 ? void 0 : _args$name$validation7.min) !== null && _args$name$validation6 !== void 0 ? _args$name$validation6 : 0, (_args$name$validation8 = (_args$name$validation9 = args.name.validation) === null || _args$name$validation9 === void 0 || (_args$name$validation9 = _args$name$validation9.length) === null || _args$name$validation9 === void 0 ? void 0 : _args$name$validation9.max) !== null && _args$name$validation8 !== void 0 ? _args$name$validation8 : 1e400, args.name.label, void 0, (_args$name$validation0 = args.name.validation) === null || _args$name$validation0 === void 0 ? void 0 : _args$name$validation0.pattern);
		if (nameMessage !== void 0) throw new FieldDataError(nameMessage);
		const slugMessage = validateText(value.slug, (_args$slug$validation = (_args$slug2 = args.slug) === null || _args$slug2 === void 0 || (_args$slug2 = _args$slug2.validation) === null || _args$slug2 === void 0 || (_args$slug2 = _args$slug2.length) === null || _args$slug2 === void 0 ? void 0 : _args$slug2.min) !== null && _args$slug$validation !== void 0 ? _args$slug$validation : 1, (_args$slug$validation2 = (_args$slug3 = args.slug) === null || _args$slug3 === void 0 || (_args$slug3 = _args$slug3.validation) === null || _args$slug3 === void 0 || (_args$slug3 = _args$slug3.length) === null || _args$slug3 === void 0 ? void 0 : _args$slug3.max) !== null && _args$slug$validation2 !== void 0 ? _args$slug$validation2 : 1e400, (_args$slug$label = (_args$slug4 = args.slug) === null || _args$slug4 === void 0 ? void 0 : _args$slug4.label) !== null && _args$slug$label !== void 0 ? _args$slug$label : "Slug", slugField ? slugField : {
			slugs: emptySet,
			glob: "*"
		}, (_args$slug5 = args.slug) === null || _args$slug5 === void 0 || (_args$slug5 = _args$slug5.validation) === null || _args$slug5 === void 0 ? void 0 : _args$slug5.pattern);
		if (slugMessage !== void 0) throw new FieldDataError(slugMessage);
		return value;
	}
	const emptySet = /* @__PURE__ */ new Set();
	return {
		kind: "form",
		formKind: "slug",
		label: args.name.label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(SlugFieldInput, {
				args,
				naiveGenerateSlug,
				defaultValue: defaultValue(),
				...props
			});
		},
		defaultValue,
		parse(value, args) {
			if ((args === null || args === void 0 ? void 0 : args.slug) !== void 0) return parseAsSlugField(value, args.slug);
			return parseSlugFieldAsNormalField(value);
		},
		validate,
		serialize(value) {
			return { value };
		},
		serializeWithSlug(value) {
			return {
				value: value.name,
				slug: value.slug
			};
		},
		reader: {
			parse(value) {
				return validate(parseSlugFieldAsNormalField(value));
			},
			parseWithSlug(value, args) {
				return validate(parseAsSlugField(value, args.slug), { slugField: {
					glob: args.glob,
					slugs: emptySet
				} }).name;
			}
		}
	};
}
function isValidURL(url) {
	return url === (0, import_dist$1.sanitizeUrl)(url);
}
function validateUrl(validation, value, label) {
	if (value !== null && (typeof value !== "string" || !isValidURL(value))) return `${label} is not a valid URL`;
	if (validation !== null && validation !== void 0 && validation.isRequired && value === null) return `${label} is required`;
}
function url({ label, defaultValue, validation, description }) {
	return basicFormFieldWithSimpleReaderParse({
		label,
		Input(props) {
			return /*#__PURE__*/ (0, import_jsx_runtime.jsx)(UrlFieldInput, {
				label,
				description,
				validation,
				...props
			});
		},
		defaultValue() {
			return defaultValue || null;
		},
		parse(value) {
			if (value === void 0) return null;
			if (typeof value !== "string") throw new FieldDataError("Must be a string");
			return value === "" ? null : value;
		},
		validate(value) {
			const message = validateUrl(validation, value, label);
			if (message !== void 0) throw new FieldDataError(message);
			assertRequired(value, validation, label);
			return value;
		},
		serialize(value) {
			return { value: value === null ? void 0 : value };
		}
	});
}
function ignored() {
	return {
		kind: "form",
		Input() {
			return null;
		},
		defaultValue() {
			return { value: void 0 };
		},
		parse(value) {
			return { value };
		},
		serialize(value) {
			return value;
		},
		validate(value) {
			return value;
		},
		label: "Ignored",
		reader: { parse(value) {
			return value;
		} }
	};
}
var index = /*#__PURE__*/ Object.freeze({
	__proto__: null,
	array,
	blocks,
	checkbox,
	child,
	cloudImage,
	conditional,
	date,
	datetime,
	document,
	empty,
	emptyDocument,
	emptyContent,
	file,
	image,
	integer,
	multiRelationship,
	multiselect,
	number,
	object,
	pathReference,
	relationship,
	select,
	slug,
	text,
	url,
	ignored,
	mdx,
	markdoc
});
// keystatic.config.ts
var keystatic_config_default = config({
	storage: {
		kind: "github",
		repo: "haileyd05/haileyd.github.io"
	},
	ui: { brand: { name: "Hailey D. Portfolio" } },
	singletons: { homepage: singleton({
		label: "Homepage",
		path: "src/content/homepage",
		schema: {
			eyebrow: index.text({
				label: "Eyebrow",
				defaultValue: "Hailey D. · 2027, USA",
				validation: { isRequired: true }
			}),
			heroTitleMain: index.text({
				label: "Hero Title (Main)",
				defaultValue: "Speech-Language Pathology,",
				validation: { isRequired: true }
			}),
			heroTitleAccent: index.text({
				label: "Hero Title (Italic Olive Accent)",
				defaultValue: "Clinical Practice & Human Communication.",
				validation: { isRequired: true }
			}),
			heroQuote: index.text({
				label: "Hero Floating Quote",
				defaultValue: "Communication is connection. Connection is everything.",
				validation: { isRequired: true }
			}),
			introText: index.text({
				label: "Intro Text",
				multiline: true,
				validation: { isRequired: true }
			}),
			portraitImage: index.image({
				label: "Portrait Image",
				directory: "public/images/profile",
				publicPath: "/images/profile/"
			}),
			portraitAlt: index.text({
				label: "Portrait Alt Text",
				defaultValue: "Portrait of Hailey D."
			}),
			resumePdf: index.file({
				label: "Resume PDF",
				directory: "public/resume",
				publicPath: "/resume/"
			}),
			contactEmail: index.text({
				label: "Contact Email",
				defaultValue: "hailey@haileyd.com",
				validation: { isRequired: true }
			})
		}
	}) },
	collections: {
		education: collection({
			label: "Education",
			path: "src/content/education/*",
			slugField: "degree",
			columns: [
				"degree",
				"institution",
				"period",
				"order"
			],
			schema: {
				degree: index.slug({ name: {
					label: "Degree",
					validation: { isRequired: true }
				} }),
				institution: index.text({
					label: "Institution",
					validation: { isRequired: true }
				}),
				location: index.text({
					label: "Location",
					validation: { isRequired: true }
				}),
				period: index.text({
					label: "Period",
					validation: { isRequired: true }
				}),
				highlights: index.array(index.text({ label: "Highlight" }), {
					label: "Highlights",
					itemLabel: (props) => props.value || "Highlight"
				}),
				order: index.integer({
					label: "Order",
					defaultValue: 1,
					validation: { isRequired: true }
				})
			}
		}),
		showcase: collection({
			label: "Work & Projects",
			path: "src/content/showcase/*",
			slugField: "title",
			columns: [
				"title",
				"category",
				"period",
				"order"
			],
			schema: {
				title: index.slug({ name: {
					label: "Title",
					validation: { isRequired: true }
				} }),
				category: index.select({
					label: "Category",
					options: [{
						label: "Work",
						value: "work"
					}, {
						label: "Projects",
						value: "projects"
					}],
					defaultValue: "work"
				}),
				role: index.text({
					label: "Role",
					validation: { isRequired: true }
				}),
				period: index.text({
					label: "Period",
					validation: { isRequired: true }
				}),
				summary: index.text({
					label: "Summary",
					multiline: true,
					validation: { isRequired: true }
				}),
				tags: index.array(index.text({ label: "Tag" }), {
					label: "Tags",
					itemLabel: (props) => props.value || "Tag"
				}),
				order: index.integer({
					label: "Order",
					defaultValue: 1,
					validation: { isRequired: true }
				})
			}
		}),
		journal: collection({
			label: "Learning Journal",
			path: "src/content/journal/*",
			slugField: "title",
			format: { contentField: "content" },
			columns: [
				"title",
				"tag",
				"publishedAt"
			],
			schema: {
				title: index.slug({ name: {
					label: "Title",
					validation: { isRequired: true }
				} }),
				publishedAt: index.date({
					label: "Published At",
					validation: { isRequired: true }
				}),
				tag: index.text({
					label: "Tag",
					validation: { isRequired: true }
				}),
				excerpt: index.text({
					label: "Excerpt",
					multiline: true,
					validation: { isRequired: true }
				}),
				coverImage: index.image({
					label: "Cover Image",
					directory: "public/images/journal",
					publicPath: "/images/journal/"
				}),
				content: index.markdoc({ label: "Content" })
			}
		})
	}
});
// node_modules/@keystatic/astro/internal/keystatic-api.js
var keystatic_api_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	all: () => all,
	prerender: () => false
});
var all = makeHandler({ config: keystatic_config_default });
var ALL = all;
// \0virtual:astro:page:node_modules/@keystatic/astro/internal/keystatic-api@_@js
var page = () => keystatic_api_exports;
export { page };
