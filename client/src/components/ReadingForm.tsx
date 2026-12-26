
import { useState } from "react";
import type { FormEvent } from "react";

import { X, Save } from "lucide-react";

import { TIME_SLOTS } from "../types";

import type {
  Reading,
  ReadingInput,
  TimeSlot
} from "../types";

import { getToday } from "../utils/date";
import { getErrorMessage } from "../services/api";

interface ReadingFormProps {
  reading?: Reading;
  defaultDate: string;
  defaultSlot?: TimeSlot;
  readings: Reading[];
  onSave: (data: ReadingInput) => Promise<void>;
  onCancel: () => void;
}

const ReadingForm = ({
  reading,
  defaultDate,
  defaultSlot,
  readings,
  onSave,
  onCancel
}: ReadingFormProps) => {
  const [date, setDate] = useState(
    reading?.reading_date ?? defaultDate
  );

  const [slot, setSlot] = useState<TimeSlot>(
    reading?.time_slot ?? defaultSlot ?? "morning"
  );

  const [value, setValue] = useState(
    reading ? String(reading.glucose_value) : ""
  );

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    const glucose = Number(value);

    if (!date || date > getToday()) {
      setError("Please select a valid, non-future date.");
      return;
    }

    if (
      value.trim() === "" ||
      !Number.isInteger(glucose) ||
      glucose < 40 ||
      glucose > 600
    ) {
      setError(
        "Glucose value must be a whole number between 40 and 600 mg/dL."
      );
      return;
    }

    const duplicate = readings.some(
      item =>
        item.reading_date === date &&
        item.time_slot === slot &&
        item.id !== reading?.id
    );

    if (duplicate) {
      setError(
        "A reading already exists for this date and time slot."
      );
      return;
    }

    setSubmitting(true);

    try {
      await onSave({
        reading_date: date,
        time_slot: slot,
        glucose_value: glucose
      });
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reading-form-title"
      >
        <div className="modal-header">
          <h2 id="reading-form-title">
            {reading ? "Edit reading" : "Add reading"}
          </h2>

          <button
            type="button"
            className="icon-button"
            aria-label="Close form"
            onClick={onCancel}
            disabled={submitting}
          >
            <X size={22} />
          </button>
        </div>

        <p className="muted">
          Record your blood glucose measurement.
        </p>

        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          <div className="form-group">
            <label htmlFor="reading-date">
              Reading date
            </label>

            <input
              id="reading-date"
              type="date"
              value={date}
              max={getToday()}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="time-slot">
              Time slot
            </label>

            <select
              id="time-slot"
              value={slot}
              onChange={e =>
                setSlot(e.target.value as TimeSlot)
              }
            >
              {TIME_SLOTS.map(item => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="glucose-value">
              Blood glucose (mg/dL)
            </label>

            <input
              id="glucose-value"
              type="number"
              min={40}
              max={600}
              step={1}
              value={value}
              placeholder="Enter glucose value"
              onChange={e => setValue(e.target.value)}
              required
              autoFocus
            />

            <span className="muted small">
              Enter a whole number between 40 and 600.
            </span>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <Save size={18} />

              {submitting
                ? "Saving..."
                : reading
                  ? "Update reading"
                  : "Save reading"}
            </button>
          </div>

        </form>
      </section>
    </div>
  );
};

export default ReadingForm;
