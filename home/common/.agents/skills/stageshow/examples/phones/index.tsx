import { mail } from "../../assets/app-icons";
import {
  Stage,
  Phone,
  LockScreen,
  Notification,
  Bar,
  WALLPAPER,
} from "../../kit";

// Every phone frame in the kit, at the same width. Narrow, a 150 phone's
// notification can't be read, so each frame is drawn at 300 and cropped to
// the half that shows it: the notification and the frame's bottom corners
// (the top, for the frames with an app on screen).

const WALL = WALLPAPER;

function Checkout() {
  return (
    <div style={{ display: "grid", gap: 14, padding: "72px 28px" }}>
      <div
        style={{
          background: "#f1f2f6",
          borderRadius: 20,
          height: 96,
          justifySelf: "center",
          width: 96,
        }}
      />
      <div
        style={{
          color: "#55607a",
          font: "500 22px system-ui",
          textAlign: "center",
        }}
      >
        Oak dining chair
      </div>
      <div
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "1fr 1fr",
          marginTop: 12,
        }}
      >
        <div style={{ background: "#000", borderRadius: 14, height: 64 }} />
        <div style={{ background: "#00d66f", borderRadius: 14, height: 64 }} />
      </div>
      {[70, 52, 64].map((w, i) => (
        <Bar key={i} w={`${w}%`} h={14} r={7} tone={2} />
      ))}
    </div>
  );
}

export default function Phones() {
  return (
    <Stage
      specimen
      width={720}
      height={860}
      compact={{ below: 600, height: 2862, width: 358 }}
    >
      {(_, __, layout) => (
        <div
          style={{
            background: "var(--ss-well)",
            display: "grid",
            gridTemplateColumns:
              layout === "compact" ? "300px" : "repeat(4, 150px)",
            height: "100%",
            justifyContent: "space-between",
            padding: layout === "compact" ? 16 : 28,
            rowGap: 28,
          }}
        >
          {(
            [
              "pro",
              "silver",
              "bezel",
              "android",
              "soft",
              "clay",
              "outline",
              "bare",
            ] as const
          ).map((frame) => {
            const app = frame === "soft" || frame === "outline";
            const phone = (
              <Phone
                width={layout === "compact" ? 300 : 150}
                frame={frame}
                dark={frame !== "soft" && frame !== "outline"}
                wallpaper={
                  frame === "soft" || frame === "outline" ? undefined : WALL
                }
              >
                {frame === "soft" || frame === "outline" ? (
                  <Checkout />
                ) : (
                  <LockScreen>
                    <Notification
                      icon={<img src={mail} alt="" />}
                      title="Payment received"
                      body="$249.00 from Jackson Hot Yoga"
                    />
                  </LockScreen>
                )}
              </Phone>
            );
            return (
              <div
                key={frame}
                style={{
                  color: "var(--ss-text)",
                  display: "grid",
                  font: "500 12px system-ui",
                  gap: 10,
                  justifyItems: "center",
                }}
              >
                {layout === "compact" ? (
                  <div
                    style={{
                      alignItems: app ? "flex-start" : "flex-end",
                      display: "flex",
                      height: 300,
                      overflow: "hidden",
                      paddingBottom: app ? 0 : 12,
                    }}
                  >
                    {phone}
                  </div>
                ) : (
                  phone
                )}
                {frame}
              </div>
            );
          })}
        </div>
      )}
    </Stage>
  );
}
