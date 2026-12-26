
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  CheckCircle2,
  Clock
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import StatsCards from "../components/StatsCards";

import { getReport } from "../services/reportService";
import { getErrorMessage } from "../services/api";

import { TIME_SLOTS } from "../types";
import type { Report } from "../types";

import { getToday, formatDate } from "../utils/date";

const Dashboard = () => {
  const { user } = useAuth();

  const [date, setDate] = useState(getToday);
  const [report, setReport] = useState<Report | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchReport = async () => {
      setLoading(true);
      setError("");
      setReport(null);

      try {
        const data = await getReport("daily", date);

        if (active) {
          setReport(data);
        }
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      active = false;
    };
  }, [date]);

  const readings = report?.readings ?? [];

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Hello, {user?.name}!</h1>

          <p className="muted">
            Your daily blood glucose overview.
          </p>
        </div>

        <Link
          to={`/readings?date=${date}`}
          className="btn btn-primary"
        >
          <Plus size={18} />
          Manage readings
        </Link>
      </div>

      <div className="panel date-toolbar">
        <div>
          <h3>Daily overview</h3>
          <span className="muted">
            {formatDate(date)}
          </span>
        </div>

        <div className="date-control">
          <label htmlFor="dashboard-date">
            Select date
          </label>

          <input
            id="dashboard-date"
            type="date"
            value={date}
            max={getToday()}
            onChange={e => {
              if (e.target.value) {
                setDate(e.target.value);
              }
            }}
          />
        </div>
      </div>

      {loading && (
        <div className="panel status-message">
          Loading dashboard...
        </div>
      )}

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && report && (
        <>
          <StatsCards
            statistics={report.statistics}
            daily
          />

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Daily glucose readings</h2>

                <p className="muted">
                  {report.statistics.count} of 4 slots recorded
                </p>
              </div>
            </div>

            <div className="reading-progress">
              <div
                style={{
                  width: `${report.statistics.count / 4 * 100}%`
                }}
              />
            </div>

            {report.statistics.count === 0 && (
              <p className="muted">
                No readings recorded for this date yet.
              </p>
            )}

            <div className="slot-list">
              {TIME_SLOTS.map(slot => {
                const reading = readings.find(
                  item => item.time_slot === slot.value
                );

                return (
                  <div
                    className="slot-row"
                    key={slot.value}
                  >
                    <div className="slot-info">
                      <div className={
                        reading
                          ? "slot-icon recorded"
                          : "slot-icon"
                      }>
                        {reading
                          ? <CheckCircle2 size={22} />
                          : <Clock size={22} />}
                      </div>

                      <div>
                        <strong>{slot.label}</strong>

                        <div className="muted small">
                          {reading
                            ? "Recorded"
                            : "Not recorded"}
                        </div>
                      </div>
                    </div>

                    {reading ? (
                      <div className="slot-value">
                        <strong>
                          {reading.glucose_value}
                        </strong>
                        <span> mg/dL</span>
                      </div>
                    ) : (
                      <Link
                        to={`/readings?date=${date}&slot=${slot.value}`}
                        className="btn btn-secondary"
                      >
                        <Plus size={16} />
                        Add
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
