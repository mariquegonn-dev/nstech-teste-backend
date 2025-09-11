import { z } from "zod";

export const AgendamentoDto = z.object({
  id: z.string(),
  status: z.string(),
  dataHora: z.coerce.date(),
  numeroContrato: z.string(),
  motoristaNome: z.string(),
  motoristaCpf: z.string(),
  placaCaminhao: z.string(),
  updatedAt: z.coerce.date().optional(),
});

export type AgendamentoDto = z.infer<typeof AgendamentoDto>;
