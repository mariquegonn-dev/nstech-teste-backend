import { errorAgendamento } from "../errors";

export enum Status {
  PENDENTE = "pendente",
  CONCLUIDO = "concluido",
  ATRASADO = "atrasado",
  CANCELADO = "cancelado",
}

export interface AgendamentoProps {
  dataHora: Date;
  numeroContrato: string;
  motoristaNome: string;
  motoristaCpf: string;
  placaCaminhao: string;
}

export class Agendamento {
  private static sequence = 1;

  public readonly id: string;
  public status: Status;

  public readonly dataHora: Date;
  public readonly numeroContrato: string;
  public readonly motoristaNome: string;
  public readonly motoristaCpf: string;
  public readonly placaCaminhao: string;

  constructor(props: AgendamentoProps) {
    this.id = `${Agendamento.sequence++}`;
    this.status = Status.PENDENTE;

    this.dataHora = props.dataHora;
    this.numeroContrato = props.numeroContrato;
    this.motoristaNome = props.motoristaNome;
    this.motoristaCpf = props.motoristaCpf;
    this.placaCaminhao = props.placaCaminhao;
  }

  concluir() {
    if (this.status === Status.CANCELADO)
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida(Status.CONCLUIDO);

    if (this.status === Status.CONCLUIDO)
      throw errorAgendamento.AgendamentoIgual(Status.CONCLUIDO);

    this.status = Status.CONCLUIDO;
  }

  cancelar() {
    if (this.status === Status.CONCLUIDO) {
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida(Status.CANCELADO);
    }

    if (this.status === Status.CANCELADO) {
      throw errorAgendamento.AgendamentoIgual(Status.CANCELADO);
    }

    this.status = Status.CANCELADO;
  }

  // atrasar(status: Status) {
  //   if (this.status !== Status.PENDENTE) {
  //     throw errorAgendamento.AgendamentoMutacaoNaoPermitida(status);
  //   }

  //   this.status = Status.ATRASADO;
  // }
}
