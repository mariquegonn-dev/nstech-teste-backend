import {
  AlterarStatusDto,
  CriarAgendamentoForTestDto,
  FiltrosQuery,
} from "../controllers/dto";
import { Agendamento, Status } from "../models/agendamento";
import { DateUtils } from "../utils";

export class AgendamentoServiceForTests {
  private agendamentos: Agendamento[] = [];
  private dateUtils = new DateUtils();

  criarAgendamento(
    dto: CriarAgendamentoForTestDto
  ): CriarAgendamentoForTestDto {
    const atrasadoOuPendente = this.agendamentos.find(
      (agendamento) =>
        agendamento.motoristaCpf === dto.motoristaCpf &&
        (agendamento.status === "atrasado" || agendamento.status === "pendente")
    );

    if (atrasadoOuPendente) {
      throw new Error("Conflito de agendamento");
    }

    const mesmaHora = this.agendamentos.find((agendamento) =>
      this.dateUtils.mesmaHora(agendamento.dataHora, dto.dataHora)
    );

    if (mesmaHora) {
      throw new Error("Conflito de agendamento");
    }

    const criarNovoAgendamento = new Agendamento({
      dataHora: dto.dataHora,
      numeroContrato: dto.numeroContrato,
      motoristaNome: dto.motoristaNome,
      motoristaCpf: dto.motoristaCpf,
      placaCaminhao: dto.placaCaminhao,
      id: dto.id,
      status: dto.status as Status,
    });

    this.agendamentos.push(criarNovoAgendamento);

    return {
      id: criarNovoAgendamento.id,
      status: criarNovoAgendamento.status,
      dataHora: criarNovoAgendamento.dataHora,
      numeroContrato: criarNovoAgendamento.numeroContrato,
      motoristaNome: criarNovoAgendamento.motoristaNome,
      motoristaCpf: criarNovoAgendamento.motoristaCpf,
      placaCaminhao: criarNovoAgendamento.placaCaminhao,
    };
  }

  alterarStatus = (dto: AlterarStatusDto): Agendamento => {
    const agendamento = this.agendamentos.find(
      (agendamento) => agendamento.id === dto.id
    );

    if (!agendamento) throw new Error("Agendamento não encontrado");

    if (agendamento.status === "concluido" && dto.status === "cancelado") {
      throw new Error("Não é possível cancelar um agendamento já concluído");
    }

    if (agendamento.status === "cancelado") {
      throw new Error("Não é possível alterar um agendamento cancelado");
    }

    switch (dto.status) {
      case "concluido":
        agendamento.concluir();
        break;
      case "cancelado":
        agendamento.cancelar();
        break;
    }

    return agendamento;
  };

  listarAgendamentos(filtros?: FiltrosQuery): Agendamento[] {
    let resultado = [...this.agendamentos];

    if (filtros?.data) {
      const dataFiltro = this.dateUtils.parseISOString(filtros.data);
      resultado = resultado.filter((agendamento) =>
        this.dateUtils.isSameDay(agendamento.dataHora, dataFiltro)
      );
    }

    if (filtros?.status) {
      resultado = resultado.filter(
        (agendamento) => agendamento.status === filtros.status
      );
    }

    if (filtros?.motoristaCpf) {
      resultado = resultado.filter(
        (agendamento) => agendamento.motoristaCpf === filtros.motoristaCpf
      );
    }

    return resultado;
  }

  removerAgendamentosAntigos(): Agendamento[] {
    this.agendamentos = this.agendamentos.filter(
      (agendamento) =>
        !this.dateUtils.isOlderThanCalendarDays(agendamento.dataHora, 3)
    );
    return this.agendamentos;
  }
}
