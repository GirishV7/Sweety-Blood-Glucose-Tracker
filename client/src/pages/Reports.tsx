
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  ClipboardList,
  BarChart3
} from "lucide-react";

import StatsCards from "../components/StatsCards";
import DailyGlucoseChart from "../components/DailyGlucoseChart";

import { getReport } from "../services/reportService";
import { getErrorMessage } from "../services/api";

import { TIME_SLOTS } from "../types";
import type { Report } from "../types";

import { getToday, formatDate } from "../utils/date";

import { getReportDateRange } from "../utils/reportDate";
import type { ReportMode } from "../utils/reportDate";

const REPORT_TABS: {
  value: ReportMode;
  label: string;
  description: string;
}[] = [
  {
    value: "daily",
    label: "Daily",
    description:
      "Glucose measurements for the selected date."
  },
  {
    value: "month-to-date",
    label: "MTD",
    description:
      "Glucose measurements from the first day of the month through the selected date."
  },
  {
    value: "monthly",
    label: "Monthly",
    description:
      "Glucose measurements for the entire previous calendar month."
  }
];

const Reports = () => {
  const [mode, setMode] =
    useState<ReportMode>("daily");

  const [date, setDate] = useState(getToday);

  const [report, setReport] =
    useState<Report | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchReport = async () => {
      setLoading(true);
      setError("");
      setReport(null);

      try {
        const data = await getReport(mode, date);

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
  }, [mode, date, refreshKey]);

  const dateRange = getReportDateRange(mode, date);

  const activeTab = REPORT_TABS.find(
    tab => tab.value === mode
  );

  const readings = report?.readings ?? [];

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Glucose reports</h1>

          <p className="muted">
            Review your glucose measurements over time.
          </p>
        </div>
      </div>

      <div className="panel report-controls">

        <div
          className="report-tabs"
          role="group"
          aria-label="Report type"
        >
          {REPORT_TABS.map(tab => (
            <button
              key={tab.value}
              type="button"
              className={
                mode === tab.value
                  ? "report-tab active"
                  : "report-tab"
              }
              aria-pressed={mode === tab.value}
              onClick={() => setMode(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="muted report-description">
          {activeTab?.description}
        </p>

        <div className="date-toolbar">

          <div className="report-period">
            <CalendarDays size={22} />

            <div>
              <span className="muted small">
                Reporting period
              </span>

              <strong>
                {dateRange.startDate === dateRange.endDate
                  ? formatDate(dateRange.startDate)
                  : `${formatDate(dateRange.startDate)} – ${
                      formatDate(dateRange.endDate)
                    }`}
              </strong>
            </div>
          </div>

          <div className="date-control">
            <label htmlFor="report-date">
              {mode === "monthly"
                ? "Reference date"
                : "Select date"}
            </label>

            <input
              id="report-date"
              type="date"
              value={date}
              max={getToday()}
              onChange={event => {
                const selectedDate = event.target.value;

                if (
                  selectedDate &&
                  selectedDate <= getToday()
                ) {
                  setDate(selectedDate);
                }
              }}
            />
          </div>

        </div>
      </div>

      {loading && (
        <div
          className="panel status-message"
          role="status"
        >
          Loading report...
        </div>
      )}

      {error && (
        <div className="panel">

          <div className="alert error" role="alert">
            {error}
          </div>

          <button
            className="btn btn-secondary"
            onClick={() =>
              setRefreshKey(previous => previous + 1)
            }
          >
            Retry
          </button>

        </div>
      )}

      {!loading && !error && report && (
        <>
          <StatsCards
            statistics={report.statistics}
          />

          {report.statistics.count === 0 ? (
            <div className="panel empty-state">
              <ClipboardList size={44} />

              <h3>No readings found</h3>

              <p className="muted">
                No glucose readings were recorded
                during the selected reporting period.
              </p>

              <Link
                to={`/readings?date=${dateRange.endDate}`}
                className="btn btn-primary"
              >
                Manage readings
              </Link>
            </div>
          ) : mode === "daily" ? (
            <>
              <div className="panel">

                <div className="panel-header">
                  <h2>Daily reading details</h2>

                  <span className="count-label">
                    {report.statistics.count} / 4 recorded
                  </span>
                </div>

                <div className="table-wrapper">
                  <table className="readings-table">

                    <thead>
                      <tr>
                        <th>Time slot</th>
                        <th>Glucose (mg/dL)</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {TIME_SLOTS.map(slot => {
                        const reading = readings.find(
                          item =>
                            item.time_slot === slot.value
                        );

                        return (
                          <tr key={slot.value}>

                            <td>{slot.label}</td>

                            <td className="glucose-cell">
                              {reading?.glucose_value ?? "—"}
                            </td>

                            <td>
                              <span
                                className={
                                  reading
                                    ? "reading-status recorded"
                                    : "reading-status pending"
                                }
                              >
                                {reading
                                  ? "Recorded"
                                  : "Not recorded"}
                              </span>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>

                  </table>
                </div>
              </div>

              <DailyGlucoseChart readings={readings} />
            </>
          ) : (
            <div className="panel report-summary">

              <div className="summary-icon">
                <BarChart3 size={26} />
              </div>

              <div>
                <h2>Report summary</h2>

                <p className="muted">
                  {report.statistics.count} glucose
                  {" "}
                  {report.statistics.count === 1
                    ? "reading was"
                    : "readings were"}
                  {" "}
                  recorded during the selected period.
                </p>

                <p className="muted">
                  The statistics above are calculated
                  using all recorded measurements
                  within this reporting period.
                </p>
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
};

export default Reports;
