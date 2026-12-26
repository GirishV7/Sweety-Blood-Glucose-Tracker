
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  Pencil,
  Trash2,
  ClipboardList
} from "lucide-react";

import ReadingForm from "../components/ReadingForm";

import {
  getReadings,
  createReading,
  updateReading,
  deleteReading
} from "../services/readingService";

import { getErrorMessage } from "../services/api";

import { TIME_SLOTS } from "../types";

import type {
  Reading,
  ReadingInput,
  TimeSlot
} from "../types";

import { getToday, formatDate } from "../utils/date";

const Readings = () => {
  const [searchParams] = useSearchParams();

  const initialDate = searchParams.get("date");
  const initialSlot = TIME_SLOTS.find(
    slot => slot.value === searchParams.get("slot")
  )?.value;

  const [date, setDate] = useState(
    initialDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(initialDate) &&
    initialDate <= getToday()
      ? initialDate
      : getToday()
  );

  const [readings, setReadings] = useState<Reading[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [showForm, setShowForm] = useState(
    Boolean(initialSlot)
  );

  const [editing, setEditing] = useState<Reading | undefined>();
  const [defaultSlot, setDefaultSlot] =
    useState<TimeSlot | undefined>(initialSlot);

  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const fetchReadings = async () => {
      setLoading(true);
      setError("");
      setReadings([]);

      try {
        const data = await getReadings(date);

        if (active) {
          setReadings(data);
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

    fetchReadings();

    return () => {
      active = false;
    };
  }, [date, refreshKey]);

  const openAddForm = () => {
    setEditing(undefined);

    const availableSlot = TIME_SLOTS.find(
      slot => !readings.some(
        reading => reading.time_slot === slot.value
      )
    );

    setDefaultSlot(availableSlot?.value);
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (reading: Reading) => {
    setEditing(reading);
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(undefined);
  };

  const handleSave = async (data: ReadingInput) => {
    if (editing) {
      await updateReading(editing.id, data);
      setSuccess("Reading updated successfully.");
    } else {
      await createReading(data);
      setSuccess("Reading added successfully.");
    }

    closeForm();

    setDate(data.reading_date);
    setRefreshKey(previous => previous + 1);
  };

  const handleDelete = async (reading: Reading) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reading? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    setDeleting(reading.id);
    setError("");
    setSuccess("");

    try {
      await deleteReading(reading.id);

      setSuccess("Reading deleted successfully.");
      setRefreshKey(previous => previous + 1);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setDeleting(null);
    }
  };

  const sortedReadings = [...readings].sort(
    (a, b) =>
      TIME_SLOTS.findIndex(
        slot => slot.value === a.time_slot
      ) -
      TIME_SLOTS.findIndex(
        slot => slot.value === b.time_slot
      )
  );

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Glucose readings</h1>

          <p className="muted">
            Record and manage your daily measurements.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openAddForm}
          disabled={loading || deleting !== null}
        >
          <Plus size={18} />
          Add reading
        </button>
      </div>

      <div className="panel date-toolbar">
        <div>
          <h3>Reading history</h3>

          <span className="muted">
            {formatDate(date)}
          </span>
        </div>

        <div className="date-control">
          <label htmlFor="readings-date">
            Select date
          </label>

          <input
            id="readings-date"
            type="date"
            value={date}
            max={getToday()}
            disabled={deleting !== null}
            onChange={e => {
              if (e.target.value) {
                setDate(e.target.value);
                setSuccess("");
              }
            }}
          />
        </div>
      </div>

      {success && (
        <div className="alert success" role="status">
          {success}
        </div>
      )}

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h2>Daily readings</h2>

          {!loading && !error && (
            <span className="count-label">
              {readings.length} / 4 recorded
            </span>
          )}
        </div>

        {loading ? (
          <div className="status-message">
            Loading readings...
          </div>
        ) : error ? (
          <div className="status-message">
            <button
              className="btn btn-secondary"
              onClick={() =>
                setRefreshKey(previous => previous + 1)
              }
            >
              Retry
            </button>
          </div>
        ) : readings.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={42} />

            <h3>No readings found</h3>

            <p className="muted">
              Add your first glucose reading for this date.
            </p>

            <button
              className="btn btn-primary"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add reading
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="readings-table">
              <thead>
                <tr>
                  <th>Time slot</th>
                  <th>Glucose (mg/dL)</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {sortedReadings.map(reading => (
                  <tr key={reading.id}>
                    <td>
                      {TIME_SLOTS.find(
                        slot =>
                          slot.value === reading.time_slot
                      )?.label}
                    </td>

                    <td className="glucose-cell">
                      {reading.glucose_value}
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button edit-button"
                          title="Edit reading"
                          aria-label="Edit reading"
                          disabled={deleting !== null}
                          onClick={() =>
                            openEditForm(reading)
                          }
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          className="icon-button delete-button"
                          title="Delete reading"
                          aria-label="Delete reading"
                          disabled={deleting !== null}
                          onClick={() =>
                            handleDelete(reading)
                          }
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && readings.length === 4 && (
          <div className="info-message">
            All four daily slots have been recorded.
            You can edit an existing reading or add one
            for another date.
          </div>
        )}
      </div>

      {showForm && (
        <ReadingForm
          reading={editing}
          defaultDate={date}
          defaultSlot={defaultSlot}
          readings={readings}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

    </div>
  );
};

export default Readings;
