import { Request, Response } from "express";

import { CriarAgendamentoForPersistenceDto } from "./dto";
import { AgendamentoService } from "../services/agendamentosServicePersistence";

const service = new AgendamentoService();

export class AgendamentoController {
  async criar(req: Request, res: Response) {
    try {
      const dto: CriarAgendamentoForPersistenceDto = req.body;
      const agendamento = await service.criarAgendamento(dto);
      return res.status(201).json(agendamento);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async alterarStatus(req: Request, res: Response) {
    try {
      const agendamento = await service.alterarStatus(req.body);
      return res.json(agendamento);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async listar(req: Request, res: Response) {
    try {
      const filtros = req.query;
      const agendamentos = await service.listarAgendamentos(filtros);
      return res.json(agendamentos);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async excluirAntigos(_: Request, res: Response) {
    try {
      const agendamentos = await service.removerAgendamentosAntigos();
      return res.json({
        message: agendamentos.message,
      });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
