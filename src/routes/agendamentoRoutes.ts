import { Router } from "express";
import { AgendamentoController } from "../controllers/agendamentoController";
import { validateSchema } from "../middleware";
import {
  AlterarStatusDto,
  CriarAgendamentoForPersistenceDto,
  FiltrosQueryString,
} from "../controllers/dto";

const router = Router();
const controller = new AgendamentoController();

router.post(
  "/agendamentos",
  validateSchema({ body: CriarAgendamentoForPersistenceDto }),
  (req, res) => controller.criar(req, res)
);

router.patch(
  "/agendamentos/status",
  validateSchema({ body: AlterarStatusDto }),
  (req, res) => controller.alterarStatus(req, res)
);

router.get(
  "/agendamentos",
  validateSchema({
    query: FiltrosQueryString,
  }),
  (req, res) => controller.listar(req, res)
);

router.delete("/agendamentos/antigos", (req, res) =>
  controller.excluirAntigos(req, res)
);

export default router;
