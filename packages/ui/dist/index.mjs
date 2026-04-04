// src/components/ScoreBadge.tsx
import { getScoreColor, formatScore, getTrustLevelLabel } from "@astacut/shared";
import { jsx, jsxs } from "react/jsx-runtime";
function ScoreBadge({ score, size = "medium" }) {
  const color = getScoreColor(score);
  const label = getTrustLevelLabel(score);
  const sizes = {
    small: { fontSize: 16, padding: 8 },
    medium: { fontSize: 24, padding: 16 },
    large: { fontSize: 36, padding: 24 }
  };
  return /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: sizes[size].padding, borderRadius: 12, backgroundColor: color + "20" }, children: [
    /* @__PURE__ */ jsx("div", { style: { fontSize: sizes[size].fontSize, fontWeight: "bold", color }, children: formatScore(score) }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 8, fontSize: sizes[size].fontSize * 0.5, fontWeight: 600, color }, children: label })
  ] });
}

// src/components/SourceCard.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function SourceCard({ source }) {
  return /* @__PURE__ */ jsxs2("div", { style: { backgroundColor: "#f9fafb", borderRadius: 8, marginBottom: 8, padding: 12 }, children: [
    /* @__PURE__ */ jsx2("div", { style: { fontSize: 16, fontWeight: 600, color: "#111827" }, children: source.name }),
    source.url && /* @__PURE__ */ jsx2("div", { style: { fontSize: 12, color: "#6B7280", marginTop: 4 }, children: source.url }),
    /* @__PURE__ */ jsxs2("div", { style: { fontSize: 12, color: "#3B82F6", marginTop: 4 }, children: [
      "Verl\xE4sslichkeit: ",
      source.reliabilityScore,
      "%"
    ] })
  ] });
}

// src/components/TrustIndicator.tsx
import { getScoreColor as getScoreColor2, getScoreEmoji } from "@astacut/shared";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function TrustIndicator({ score, showEmoji = true }) {
  const color = getScoreColor2(score);
  const emoji = getScoreEmoji(score);
  const label = score > 70 ? "Vertrauensw\xFCrdig" : score > 30 ? "Vorsicht" : "Nicht vertrauensw\xFCrdig";
  return /* @__PURE__ */ jsxs3("div", { style: { display: "flex", alignItems: "center", padding: "6px 12px", borderRadius: "16px", backgroundColor: color + "15" }, children: [
    showEmoji && /* @__PURE__ */ jsx3("span", { style: { fontSize: "16px", marginRight: "6px" }, children: emoji }),
    /* @__PURE__ */ jsx3("span", { style: { fontSize: "14px", fontWeight: 600, color }, children: label })
  ] });
}
export {
  ScoreBadge,
  SourceCard,
  TrustIndicator
};
