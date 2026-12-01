import React from "react";
import { ArrowUpRight, Activity } from "lucide-react";
const bars = [
  [26, 34, 20, 40, 1],
  [32, 26, 20, 38, 0],
  [28, 48, 18, 56, 1],
  [46, 37, 20, 46, 0],
  [35, 56, 16, 60, 1],
  [54, 44, 15, 61, 0],
  [42, 63, 20, 68, 1],
  [60, 54, 18, 65, 1],
  [53, 74, 18, 78, 0],
  [72, 62, 20, 78, 1],
  [60, 80, 15, 85, 1],
  [78, 69, 18, 83, 0],
  [66, 91, 15, 94, 1],
  [88, 79, 18, 93, 1],
  [76, 99, 16, 105, 0],
  [97, 87, 18, 103, 1],
  [85, 110, 16, 116, 0],
  [108, 98, 18, 113, 1],
  [96, 121, 16, 126, 1],
  [118, 111, 18, 124, 0],
  [108, 133, 15, 138, 0],
  [130, 121, 18, 136, 1],
  [118, 145, 16, 151, 1],
  [142, 134, 17, 149, 0],
  [131, 154, 17, 160, 1],
  [151, 144, 15, 157, 1],
  [141, 169, 15, 175, 0],
  [165, 157, 16, 172, 1],
  [154, 181, 15, 187, 1],
  [177, 168, 18, 184, 0],
  [165, 195, 15, 201, 1],
  [189, 181, 16, 197, 1],
  [177, 208, 15, 213, 0],
  [200, 193, 18, 209, 1],
  [188, 220, 15, 226, 1],
  [212, 205, 17, 222, 0],
  [200, 231, 15, 236, 1],
  [225, 218, 18, 233, 1],
];
export default function ChartMockup() {
  return (
    <div className="chart-window">
      <div className="chart-window-top">
        <div className="chart-title">
          <span className="chart-dot" /> XAUUSD{" "}
          <small>· GOLD / US DOLLAR</small>
        </div>
        <div className="chart-live">
          <span /> MARKET STRUCTURE <b>LIVE VIEW</b>
        </div>
      </div>
      <div className="chart-stats">
        <span>O 2,641.20</span>
        <span>H 2,653.80</span>
        <span>L 2,637.15</span>
        <span className="positive">+1.82%</span>
      </div>
      <div className="chart-canvas">
        <div className="chart-grid grid-one" />
        <div className="chart-grid grid-two" />
        <div className="chart-grid grid-three" />
        <div className="chart-price-line" />
        <div className="chart-zone zone-demand">
          <span>DEMAND ZONE</span>
        </div>
        <div className="chart-zone zone-imbalance">
          <span>IMBALANCE / FVG</span>
        </div>
        <svg
          className="chart-path"
          viewBox="0 0 760 260"
          preserveAspectRatio="none"
          aria-label="Illustrative candlestick chart"
        >
          <defs>
            <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#c7d957" stopOpacity=".13" />
              <stop offset="100%" stopColor="#c7d957" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 170 L42 150 L80 182 L115 120 L150 135 L188 95 L223 128 L258 83 L292 103 L328 58 L360 95 L392 115 L424 70 L458 85 L490 42 L525 68 L560 33 L594 64 L626 18 L658 45 L696 12 L735 30 L760 5 L760 260 L0 260Z"
            fill="url(#chartFill)"
          />
          {bars.map((b, i) => {
            const x = 20 + i * 19;
            const up = b[4] === 1;
            const y = Math.min(b[1], b[3]);
            const h = Math.max(5, Math.abs(b[1] - b[3]));
            return (
              <g key={i} className={up ? "candle-up" : "candle-down"}>
                <line
                  x1={x + 5}
                  x2={x + 5}
                  y1={Math.max(2, y - 13)}
                  y2={y + h + 14}
                />
                <rect x={x} y={y} width="10" height={h} />
              </g>
            );
          })}
          <path
            d="M0 208 L160 164 L300 175 L460 88 L600 111 L760 30"
            fill="none"
            stroke="#e7ce62"
            strokeWidth="1.2"
            strokeDasharray="5 5"
            opacity=".75"
          />
        </svg>
        <div className="chart-label label-bos">BOS ↗</div>
        <div className="chart-label label-choch">CHOCH</div>
        <div className="chart-price-tag">2,653.80</div>
        <div className="chart-axis">
          <span>02:00</span>
          <span>06:00</span>
          <span>10:00</span>
          <span>14:00</span>
          <span>18:00</span>
        </div>
      </div>
      <div className="chart-window-bottom">
        <span>
          <Activity size={13} /> STRUCTURE SCAN
        </span>
        <span className="scan-state">
          <i /> Illustrative data · Not a live feed
        </span>
        <ArrowUpRight size={15} />
      </div>
    </div>
  );
}
