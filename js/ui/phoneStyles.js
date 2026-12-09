export const phoneStyles = {
  srOnly: {
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: "0",
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: "0"
  },
  body: {
    position: "relative",
    width: "min(300px, 42.5vh)",
    height: "min(600px, 85vh)",
    maxHeight: "85vh",
    aspectRatio: "1 / 2",
    display: "flex",
    flexDirection: "column",
    padding: "12px",
    backgroundColor: "#0b0b0d",
    border: "2px solid #3f3f46",
    borderRadius: "40px",
    boxShadow: "0 24px 60px rgba(0, 0, 0, 0.45)",
    color: "#f4f4f5"
  },
  notch: {
    position: "absolute",
    top: "8px",
    left: "50%",
    zIndex: "2",
    transform: "translateX(-50%)",
    width: "86px",
    height: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0b0b0d",
    borderRadius: "0 0 12px 12px"
  },
  cameraDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#27272a",
    border: "1px solid #52525b"
  },
  screen: {
    position: "relative",
    flex: "1",
    minHeight: "0",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#1c1c1e",
    borderRadius: "30px",
    overflow: "hidden"
  },
  statusBar: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    flexShrink: "0",
    gap: "8px",
    padding: "16px 14px 6px"
  },
  batteryCluster: {
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  batteryShell: {
    position: "relative",
    width: "22px",
    height: "11px",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "stretch",
    padding: "1px",
    border: "1.5px solid #e4e4e7",
    borderRadius: "3px"
  },
  batteryFill: {
    width: "0%",
    height: "100%",
    backgroundColor: "#e4e4e7",
    borderRadius: "1px"
  },
  batteryTip: {
    position: "absolute",
    top: "2px",
    right: "-3px",
    width: "2px",
    height: "5px",
    backgroundColor: "#e4e4e7",
    borderRadius: "0 1px 1px 0"
  },
  chargeText: {
    margin: "0",
    fontSize: "12px",
    fontWeight: "700",
    color: "#f4f4f5"
  },
  home: {
    flex: "1",
    minHeight: "0",
    display: "flex",
    flexDirection: "column",
    overflow: "auto"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px 12px",
    padding: "18px 16px 8px"
  },
  appCell: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
    margin: "0",
    padding: "0",
    border: "none",
    background: "transparent",
    color: "#f4f4f5",
    font: "inherit",
    textAlign: "center"
  },
  appCellDisabled: {
    cursor: "default",
    opacity: "1"
  },
  iconTile: {
    width: "58px",
    height: "58px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "16px"
  },
  iconFener: {
    backgroundColor: "#e6b325"
  },
  iconDim: {
    backgroundColor: "#3f3f46"
  },
  bulb: {
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    backgroundColor: "#fff8e1",
    boxShadow: "0 0 0 3px rgba(255, 248, 225, 0.35)"
  },
  lockWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center"
  },
  lockShackle: {
    width: "12px",
    height: "8px",
    boxSizing: "border-box",
    border: "2px solid #d4d4d8",
    borderBottom: "none",
    borderRadius: "8px 8px 0 0"
  },
  lockBody: {
    width: "16px",
    height: "11px",
    backgroundColor: "#d4d4d8",
    borderRadius: "2px"
  },
  glyph: {
    fontSize: "22px",
    lineHeight: "1",
    color: "#d4d4d8"
  },
  appLabel: {
    maxWidth: "9.2rem",
    fontSize: "12px",
    lineHeight: "1.25"
  },
  appStatus: {
    fontSize: "11px",
    lineHeight: "1.2",
    color: "#a1a1aa"
  },
  widget: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    margin: "8px 12px 4px",
    padding: "12px",
    backgroundColor: "#121214",
    borderRadius: "16px"
  },
  note: {
    margin: "0",
    fontSize: "12.5px",
    lineHeight: "1.35",
    color: "#e4e4e7"
  },
  noteMuted: {
    margin: "0",
    fontSize: "12.5px",
    lineHeight: "1.35",
    color: "#8b8b95"
  },
  closeBar: {
    flexShrink: "0",
    alignSelf: "center",
    margin: "8px 0 14px",
    minWidth: "7.5rem",
    padding: "0.45rem 1.4rem",
    border: "none",
    borderRadius: "999px",
    backgroundColor: "#2c2c30",
    color: "#f4f4f5",
    font: "inherit",
    fontSize: "0.95rem",
    fontWeight: "700",
    cursor: "pointer"
  },
  offLayer: {
    flex: "1",
    minHeight: "0",
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    backgroundColor: "#000000"
  },
  offText: {
    margin: "0",
    fontSize: "1.05rem",
    fontWeight: "700",
    color: "#f4f4f5",
    textAlign: "center"
  }
};

export function applyBatteryFill(fill, level) {
  const n = typeof level === "number" && Number.isFinite(level) ? level : 0;
  const clamped = Math.max(0, Math.min(100, n));
  fill.style.width = clamped + "%";
}
