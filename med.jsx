import React, { useState, useMemo } from "react";
import {
  Check,
  AlertTriangle,
  Clock,
  Pill,
  User,
  X,
  Plus,
} from "lucide-react";

const CAREGIVERS = [
  { id: "amy", name: "Amy", color: "#2F6F62" },
  { id: "raj", name: "Raj", color: "#B5622E" },
  { id: "lin", name: "Lin", color: "#5B6FB0" },
];

const INITIAL_MEDS = [
  {
    id: "m1",
    name: "Metformin",
    dose: "500mg",
    times: ["08:00", "20:00"],
    minGapHours: 6,
    notes: "Take with food",
  },
  {
    id: "m2",
    name: "Lisinopril",
    dose: "10mg",
    times: ["08:00"],
    minGapHours: 20,
    notes: "Once daily, morning",
  },
  {
    id: "m3",
    name: "Warfarin",
    dose: "2mg",
    times: ["18:00"],
    minGapHours: 20,
    notes: "Same time every evening — never double up",
  },
];

function timeLabel(t) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function hoursSince(iso) {
  return (Date.now() - new Date(iso).getTime()) / 3600000;
}

export default function MedicationSchedule() {
  const [activeCaregiver, setActiveCaregiver] = useState(CAREGIVERS[0].id);
  const [meds] = useState(INITIAL_MEDS);
  const [logs, setLogs] = useState([]); // { medId, slot, caregiverId, at }
  const [conflict, setConflict] = useState(null); // { med, slot, priorLog }
  const [toast, setToast] = useState(null);

  const today = new Date().toISOString().slice(0, 10);

  const caregiver = CAREGIVERS.find((c) => c.id === activeCaregiver);

  const logsForSlot = (medId, slot) =>
    logs
      .filter((l) => l.medId === medId && l.slot === slot && l.at.slice(0, 10) === today)
      .sort((a, b) => new Date(b.at) - new Date(a.at));

  function attemptLog(med, slot) {
    const existing = logsForSlot(med.id, slot);
    if (existing.length > 0) {
      const prior = existing[0];
      const gap = hoursSince(prior.at);
      if (gap < med.minGapHours) {
        setConflict({ med, slot, prior, gap });
        return;
      }
    }
    commitLog(med, slot);
  }

  function commitLog(med, slot) {
    setLogs((prev) => [
      ...prev,
      { medId: med.id, slot, caregiverId: activeCaregiver, at: new Date().toISOString() },
    ]);
    setConflict(null);
    setToast(`${med.name} ${timeLabel(slot)} logged as ${caregiver.name}`);
    setTimeout(() => setToast(null), 2600);
  }

  const rows = useMemo(() => {
    const out = [];
    meds.forEach((med) => {
      med.times.forEach((slot) => {
        out.push({ med, slot, logs: logsForSlot(med.id, slot) });
      });
    });
    return out.sort((a, b) => a.slot.localeCompare(b.slot));
  }, [meds, logs]);

  return (
    <div
      style={{
        fontFamily: "'Iowan Old Style', 'Georgia', ui-serif, serif",
        background: "#EEF3EC",
        minHeight: "100vh",
        color: "#1F2A22",
      }}
    >
      {/* Header */}
      <div style={{ padding: "26px 24px 18px", borderBottom: "1px solid #D6E0D3" }}>
        <div
          style={{
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontSize: 12,
            letterSpacing: "0.12em",
            color: "#5C6B5D",
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          Shared medication schedule · {new Date().toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </div>
        <h1 style={{ fontSize: 30, margin: 0, fontWeight: 700 }}>Grandma Rose's meds</h1>

        {/* caregiver switcher */}
        <div style={{ display: "flex", gap: 8, marginTop: 16, alignItems: "center" }}>
          <span
            style={{
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 13,
              color: "#5C6B5D",
              marginRight: 4,
            }}
          >
            Logging in as:
          </span>
          {CAREGIVERS.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCaregiver(c.id)}
              style={{
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
                padding: "6px 12px",
                borderRadius: 999,
                cursor: "pointer",
                border: `1.5px solid ${c.color}`,
                background: c.id === activeCaregiver ? c.color : "transparent",
                color: c.id === activeCaregiver ? "#FFF" : c.color,
              }}
            >
              <User size={13} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Schedule list */}
      <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12, maxWidth: 720 }}>
        {rows.map(({ med, slot, logs: slotLogs }) => {
          const taken = slotLogs.length > 0;
          const lastLog = slotLogs[0];
          const takenBy = lastLog && CAREGIVERS.find((c) => c.id === lastLog.caregiverId);

          return (
            <div
              key={med.id + slot}
              style={{
                background: "#FFFFFF",
                border: `1px solid ${taken ? "#BFD8C4" : "#D6E0D3"}`,
                borderRadius: 12,
                padding: "16px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: "#EEF3EC",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Pill size={18} color="#2F6F62" />
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>
                    {med.name} <span style={{ fontWeight: 400, color: "#5C6B5D" }}>{med.dose}</span>
                  </div>
                  <div
                    style={{
                      fontFamily: "ui-sans-serif, system-ui, sans-serif",
                      fontSize: 13,
                      color: "#5C6B5D",
                      display: "flex",
                      gap: 10,
                      marginTop: 4,
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Clock size={12} /> {timeLabel(slot)}
                    </span>
                    <span>{med.notes}</span>
                  </div>
                  {taken && takenBy && (
                    <div
                      style={{
                        fontFamily: "ui-sans-serif, system-ui, sans-serif",
                        fontSize: 12.5,
                        color: takenBy.color,
                        marginTop: 6,
                        fontWeight: 600,
                      }}
                    >
                      ✓ Taken by {takenBy.name} at{" "}
                      {new Date(lastLog.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => attemptLog(med, slot)}
                style={{
                  fontFamily: "ui-sans-serif, system-ui, sans-serif",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13.5,
                  fontWeight: 700,
                  padding: "9px 14px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background: taken ? "#EEF3EC" : "#2F6F62",
                  color: taken ? "#2F6F62" : "#FFF",
                }}
              >
                <Check size={14} />
                {taken ? "Log again" : "Mark taken"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Conflict modal */}
      {conflict && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(31,42,34,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: "#FFF",
              borderRadius: 14,
              padding: "24px 24px 20px",
              maxWidth: 380,
              width: "100%",
              border: "1px solid #F0C7B8",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "#FBE9E3",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AlertTriangle size={17} color="#C2492A" />
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#C2492A" }}>Possible double dose</div>
            </div>
            <p
              style={{
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                fontSize: 14,
                color: "#3A2A24",
                lineHeight: 1.55,
                margin: "0 0 6px",
              }}
            >
              {CAREGIVERS.find((c) => c.id === conflict.prior.caregiverId)?.name} already logged{" "}
              <strong>{conflict.med.name}</strong> for {timeLabel(conflict.slot)} about{" "}
              {conflict.gap < 1 ? `${Math.round(conflict.gap * 60)} min` : `${conflict.gap.toFixed(1)} hrs`} ago.
            </p>
            <p
              style={{
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                fontSize: 14,
                color: "#3A2A24",
                lineHeight: 1.55,
                margin: "0 0 18px",
              }}
            >
              This medication needs at least {conflict.med.minGapHours} hours between doses. Confirm with{" "}
              {CAREGIVERS.find((c) => c.id === conflict.prior.caregiverId)?.name} before logging again.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                onClick={() => setConflict(null)}
                style={{
                  fontFamily: "ui-sans-serif, system-ui, sans-serif",
                  fontSize: 13.5,
                  fontWeight: 600,
                  padding: "9px 14px",
                  borderRadius: 8,
                  border: "1px solid #D6D0CC",
                  background: "#FFF",
                  color: "#3A2A24",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => commitLog(conflict.med, conflict.slot)}
                style={{
                  fontFamily: "ui-sans-serif, system-ui, sans-serif",
                  fontSize: 13.5,
                  fontWeight: 700,
                  padding: "9px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: "#C2492A",
                  color: "#FFF",
                  cursor: "pointer",
                }}
              >
                Log anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 22,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#1F2A22",
            color: "#EEF3EC",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontSize: 13.5,
            padding: "10px 18px",
            borderRadius: 999,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
          }}
        >
          <Check size={14} color="#8FD4A8" />
          {toast}
        </div>
      )}
    </div>
  );
}
