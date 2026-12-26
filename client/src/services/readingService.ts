
import api from "./api";

import type {
  Reading,
  ReadingInput
} from "../types";

export const getReadings = async (
  date?: string
): Promise<Reading[]> => {
  const response = await api.get("/readings", {
    params: date ? { date } : {}
  });

  return response.data.readings;
};

export const createReading = async (
  data: ReadingInput
): Promise<Reading> => {
  const response = await api.post(
    "/readings",
    data
  );

  return response.data.reading;
};

export const updateReading = async (
  id: number,
  data: ReadingInput
): Promise<Reading> => {
  const response = await api.put(
    `/readings/${id}`,
    data
  );

  return response.data.reading;
};

export const deleteReading = async (
  id: number
): Promise<void> => {
  await api.delete(`/readings/${id}`);
};
