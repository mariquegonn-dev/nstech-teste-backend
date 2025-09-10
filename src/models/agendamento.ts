import { errorAgendamento } from "../errors";

export type Status = "pendente" | "concluido" | "cancelado" | "atrasado";
export interface AgendamentoProps {
  id?: string;
  status?: Status;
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
    // o ideal é o Id ser criado pelo banco, nesse caso, seria criado aqui no models, porém
    // para manter contabilidade com os testes, estou passando via props aqui
    this.id = props.id || `${Agendamento.sequence++}`;
    // Se status for fornecido (para compatibilidade com testes), usar ele, mas uma das regras de negócio é que o status inicial sempre deve ser pendente, então o ideal é não permitir setar via props
    this.status = props.status || "pendente";

    this.dataHora = props.dataHora;
    this.numeroContrato = props.numeroContrato;
    this.motoristaNome = props.motoristaNome;
    this.motoristaCpf = props.motoristaCpf;
    this.placaCaminhao = props.placaCaminhao;
  }

  static resetSequence() {
    Agendamento.sequence = 1;
  }

  concluir() {
    if (this.status === "cancelado")
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida("concluido");

    if (this.status === "concluido")
      throw errorAgendamento.AgendamentoIgual("concluido");

    this.status = "concluido";
  }

  cancelar() {
    if (this.status === "concluido") {
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida("cancelado");
    }

    if (this.status === "cancelado") {
      throw errorAgendamento.AgendamentoIgual("cancelado");
    }

    this.status = "cancelado";
  }
}
