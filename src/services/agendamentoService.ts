// import { errorAgendamento } from "../errors";
// import { Agendamento, Status } from "../models/agendamento";
// import { DateUtils } from "../utils";

// export const listarAgendamentos = (d, s, m): Agendamento[] => {
//   return agendamentos.filter((a) => {
//     var corresponde = true;

//     if (d) {
//       corresponde = corresponde && isSameDay(a.dataHora, d);
//     } else if (s) {
//       corresponde = corresponde && a.status === s;
//     } else if (m) {
//       corresponde = corresponde && a.motoristaCpf === m;
//     }

//     return corresponde;
//   });
// };

// export const removerAgendamentosAntigos = (): void => {
//   var temp: Agendamento[] = [];

//   agendamentos.map((a) => {
//     const diasDeDiferenca = differenceInDays(new Date(), a.dataHora);

//     if (diasDeDiferenca <= 3) {
//       for (let i = 0; i < agendamentos.length; i++) {
//         const e = agendamentos[i];

//         if (e.id === a.id) {
//           temp[i] = e;
//         }
//       }
//     }
//   });

//   agendamentos = temp;
// };

import {
  AlterarStatusDto,
  CriarAgendamentoDto,
  FiltrosQuery,
} from "../controllers/dto";
import { errorAgendamento } from "../errors";
import { Agendamento, Status } from "../models/agendamento";
import { DateUtils } from "../utils";

export class AgendamentoService {
  private agendamentos: Agendamento[] = [];
  private dateUtils = new DateUtils();

  criar(dto: CriarAgendamentoDto): Agendamento {
    const mesmaHora = this.agendamentos.find((agendamento) =>
      this.dateUtils.mesmaHora(agendamento.dataHora, dto.dataHora)
    );

    if (mesmaHora) {
      throw errorAgendamento.AgendamentoMesmaHora();
    }

    const atrasadoOuPendente = this.agendamentos.find(
      (agendamento) =>
        agendamento.motoristaCpf === dto.motoristaCpf &&
        (agendamento.status === Status.ATRASADO ||
          agendamento.status === Status.PENDENTE)
    );

    if (atrasadoOuPendente)
      throw errorAgendamento.AgendamentoJaExistenteParaMotorista();

    const criarNovoAgendamento = new Agendamento(dto);

    this.agendamentos.push(criarNovoAgendamento);

    return criarNovoAgendamento;
  }

  alterarStatus = (dto: AlterarStatusDto): Agendamento => {
    const agendamento = this.agendamentos.find(
      (agendamento) => agendamento.id === dto.id
    );

    if (!agendamento) throw errorAgendamento.AgendamentoNotFound();

    if (agendamento.status === dto.status)
      throw errorAgendamento.AgendamentoIgual(dto.status);

    switch (dto.status) {
      case Status.CONCLUIDO:
        agendamento.concluir();
        break;
      case Status.CANCELADO:
        agendamento.cancelar();
        break;
      // case Status.ATRASADO:
      //   agendamento.atrasar(dto.status);
      //   break;
    }

    return agendamento;
  };

  listarAgendamentos(filtros: FiltrosQuery): Agendamento[] {
    let resultado = [...this.agendamentos];

    if (filtros.data) {
      const dataFiltro = this.dateUtils.parseISOString(filtros.data);
      resultado = resultado.filter((agendamento) =>
        this.dateUtils.isSameDay(agendamento.dataHora, dataFiltro)
      );
    }

    if (filtros.status) {
      resultado = resultado.filter(
        (agendamento) => agendamento.status === filtros.status
      );
    }

    if (filtros.motoristaCpf) {
      resultado = resultado.filter(
        (agendamento) => agendamento.motoristaCpf === filtros.motoristaCpf
      );
    }

    return resultado;
  }

  excluirAntigos(): Agendamento[] {
    this.agendamentos = this.agendamentos.filter(
      (agendamento) =>
        !this.dateUtils.isOlderThanCalendarDays(agendamento.dataHora, 3)
    );
    return this.agendamentos;
  }
}
