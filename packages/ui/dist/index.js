"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ScoreBadge: () => ScoreBadge,
  SourceCard: () => SourceCard,
  TrustIndicator: () => TrustIndicator
});
module.exports = __toCommonJS(index_exports);

// src/components/ScoreBadge.tsx
var import_shared = require("@astacut/shared");
var import_jsx_runtime = require("react/jsx-runtime");
function ScoreBadge({ score, size = "medium" }) {
  const color = (0, import_shared.getScoreColor)(score);
  const label = (0, import_shared.getTrustLevelLabel)(score);
  const sizes = {
    small: { fontSize: 16, padding: 8 },
    medium: { fontSize: 24, padding: 16 },
    large: { fontSize: 36, padding: 24 }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { textAlign: "center", padding: sizes[size].padding, borderRadius: 12, backgroundColor: color + "20" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: sizes[size].fontSize, fontWeight: "bold", color }, children: (0, import_shared.formatScore)(score) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 8, fontSize: sizes[size].fontSize * 0.5, fontWeight: 600, color }, children: label })
  ] });
}

// src/components/SourceCard.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function SourceCard({ source }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { backgroundColor: "#f9fafb", borderRadius: 8, marginBottom: 8, padding: 12 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 16, fontWeight: 600, color: "#111827" }, children: source.name }),
    source.url && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12, color: "#6B7280", marginTop: 4 }, children: source.url }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12, color: "#3B82F6", marginTop: 4 }, children: [
      "Verl\xE4sslichkeit: ",
      source.reliabilityScore,
      "%"
    ] })
  ] });
}

// src/components/TrustIndicator.tsx
var import_shared2 = require("@astacut/shared");
var import_jsx_runtime3 = require("react/jsx-runtime");
function TrustIndicator({ score, showEmoji = true }) {
  const color = (0, import_shared2.getScoreColor)(score);
  const emoji = (0, import_shared2.getScoreEmoji)(score);
  const label = score > 70 ? "Vertrauensw\xFCrdig" : score > 30 ? "Vorsicht" : "Nicht vertrauensw\xFCrdig";
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", padding: "6px 12px", borderRadius: "16px", backgroundColor: color + "15" }, children: [
    showEmoji && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: "16px", marginRight: "6px" }, children: emoji }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: "14px", fontWeight: 600, color }, children: label })
  ] });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ScoreBadge,
  SourceCard,
  TrustIndicator
});
