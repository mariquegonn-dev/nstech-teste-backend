import { z } from "zod";

export const AlterarStatusDto = z.object({
  id: z.string(),
  status: z.enum(["pendente", "concluido", "cancelado", "atrasado"]),
});

export type AlterarStatusDto = z.infer<typeof AlterarStatusDto>;
