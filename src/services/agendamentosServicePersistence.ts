import { Prisma } from "@prisma/client";
import {
  AgendamentoDto,
  AlterarStatusDto,
  CriarAgendamentoForPersistenceDto,
  FiltrosQuery,
} from "../controllers/dto";
import { prisma } from "../lib/prisma";
import { Status } from "../models/agendamento";
import { DateUtils } from "../utils";
import { errorAgendamento } from "../errors";

export class AgendamentoService {
  private dateUtils = new DateUtils();

  async criarAgendamento(
    dto: CriarAgendamentoForPersistenceDto
  ): Promise<AgendamentoDto> {
    const atrasadoOuPendente = await prisma.agendamento.findFirst({
      where: {
        motoristaCpf: dto.motoristaCpf,
        AND: [
          {
            OR: [{ status: "atrasado" }, { status: "pendente" }],
          },
        ],
      },
    });

    if (atrasadoOuPendente) {
      throw errorAgendamento.AgendamentoJaExistenteParaMotorista();
    }

    const agendamentos = await prisma.agendamento.findMany();

    const mesmaHora = agendamentos.find((agendamento) =>
      this.dateUtils.mesmaHora(agendamento.dataHora, dto.dataHora)
    );

    if (mesmaHora) {
      throw errorAgendamento.AgendamentoMesmaHora();
    }

    const criarNovoAgendamento = await prisma.agendamento.create({
      data: {
        dataHora: dto.dataHora,
        numeroContrato: dto.numeroContrato,
        motoristaNome: dto.motoristaNome,
        motoristaCpf: dto.motoristaCpf,
        placaCaminhao: dto.placaCaminhao,
      },
    });

    return {
      id: String(criarNovoAgendamento.id),
      dataHora: criarNovoAgendamento.dataHora,
      numeroContrato: criarNovoAgendamento.numeroContrato,
      motoristaNome: criarNovoAgendamento.motoristaNome,
      motoristaCpf: criarNovoAgendamento.motoristaCpf,
      placaCaminhao: criarNovoAgendamento.placaCaminhao,
      status: criarNovoAgendamento.status as Status,
      updatedAt: criarNovoAgendamento?.updatedAt,
    };
  }

  alterarStatus = async (
    dto: AlterarStatusDto
  ): Promise<{ id: string; status: Status } | null> => {
    const agendamento = await prisma.agendamento.findFirst({
      where: {
        id: Number(dto.id),
      },
    });

    if (!agendamento) throw errorAgendamento.AgendamentoNotFound();

    if (agendamento.status === "concluido" && dto.status === "cancelado") {
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida(dto.status);
    }

    if (agendamento.status === "cancelado") {
      throw errorAgendamento.AgendamentoMutacaoNaoPermitida(agendamento.status);
    }

    const updatedAgendamento = await prisma.agendamento.update({
      where: { id: Number(dto.id) },
      data: { status: dto.status },
    });

    if (!updatedAgendamento) return null;

    return {
      id: String(updatedAgendamento.id),
      status: updatedAgendamento.status as Status,
    };
  };

