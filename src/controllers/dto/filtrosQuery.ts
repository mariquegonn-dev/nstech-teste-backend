import { Status } from "../../models/agendamento";

export interface FiltrosQuery {
  data?: string;
  status?: Status;
  motoristaCpf?: string;
}
