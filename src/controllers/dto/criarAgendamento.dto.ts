import { z } from "zod";

export const CriarAgendamentoForTestDto = z.object({
  id: z.string(),
  status: z
    .string()
    .refine(
      (val) => ["pendente", "concluido", "cancelado", "atrasado"].includes(val),
      {
        message: "Status deve ser: pendente, concluido, cancelado ou atrasado",
      }
    ),
  dataHora: z.coerce.date(),
  numeroContrato: z.string().min(1, "Número do contrato é obrigatório"),
  motoristaNome: z.string().min(1, "Nome do motorista é obrigatório"),
  motoristaCpf: z
    .string()
    .min(11, "CPF deve ter no mínimo 11 caracteres")
    .max(14, "CPF deve ter no máximo 14 caracteres"),
  placaCaminhao: z
    .string()
    .min(8, "Placa do caminhão deve possuir 8 caracteres")
    .max(8, "Placa do caminhão deve possuir 8 caracteres"),
});

export type CriarAgendamentoForTestDto = z.infer<
  typeof CriarAgendamentoForTestDto
>;
