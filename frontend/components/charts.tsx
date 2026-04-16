import React from "react";

interface PriceDataPoint {
  timestamp: Date;
  price: number;
}

interface PriceChartProps {
  data: PriceDataPoint[];
  title: string;
  assetSymbol: string;
}

export function PriceChart({ data, title, assetSymbol }: PriceChartProps) {
  if (data.length === 0) {
    return (
      <div className="w-full h-64 bg-slate-900/30 border border-slate-700 rounded-lg p-4 flex items-center justify-center">
        <p className="text-slate-400 text-sm">No price history yet</p>
      </div>
    );
  }

  // Find min and max prices for scaling
  const prices = data.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  // Create bar chart
  const barHeight = 200;
  const barWidth = Math.max(20, 400 / data.length);

  return (
    <div className="w-full bg-slate-800 border border-slate-700 rounded-lg p-4">
      <h3 className="text-white font-semibold mb-4">{title}</h3>

      <div className="flex items-end gap-1 h-64 overflow-x-auto pb-4">
        {data.map((point, idx) => {
          // Calculate bar height based on price
          const normalizedPrice = (point.price - minPrice) / priceRange || 0.5;
          const height = normalizedPrice * barHeight;

          return (
            <div
              key={idx}
              className="flex-1 min-w-fit flex flex-col items-center gap-2"
            >
              <div
                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:from-blue-400 hover:to-blue-300 transition-colors cursor-pointer group"
                style={{ height: `${Math.max(height, 10)}px` }}
              >
                <div className="hidden group-hover:flex absolute items-center justify-center bg-slate-900 rounded px-2 py-1 text-xs text-white -mt-8 whitespace-nowrap">
                  ₮ {point.price.toFixed(2)}
                </div>
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap">
                {point.timestamp.getHours()}:
                {String(point.timestamp.getMinutes()).padStart(2, "0")}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between text-xs text-slate-400">
        <div>Min: ₮ {minPrice.toFixed(2)}</div>
        <div>
          Avg: ₮{" "}
          {(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}
        </div>
        <div>Max: ₮ {maxPrice.toFixed(2)}</div>
      </div>
    </div>
  );
}

export function AllocationChart({
  data,
}: {
  data: Array<{ label: string; value: number; color: string }>;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="w-full h-64 bg-slate-900/30 border border-slate-700 rounded-lg p-4 flex items-center justify-center">
        <p className="text-slate-400 text-sm">No holdings yet</p>
      </div>
    );
  }

  let currentAngle = 0;
  const slices = data.map((item) => {
    const percentage = (item.value / total) * 100;
    const sliceAngle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;

    return { ...item, percentage, startAngle, endAngle };
  });

  return (
    <div className="w-full bg-slate-800 border border-slate-700 rounded-lg p-6">
      <h3 className="text-white font-semibold mb-6">Portfolio Allocation</h3>

      <div className="flex flex-col lg:flex-row gap-8 items-center">
        {/* Pie Chart SVG */}
        <svg
          width="250"
          height="250"
          viewBox="0 0 250 250"
          className="flex-shrink-0"
        >
          <circle cx="125" cy="125" r="100" fill="none" />
          {slices.map((slice, idx) => {
            const startRad = (slice.startAngle * Math.PI) / 180;
            const endRad = (slice.endAngle * Math.PI) / 180;

            const x1 = 125 + 100 * Math.cos(startRad);
            const y1 = 125 + 100 * Math.sin(startRad);
            const x2 = 125 + 100 * Math.cos(endRad);
            const y2 = 125 + 100 * Math.sin(endRad);

            const largeArc = slice.endAngle - slice.startAngle > 180 ? 1 : 0;

            const pathData = [
              `M 125 125`,
              `L ${x1} ${y1}`,
              `A 100 100 0 ${largeArc} 1 ${x2} ${y2}`,
              `Z`,
            ].join(" ");

            return (
              <path
                key={idx}
                d={pathData}
                fill={slice.color}
                stroke="rgb(15, 23, 42)"
                strokeWidth="2"
                className="hover:opacity-80 transition-opacity"
              />
            );
          })}
        </svg>

        {/* Legend */}
        <div className="flex flex-col gap-3">
          {slices.map((slice, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: slice.color }}
              />
              <div className="flex-1">
                <div className="text-white font-semibold text-sm">
                  {slice.label}
                </div>
                <div className="text-slate-400 text-xs">
                  {slice.percentage.toFixed(1)}% (₮ {slice.value.toFixed(2)})
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
