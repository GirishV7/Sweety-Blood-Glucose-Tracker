
import api from "./api";

import type {
  Report,
  ReportType
} from "../types";

export const getReport = async (
  type: ReportType,
  date: string
): Promise<Report> => {
  const response = await api.get(
    `/reports/${type}`,
    {
      params: { date }
    }
  );

  return response.data.report;
};