  async listarAgendamentos(
    filtros?: FiltrosQuery & { page?: string; limit?: string; search?: string }
  ): Promise<{
    data: AgendamentoDto[];
    pagination: { total: number; pages: number; page: number; limit: number };
  }> {
    const trimmedSearch = filtros?.search?.trim() || "";
    const pageNumber = parseInt(filtros?.page || "1");
    const limitNumber = parseInt(filtros?.limit || "10");
    const skip = (pageNumber - 1) * limitNumber;

    const isSearch = trimmedSearch !== "";

    let whereCondition: Prisma.AgendamentoWhereInput = {};

    if (filtros?.data) {
      const dataFiltro = new Date(filtros.data);
      whereCondition.dataHora = {
        gte: new Date(
          dataFiltro.getFullYear(),
          dataFiltro.getMonth(),
          dataFiltro.getDate()
        ),
        lt: new Date(
          dataFiltro.getFullYear(),
          dataFiltro.getMonth(),
          dataFiltro.getDate() + 1
        ),
      };
    }

    if (filtros?.status) {
      whereCondition.status = filtros.status;
    }

    if (filtros?.motoristaCpf) {
      whereCondition.motoristaCpf = filtros.motoristaCpf;
    }

    if (isSearch) {
      whereCondition.OR = [
        { motoristaNome: { contains: trimmedSearch, mode: "insensitive" } },
        { numeroContrato: { contains: trimmedSearch, mode: "insensitive" } },
        { placaCaminhao: { contains: trimmedSearch, mode: "insensitive" } },
      ];
    }

    if (isSearch) {
      const matchingIds = await prisma.agendamento.findMany({
        where: whereCondition,
        select: { id: true },
        orderBy: { dataHora: "desc" },
      });

      const total = matchingIds.length;

      if (total === 0) {
        return {
          data: [],
          pagination: {
            total: 0,
            pages: 0,
            page: pageNumber,
            limit: limitNumber,
          },
        };
      }

      const pages = Math.ceil(total / limitNumber);

      const pageIds = matchingIds
        .slice(skip, skip + limitNumber)
        .map((item) => item.id);

      const agendamentos = await prisma.agendamento.findMany({
        where: {
          id: { in: pageIds },
        },
        select: {
          id: true,
          status: true,
          dataHora: true,
          numeroContrato: true,
          motoristaNome: true,
          motoristaCpf: true,
          placaCaminhao: true,
          updatedAt: true,
        },
        orderBy: {
          dataHora: "desc",
        },
      });

      return {
        data: agendamentos.map((agendamento) => ({
          id: String(agendamento.id),
          status: agendamento.status,
          dataHora: agendamento.dataHora,
          numeroContrato: agendamento.numeroContrato,
          motoristaNome: agendamento.motoristaNome,
          motoristaCpf: agendamento.motoristaCpf,
          placaCaminhao: agendamento.placaCaminhao,
          updatedAt: agendamento?.updatedAt,
        })),
        pagination: {
          total,
          pages,
          page: pageNumber,
          limit: limitNumber,
        },
      };
    }

    const [agendamentos, total] = await Promise.all([
      prisma.agendamento.findMany({
        where: whereCondition,
        select: {
          id: true,
          status: true,
          dataHora: true,
          numeroContrato: true,
          motoristaNome: true,
          motoristaCpf: true,
          placaCaminhao: true,
          updatedAt: true,
        },
        skip,
        take: limitNumber,
        orderBy: {
          dataHora: "desc",
        },
      }),
      prisma.agendamento.count({
        where: whereCondition,
      }),
    ]);

    const pages = Math.ceil(total / limitNumber);

    return {
      data:
        agendamentos.map((agendamento) => ({
          id: String(agendamento.id),
          status: agendamento.status,
          dataHora: agendamento.dataHora,
          numeroContrato: agendamento.numeroContrato,
          motoristaNome: agendamento.motoristaNome,
          motoristaCpf: agendamento.motoristaCpf,
          placaCaminhao: agendamento.placaCaminhao,
          updatedAt: agendamento?.updatedAt,
        })) ?? [],
      pagination: {
        total,
        pages,
        page: pageNumber,
        limit: limitNumber,
      },
    };
  }

  async removerAgendamentosAntigos(): Promise<{ message: string }> {
    const agendamentos = await prisma.agendamento.findMany();

    const deleteAgendamentos = agendamentos.filter((agendamento) =>
      this.dateUtils.isOlderThanCalendarDays(agendamento.dataHora, 3)
    );

    await prisma.agendamento.deleteMany({
      where: {
        id: {
          in: deleteAgendamentos.map((agendamento) => agendamento.id),
        },
      },
    });

    return { message: "Agendamentos antigos removidos com sucesso" };
  }
}
