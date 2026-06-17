import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(135deg, rgba(15,23,42,1) 0%, rgba(15,23,42,0.96) 48%, rgba(8,47,73,1) 100%)",
          color: "white",
          padding: 56,
          justifyContent: "space-between",
          alignItems: "stretch",
          fontFamily:
            '"SF Pro Display","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "72%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontSize: 22,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: "rgba(186, 230, 253, 0.85)",
              }}
            >
              Ledger Dashboard
            </div>
            <div
              style={{
                fontSize: 72,
                lineHeight: 1.05,
                fontWeight: 700,
                letterSpacing: -2,
              }}
            >
              个人记账看板
            </div>
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.5,
                color: "rgba(226, 232, 240, 0.92)",
                maxWidth: 760,
              }}
            >
              支持交易记录、统计卡片、分类支出图和收支趋势图的现代记账应用
            </div>
          </div>

          <div style={{ display: "flex", gap: 18 }}>
            {["收入统计", "支出分类", "趋势图表"].map((item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "14px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontSize: 24,
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            width: 270,
            borderRadius: 36,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            padding: 28,
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: "linear-gradient(135deg, #10b981, #38bdf8)",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 24, color: "rgba(226,232,240,0.85)" }}>
              Ready for
            </div>
            <div style={{ fontSize: 42, fontWeight: 700 }}>Next.js</div>
            <div style={{ fontSize: 24, color: "rgba(226,232,240,0.85)" }}>
              Prisma + PostgreSQL + Vercel
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
