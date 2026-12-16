var e = {
	title: "Toolbox layout",
	description: "Drag the toolbox's + button anywhere on the screen; it springs into place and the buttons open towards the middle of the screen. Picking a corner here moves it back to that corner.",
	corner: "Corner",
	corners: {
		"bottom-right": "Bottom right",
		"bottom-left": "Bottom left",
		"top-right": "Top right",
		"top-left": "Top left"
	},
	orderHint: "Button order, counted from the toggler outwards. Changes apply at once.",
	groups: {
		group1: "Column",
		group2: "Row"
	},
	actions: {
		up: "Move towards the toggler",
		down: "Move away from the toggler",
		switch: "Move to the other row"
	},
	reset: "Reset order"
}, t = {
	title: "工具盒布局",
	description: "按住工具盒的 + 按钮可以拖到屏幕任意位置，按钮总是朝屏幕中间展开。在这里选一个角落，会把它放回那个角落。",
	corner: "角落",
	corners: {
		"bottom-right": "右下角",
		"bottom-left": "左下角",
		"top-right": "右上角",
		"top-left": "左上角"
	},
	orderHint: "按钮顺序，从靠近开关的一端算起，改动立即生效。",
	groups: {
		group1: "竖排",
		group2: "横排"
	},
	actions: {
		up: "移向开关",
		down: "移离开关",
		switch: "移到另一排"
	},
	reset: "恢复默认顺序"
}, n = {
	title: "工具盒佈局",
	description: "按住工具盒的 + 按鈕可以拖到螢幕任意位置，按鈕總是朝螢幕中間展開。在這裡選一個角落，會把它放回那個角落。",
	corner: "角落",
	corners: {
		"bottom-right": "右下角",
		"bottom-left": "左下角",
		"top-right": "右上角",
		"top-left": "左上角"
	},
	orderHint: "按鈕順序，從靠近開關的一端算起，改動立即生效。",
	groups: {
		group1: "直排",
		group2: "橫排"
	},
	actions: {
		up: "移向開關",
		down: "移離開關",
		switch: "移到另一排"
	},
	reset: "恢復預設順序"
}, r = {
	stiffness: 600,
	damping: 22
}, i = {
	stiffness: 260,
	damping: 12
};
function a(e, t, n, r) {
	let i = e.v + (r.stiffness * (t - e.x) - r.damping * e.v) * n;
	return {
		x: e.x + i * n,
		v: i
	};
}
function o(e, t) {
	return Math.abs(e.x - t) < .5 && Math.abs(e.v) < 20;
}
function s(e, t, n, r) {
	return `${t < r / 2 ? "top" : "bottom"}-${e < n / 2 ? "left" : "right"}`;
}
function c(e, t) {
	let n = Math.min(Math.hypot(e, t) / 4e3, .28);
	if (n < .01) return "";
	let r = Math.atan2(t, e);
	return `rotate(${r}rad) scale(${1 + n}, ${1 - n * .6}) rotate(${-r}rad)`;
}
function l(e, t = .7, n = 40) {
	let r = 1 / 600, i = [], o = {
		x: 0,
		v: 0
	}, s = 0;
	for (let c = 0; c <= n; c++) {
		let l = t * c / n;
		for (; s < l;) o = a(o, 1, r, e), s += r;
		i.push(String(Math.round((c === n ? 1 : o.x) * 1e3) / 1e3));
	}
	return `linear(${i.join(", ")})`;
}
function u(e, t, n, r) {
	let i = new Set(e.map((e) => e.id)), a = [...e, ...t.filter((e) => !i.has(e.id))].map((e) => ({ ...e })), o = a.findIndex((e) => e.id === n);
	if (o < 0) return a;
	let s = a[o];
	if (r.group && r.group !== s.group) return a.splice(o, 1), s.group = r.group, a.push(s), a;
	if (!r.delta) return a;
	let c = new Set(t.map((e) => e.id)), l = a.map((e, t) => ({
		p: e,
		i: t
	})).filter(({ p: e }) => e.group === s.group && (c.has(e.id) || e.id === n)), u = l[l.findIndex(({ p: e }) => e.id === n) + Math.sign(r.delta)];
	return u ? (a.splice(o, 1), a.splice(u.i, 0, s), a) : a;
}
//#endregion
//#region src/index.ts
var d = "toolboxPlus", f = [
	"bottom-right",
	"bottom-left",
	"top-right",
	"top-left"
], p = 32, m = 8, h = 2500, g = 80, _ = 5, v = {
	name: "toolbox-plus",
	inject: [
		"toolbox",
		"preferences",
		"i18n"
	],
	apply(v) {
		let y = v.toolbox;
		v.i18n.define(d, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		});
		let b = v.preferences.define(d, {
			schema: v.Schema.object({
				corner: v.Schema.union(f).default("bottom-right"),
				offsetX: v.Schema.natural().default(p),
				offsetY: v.Schema.natural().default(p),
				order: v.Schema.array(v.Schema.object({
					id: v.Schema.string().required(),
					group: v.Schema.union(["group1", "group2"]).required()
				})).default([])
			}),
			form: {
				category: "general",
				index: -69,
				title: ".title",
				description: ".description",
				fields: [{
					key: "corner",
					type: "select",
					label: ".corner",
					optionLabels: Object.fromEntries(f.map((e) => [e, `.corners.${e}`]))
				}]
			}
		}), x = [];
		function S(e) {
			for (let e of x) e();
			let t = {
				group1: 0,
				group2: 0
			};
			x = e.map(({ id: e, group: n }) => y.arrange(e, {
				group: n,
				index: -1e6 + t[n]++
			}));
		}
		v.effect(() => () => {
			for (let e of x) e();
		});
		let C = matchMedia("(prefers-reduced-motion: reduce)"), w = l(i), T, E, D = b.get("corner"), O = {
			x: b.get("offsetX"),
			y: b.get("offsetY")
		};
		function k(e) {
			e.dataset.tbpCorner = D, e.style.setProperty("--tbp-x", `${O.x}px`), e.style.setProperty("--tbp-y", `${O.y}px`);
		}
		let A, j = 0, M = 0;
		function N() {
			let e = T.style.translate;
			T.style.translate = "";
			let t = E.getBoundingClientRect();
			return T.style.translate = e, {
				x: t.left,
				y: t.top
			};
		}
		function P() {
			if (!A) return;
			let e = N();
			T.style.translate = `${A.x.x - e.x}px ${A.y.x - e.y}px`, E.style.transform = c(A.x.v, A.y.v);
		}
		function F(e) {
			if (j = 0, !A) return;
			let t = Math.min((e - M) / 1e3, 1 / 30);
			M = e;
			for (let e = 0; e < 4; e++) A.x = a(A.x, A.target.x, t / 4, A.spring), A.y = a(A.y, A.target.y, t / 4, A.spring);
			if (A.spring === i && o(A.x, A.target.x) && o(A.y, A.target.y)) {
				L();
				return;
			}
			P(), j = requestAnimationFrame(F);
		}
		function I() {
			j ||= (M = performance.now(), requestAnimationFrame(F));
		}
		function L() {
			cancelAnimationFrame(j), j = 0, A = void 0, T.style.translate = "", E.style.transform = "", T.classList.remove("tbp-is-moving");
		}
		function R(e, t) {
			let n = [...T.querySelectorAll(".ipe-toolbox__item")], r = E.getBoundingClientRect(), a = new Map(n.map((e) => [e, z(e, r)])), o = A ?? {
				x: {
					x: r.left,
					v: 0
				},
				y: {
					x: r.top,
					v: 0
				}
			};
			if (D = e, O = t, k(T), b.get("corner") !== e && b.set("corner", e), b.get("offsetX") !== t.x && b.set("offsetX", t.x), b.get("offsetY") !== t.y && b.set("offsetY", t.y), C.matches) return L();
			let s = N();
			A = {
				x: o.x,
				y: o.y,
				target: s,
				spring: i
			}, T.classList.add("tbp-is-moving"), P();
			let c = E.getBoundingClientRect();
			for (let e of n) {
				let t = a.get(e), n = z(e, c), r = t.x - n.x, i = t.y - n.y;
				Math.abs(r) < 1 && Math.abs(i) < 1 || e.animate([{ translate: `${r}px ${i}px` }, { translate: "0 0" }], {
					duration: 700,
					easing: w
				});
			}
			I();
		}
		function z(e, t) {
			let n = e.getBoundingClientRect();
			return {
				x: n.left - t.left,
				y: n.top - t.top
			};
		}
		let B, V = !1;
		function H(e) {
			if (e.button !== 0 || !E?.contains(e.target)) return;
			let t = E.getBoundingClientRect();
			B = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				grabX: e.clientX - t.left,
				grabY: e.clientY - t.top,
				dragging: !1,
				target: {
					x: t.left,
					y: t.top
				},
				trail: []
			};
		}
		function U(e) {
			if (!(!B || e.pointerId !== B.id)) {
				if (!B.dragging) {
					if (Math.hypot(e.clientX - B.x, e.clientY - B.y) < _) return;
					B.dragging = !0, E.setPointerCapture(e.pointerId);
					let t = E.getBoundingClientRect();
					A = {
						x: A?.x ?? {
							x: t.left,
							v: 0
						},
						y: A?.y ?? {
							x: t.top,
							v: 0
						},
						target: {
							x: t.left,
							y: t.top
						},
						spring: r
					}, A.spring = r, T.classList.add("tbp-is-moving", "tbp-is-dragging");
				}
				for (B.target = {
					x: e.clientX - B.grabX,
					y: e.clientY - B.grabY
				}, A.target = B.target, B.trail.push({
					t: e.timeStamp,
					x: e.clientX,
					y: e.clientY
				}); B.trail.length > 2 && e.timeStamp - B.trail[0].t > g;) B.trail.shift();
				C.matches ? (A.x = {
					x: A.target.x,
					v: 0
				}, A.y = {
					x: A.target.y,
					v: 0
				}, P()) : I();
			}
		}
		function W(e) {
			if (!B || e.pointerId !== B.id) return;
			let t = B;
			if (G = t.trail, B = void 0, T.classList.remove("tbp-is-dragging"), !t.dragging) return;
			V = !0;
			let n = E.getBoundingClientRect(), r = K(e.timeStamp), i, a;
			if (r && Math.hypot(r.vx, r.vy) >= h) {
				let e = Math.hypot(r.vx, r.vy), t = Math.abs(r.vx) > e * .35 ? r.vx > 0 : n.left + n.width / 2 > innerWidth / 2, o = Math.abs(r.vy) > e * .35 ? r.vy > 0 : n.top + n.height / 2 > innerHeight / 2;
				i = t ? innerWidth - n.width - m : m, a = o ? innerHeight - n.height - m : m;
			} else i = q(t.target.x, m, innerWidth - n.width - m), a = q(t.target.y, m, innerHeight - n.height - m);
			let o = s(i + n.width / 2, a + n.height / 2, innerWidth, innerHeight), c = o.endsWith("left"), l = o.startsWith("top");
			R(o, {
				x: Math.round(c ? i : innerWidth - i - n.width),
				y: Math.round(l ? a : innerHeight - a - n.height)
			});
		}
		let G = [];
		function K(e) {
			let t = G.filter((t) => e - t.t <= g);
			if (t.length < 2) return;
			let n = t[0], r = t.at(-1), i = (r.t - n.t) / 1e3;
			if (!(i <= 0)) return {
				vx: (r.x - n.x) / i,
				vy: (r.y - n.y) / i
			};
		}
		function q(e, t, n) {
			return Math.min(Math.max(e, t), Math.max(t, n));
		}
		function J(e) {
			V && (V = !1, e.stopPropagation(), e.preventDefault());
		}
		function Y(e) {
			T = e, E = e.querySelector(".ipe-toolbox__toggler") ?? void 0, E && (k(e), e.addEventListener("pointerdown", H), e.addEventListener("click", J, !0), addEventListener("pointermove", U), addEventListener("pointerup", W), addEventListener("pointercancel", W));
		}
		v.effect(() => {
			let e = requestAnimationFrame(() => y.container && Y(y.container));
			return () => {
				cancelAnimationFrame(e), T && (L(), delete T.dataset.tbpCorner, T.style.removeProperty("--tbp-x"), T.style.removeProperty("--tbp-y"), T.removeEventListener("pointerdown", H), T.removeEventListener("click", J, !0), removeEventListener("pointermove", U), removeEventListener("pointerup", W), removeEventListener("pointercancel", W));
			};
		}), S(b.get("order")), b.watch("order", (e) => S(e ?? [])), b.watch("corner", (e) => {
			T && e && e !== D && R(e, {
				x: p,
				y: p
			});
		}), v.inject(["preferencesUI"], (e) => {
			e.preferencesUI.customPanel(d, (t) => {
				let n = document.createElement("div");
				n.className = "tbp-order", t.append(n);
				function r(e, t) {
					let n = y.buttons().map(({ id: e, group: t }) => ({
						id: e,
						group: t
					}));
					b.set("order", u(b.get("order"), n, e, t)).then(i);
				}
				function i() {
					n.replaceChildren();
					let t = document.createElement("p");
					t.className = "tbp-order__hint", t.textContent = e.$(`${d}.orderHint`), n.append(t);
					let a = y.buttons();
					for (let t of ["group1", "group2"]) {
						let i = document.createElement("h4");
						i.textContent = e.$(`${d}.groups.${t}`);
						let o = document.createElement("ol"), s = a.filter((e) => e.group === t);
						s.forEach((n, i) => {
							let a = document.createElement("li"), c = document.createElement("span");
							c.textContent = n.tooltip || n.id, a.append(c);
							let l = (t, i, o, s) => {
								let c = document.createElement("button");
								c.type = "button", c.textContent = t, c.title = c.ariaLabel = e.$(`${d}.actions.${i}`), c.disabled = o, c.addEventListener("click", () => r(n.id, s)), a.append(c);
							};
							l("↑", "up", i === 0, { delta: -1 }), l("↓", "down", i === s.length - 1, { delta: 1 }), l("⇄", "switch", !1, { group: t === "group1" ? "group2" : "group1" }), o.append(a);
						}), n.append(i, o);
					}
					let o = document.createElement("button");
					o.type = "button", o.className = "tbp-order__reset", o.textContent = e.$(`${d}.reset`), o.disabled = !b.get("order").length, o.addEventListener("click", () => void b.set("order", []).then(i)), n.append(o);
				}
				return i(), () => n.remove();
			});
		});
	}
};
//#endregion
export { v as default };

//# sourceMappingURL=index.mjs.map