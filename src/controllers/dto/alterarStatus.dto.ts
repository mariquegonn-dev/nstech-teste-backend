import { z } from "zod";

export const AlterarStatusDto = z.object({
  id: z.string(),
  status: z
    .string()
    .refine(
      (val) => ["pendente", "concluido", "cancelado", "atrasado"].includes(val),
      {
        message: "Status deve ser: pendente, concluido, cancelado ou atrasado",
      }
    ),
});

export type AlterarStatusDto = z.infer<typeof AlterarStatusDto>;
