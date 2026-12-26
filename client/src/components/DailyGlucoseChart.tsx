
import { TIME_SLOTS } from "../types";
import type { Reading } from "../types";

interface DailyGlucoseChartProps {
  readings: Reading[];
}

const DailyGlucoseChart = ({
  readings
}: DailyGlucoseChartProps) => {
  if (readings.length === 0) {
    return null;
  }

  const highestValue = Math.max(
    ...readings.map(reading => reading.glucose_value)
  );

  const scale = Math.max(
    100,
    Math.ceil(highestValue / 100) * 100
  );

  const ticks = Array.from(
    { length: 5 },
    (_, index) => scale - index * scale / 4
  );

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Daily glucose chart</h2>

          <p className="muted">
            Glucose measurements by time slot (mg/dL)
          </p>
        </div>
      </div>

      <div
        className="glucose-chart"
        role="img"
        aria-label={TIME_SLOTS.map(slot => {
          const reading = readings.find(
            item => item.time_slot === slot.value
          );

          return `${slot.label}: ${
            reading
              ? `${reading.glucose_value} mg/dL`
              : "Not recorded"
          }`;
        }).join("; ")}
      >
        <div className="chart-axis">
          {ticks.map(tick => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="chart-plot">
          <div className="chart-gridlines">
            {ticks.map(tick => (
              <div key={tick} />
            ))}
          </div>

          <div className="chart-columns">
            {TIME_SLOTS.map(slot => {
              const reading = readings.find(
                item => item.time_slot === slot.value
              );

              return (
                <div
                  className="chart-column"
                  key={slot.value}
                >
                  {reading ? (
                    <div
                      className="chart-bar"
                      style={{
                        height: `${
                          reading.glucose_value / scale * 100
                        }%`
                      }}
                    >
                      <span className="chart-value">
                        {reading.glucose_value}
                      </span>
                    </div>
                  ) : (
                    <span className="chart-missing">
                      —
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="chart-labels">
            {TIME_SLOTS.map(slot => (
              <span key={slot.value}>
                {slot.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyGlucoseChart;
