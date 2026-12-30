
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function formatTime(date, index) {
  if (!date) return `Event ${index + 1}`;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return `Event ${index + 1}`;
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-[#111c30] border border-slate-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-slate-400 mb-2">{label}</p>

      {payload.map((item) => (
        <p key={item.dataKey} className="text-sm text-white">
          {item.name}: {item.value}
          {item.dataKey === "latency" ? " ms" : "%"}
        </p>
      ))}
    </div>
  );
}

export default function MetricsChart({ events = [] }) {
  const chartData = events
    .filter((event) => event.type === "metric")
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    )
    .slice(-20)
    .map((event, index) => ({
      time: formatTime(event.createdAt, index),
      cpu: Number(event.cpu),
      memory: Number(event.memory),
      latency: Number(event.latency),
      errorRate: Number(event.errorRate) * 100,
    }))
    .filter((event) =>
      [event.cpu, event.memory, event.latency, event.errorRate]
        .every(Number.isFinite)
    );

  return (
    <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5 space-y-8">

      <div>
        <h3 className="text-white font-semibold">
          Infrastructure Metrics
        </h3>

        <p className="text-xs text-slate-500 mt-1">
          Latest metric events retrieved from the backend
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center">
          <p className="text-slate-300 text-sm">
            No metric data available.
          </p>

          <p className="text-xs text-slate-500 mt-2">
            Start the simulator to generate metric events.
          </p>
        </div>
      ) : (
        <>
          {/* CPU and memory chart */}
          <div>
            <h4 className="text-sm text-slate-300 font-medium mb-4">
              Resource Utilization (%)
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    stroke="#263449"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    fontSize={10}
                    minTickGap={25}
                  />

                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    domain={[0, 100]}
                  />

                  <Tooltip content={<ChartTooltip />} />
                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="cpu"
                    name="CPU"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="memory"
                    name="Memory"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Latency chart */}
          <div>
            <h4 className="text-sm text-slate-300 font-medium mb-4">
              Application Performance
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    stroke="#263449"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    fontSize={10}
                    minTickGap={25}
                  />

                  <YAxis
                    yAxisId="latency"
                    stroke="#f59e0b"
                    fontSize={11}
                    label={{
                      value: "Latency (ms)",
                      angle: -90,
                      position: "insideLeft",
                      fill: "#f59e0b",
                    }}
                  />

                  <YAxis
                    yAxisId="error"
                    orientation="right"
                    stroke="#ef4444"
                    fontSize={11}
                    domain={[0, "auto"]}
                  />

                  <Tooltip content={<ChartTooltip />} />
                  <Legend />

                  <Line
                    yAxisId="latency"
                    type="monotone"
                    dataKey="latency"
                    name="Latency"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                  />

                  <Line
                    yAxisId="error"
                    type="monotone"
                    dataKey="errorRate"
                    name="Error Rate"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <p className="text-xs text-slate-500">
        Showing the latest {chartData.length} metric events.
      </p>

    </div>
  );
}
