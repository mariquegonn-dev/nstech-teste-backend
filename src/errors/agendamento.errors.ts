import { Status } from "../models/agendamento";
import { AppError } from "./app-error";

export const errorAgendamento = {
  AgendamentoStatusChangePermited: () =>
    new AppError(
      "Só é possível mudar o status para cancelado ou concluido.",
      400
    ),
  AgendamentoNotCreated: () => new AppError("Erro ao criar agendamento", 500),
  AgendamentoNotFound: () => new AppError("Agendamento não encontrado", 404),
  AgendamentoMesmaHora: () =>
    new AppError("Já existe um agendamento para este horário.", 409),
  AgendamentoMutacaoNaoPermitida: (status: Status) =>
    new AppError(
      `O status atual do agendamento 🚨(${status})🚨 não permite esta ação.`,
      409
    ),
  AgendamentoJaExistenteParaMotorista: () =>
    new AppError(
      "Não foi possível criar um novo agendamento para este motorista. Ele já possui um agendamento pendente ou atrasado.",
      409
    ),
  AgendamentoIgual: (status: Partial<Status>) =>
    new AppError(
      `Não foi possível realizar esta operação, pois o status atual do agendamento 🚨(${status})🚨 é o mesmo da mutação.`,
      409
    ),
};
