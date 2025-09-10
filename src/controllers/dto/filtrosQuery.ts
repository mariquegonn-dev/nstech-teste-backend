import z from "zod";
import { Status } from "../../models/agendamento";

export interface FiltrosQuery {
  data?: string;
  status?: Status;
  motoristaCpf?: string;
}

export const FiltrosQueryString = z.object({
  data: z.string().optional(),
  motoristaCpf: z.string().optional(),
  status: z.string().optional(),
});

export type FiltrosQueryString = z.infer<typeof FiltrosQueryString>;
