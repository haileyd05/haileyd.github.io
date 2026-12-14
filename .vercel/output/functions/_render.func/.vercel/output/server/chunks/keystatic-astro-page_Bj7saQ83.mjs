import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import "./compiler_Bbhn4fCH.mjs";
import { r as renderComponent, u as renderTemplate } from "./server_B5YS2Pac.mjs";
import { K as AstroError, h as InvalidComponentArgs } from "./errors-data_Bu7LYtXB.mjs";
// node_modules/@astrojs/runtime/dist/internal/server/astro-component.js
function baseCreateComponent(cb, moduleId, propagation) {
	const name = moduleId?.split("/").pop()?.replace(".astro", "") ?? "";
	const fn = function(result, props, slots) {
		if (arguments.length !== 3 || !result || typeof result !== "object") throw new AstroError({
			...InvalidComponentArgs,
			message: InvalidComponentArgs.message(name)
		});
		return cb(result, props, slots);
	};
	Object.defineProperty(fn, "name", {
		value: name,
		writable: false
	});
	fn.isAstroComponentFactory = true;
	fn.moduleId = moduleId;
	fn.propagation = propagation;
	return fn;
}
function createComponentWithOptions(opts) {
	return baseCreateComponent(opts.factory, opts.moduleId, opts.propagation);
}
function createComponent(arg1, moduleId, propagation) {
	if (typeof arg1 === "function") return baseCreateComponent(arg1, moduleId, propagation);
	else return createComponentWithOptions(arg1);
}
// node_modules/@keystatic/astro/internal/keystatic-astro-page.astro
var keystatic_astro_page_exports = /* @__PURE__ */ __exportAll({
	default: () => $$KeystaticAstroPage,
	file: () => $$file,
	prerender: () => false,
	url: () => void 0
});
var $$KeystaticAstroPage = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Keystatic", null, {
		"client:only": "react",
		"client:component-hydration": "only",
		"client:component-path": "/node_modules/@keystatic/astro/internal/keystatic-page.js",
		"client:component-export": "Keystatic"
	})}`;
}, "/node_modules/@keystatic/astro/internal/keystatic-astro-page.astro", void 0);
var $$file = "C:/Users/Lenovo/Documents/Proj_HD05/slp-site/node_modules/@keystatic/astro/internal/keystatic-astro-page.astro";
// \0virtual:astro:page:node_modules/@keystatic/astro/internal/keystatic-astro-page@_@astro
var page = () => keystatic_astro_page_exports;
export { page };
