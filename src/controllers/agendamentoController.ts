import { Request, Response } from "express";
import { AgendamentoService } from "../services/agendamentoService";

import { CriarAgendamentoDto, FiltrosQuery } from "./dto";

const service = new AgendamentoService();

export class AgendamentoController {
  criar(req: Request, res: Response) {
    try {
      const dto: CriarAgendamentoDto = req.body;
      const agendamento = service.criarAgendamento(dto);
      return res.status(201).json(agendamento);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  alterarStatus(req: Request, res: Response) {
    try {
      const agendamento = service.alterarStatus(req.body);
      return res.json(agendamento);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  listar(req: Request, res: Response) {
    try {
      const filtros: FiltrosQuery = req.query;
      const agendamentos = service.listarAgendamentos(filtros);
      return res.json(agendamentos);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  excluirAntigos(_: Request, res: Response) {
    try {
      const agendamentos = service.removerAgendamentosAntigos();
      return res.json({
        message: "Agendamentos com mais de 3 dias foram removidos",
        agendamentos,
      });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
