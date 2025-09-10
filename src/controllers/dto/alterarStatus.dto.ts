import { z } from "zod";
import { Status } from "../../models/agendamento";

const StatusAlteracao = [
  Status.CONCLUIDO,
  Status.CANCELADO,
  // Status.ATRASADO,
] as const;

export const AlterarStatusDto = z.object({
  id: z.string(),
  status: z.enum(StatusAlteracao),
});

export type AlterarStatusDto = z.infer<typeof AlterarStatusDto>;
