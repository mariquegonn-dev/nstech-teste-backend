import { Agendamento } from "../models/agendamento";
import { addDays } from "date-fns";
import { AgendamentoServiceForTests } from "../services/agendamentoServiceForTests";
import { CriarAgendamentoForTestDto } from "../controllers/dto";

describe("Agendamento Service", () => {
  let service: AgendamentoServiceForTests;
  let agendamento: CriarAgendamentoForTestDto;

  beforeEach(() => {
    service = new AgendamentoServiceForTests();
    agendamento = {
      id: "1",
      status: "pendente",
      motoristaNome: "João",
      motoristaCpf: "12345678900",
      placaCaminhao: "ABC-1234",
      numeroContrato: "CT123",
      dataHora: new Date("2024-09-15T10:00:00Z"),
    };
  });

  it("Deve criar um novo agendamento", () => {
    const novoAgendamento = service.criarAgendamento(agendamento);
    expect(novoAgendamento).toEqual(agendamento);
  });

  it("Não deve permitir agendamento se o motorista tem um agendamento pendente ou atrasado", () => {
    service.criarAgendamento(agendamento);
    const novoAgendamento = { ...agendamento, id: "2" };
    expect(() => service.criarAgendamento(novoAgendamento)).toThrow(
      "Conflito de agendamento"
    );
  });

  it("Não deve permitir agendamento de dois motoristas no mesmo horário", () => {
    service.criarAgendamento(agendamento);
    const outroAgendamento = {
      ...agendamento,
      id: "2",
      motoristaCpf: "98765432100",
    };
    expect(() => service.criarAgendamento(outroAgendamento)).toThrow(
      "Conflito de agendamento"
    );
  });

  it("Deve alterar o status de um agendamento", () => {
    service.criarAgendamento(agendamento);
    const atualizado = service.alterarStatus({
      id: agendamento.id,
      status: "concluido",
    });
    expect(atualizado.status).toBe("concluido");
  });

  it("Não deve permitir cancelar um agendamento concluído", () => {
    service.criarAgendamento(agendamento);
    service.alterarStatus({ id: agendamento.id, status: "concluido" });
    expect(() =>
      service.alterarStatus({ id: agendamento.id, status: "cancelado" })
    ).toThrow("Não é possível cancelar um agendamento já concluído");
  });

  it("Não deve permitir alterar um agendamento cancelado", () => {
    service.criarAgendamento(agendamento);
    service.alterarStatus({ id: agendamento.id, status: "cancelado" });
    expect(() =>
      service.alterarStatus({ id: agendamento.id, status: "concluido" })
    ).toThrow("Não é possível alterar um agendamento cancelado");
  });
});

describe("Agendamento Service - Filtros", () => {
  let service: AgendamentoServiceForTests;

  let agendamento1: CriarAgendamentoForTestDto;
  let agendamento2: CriarAgendamentoForTestDto;
  let agendamento3: CriarAgendamentoForTestDto;

  beforeEach(() => {
    service = new AgendamentoServiceForTests();
    Agendamento.resetSequence();

    agendamento1 = {
      id: "1",
      motoristaNome: "João",
      motoristaCpf: "12345678900",
      placaCaminhao: "ABC-1234",
      numeroContrato: "CT123",
      dataHora: new Date("2024-09-15T10:00:00Z"),
      status: "concluido",
    };

    agendamento2 = {
      id: "2",
      motoristaNome: "Pedro",
      motoristaCpf: "98765432100",
      placaCaminhao: "XYZ-5678",
      numeroContrato: "CT456",
      dataHora: new Date("2024-09-16T11:00:00Z"),
      status: "atrasado",
    };

    agendamento3 = {
      id: "3",
      motoristaNome: "João",
      motoristaCpf: "12345678900",
      placaCaminhao: "ABC-1234",
      numeroContrato: "CT789",
      dataHora: new Date("2024-09-17T12:00:00Z"),
      status: "pendente",
    };

    service.criarAgendamento(agendamento1);
    service.criarAgendamento(agendamento2);
    service.criarAgendamento(agendamento3);
  });

  it("Deve listar todos os agendamentos sem filtro", () => {
    const agendamentos = service.listarAgendamentos();

    expect(agendamentos.length).toBe(3);
  });

  it("Deve filtrar agendamentos por dia específico", () => {
    const agendamentos = service.listarAgendamentos({
      data: new Date("2024-09-15T10:00:00Z").toISOString(),
    });
    expect(agendamentos.length).toBe(1);
    expect(agendamentos[0].id).toBe("1");
  });

  it("Deve filtrar agendamentos por status", () => {
    const agendamentosPendente = service.listarAgendamentos({
      status: "pendente",
    });

    expect(agendamentosPendente.length).toBe(1);
    expect(agendamentosPendente[0].status).toBe("pendente");

    const agendamentosConcluido = service.listarAgendamentos({
      status: "concluido",
    });
    expect(agendamentosConcluido.length).toBe(1);
    expect(agendamentosConcluido[0].status).toBe("concluido");
  });

  it("Deve filtrar agendamentos por motorista (CPF)", () => {
    const agendamentosMotorista = service.listarAgendamentos({
      motoristaCpf: "12345678900",
    });
    expect(agendamentosMotorista.length).toBe(2);
    expect(agendamentosMotorista[0].motoristaCpf).toBe("12345678900");
    expect(agendamentosMotorista[1].motoristaCpf).toBe("12345678900");
  });

  it("Deve filtrar agendamentos por dia, status e motorista ao mesmo tempo", () => {
    const agendamentos = service.listarAgendamentos({
      data: new Date("2024-09-17T12:00:00Z").toISOString(),
      status: "pendente",
      motoristaCpf: "12345678900",
    });
    expect(agendamentos.length).toBe(1);
    expect(agendamentos[0].id).toBe("3");
  });
});

describe("Agendamento Service - Remover Agendamentos Antigos", () => {
  let service: AgendamentoServiceForTests;

  let agendamento1: CriarAgendamentoForTestDto;
  let agendamento2: CriarAgendamentoForTestDto;
  let agendamento3: CriarAgendamentoForTestDto;

  beforeEach(() => {
    service = new AgendamentoServiceForTests();
    Agendamento.resetSequence();

    agendamento1 = {
      id: "1",
      motoristaNome: "João",
      motoristaCpf: "12345678900",
      placaCaminhao: "ABC-1234",
      numeroContrato: "CT123",
      dataHora: addDays(new Date(), -4),
      status: "pendente",
    };

    agendamento2 = {
      id: "2",
      motoristaNome: "Pedro",
      motoristaCpf: "98765432100",
      placaCaminhao: "XYZ-5678",
      numeroContrato: "CT456",
      dataHora: addDays(new Date(), -2),
      status: "concluido",
    };

    agendamento3 = {
      id: "3",
      motoristaNome: "Maria",
      motoristaCpf: "11122233344",
      placaCaminhao: "JKL-9101",
      numeroContrato: "CT789",
      dataHora: new Date(),
      status: "atrasado",
    };

    service.criarAgendamento(agendamento1);
    service.criarAgendamento(agendamento2);
    service.criarAgendamento(agendamento3);
  });

  it("Deve remover agendamentos com mais de 3 dias", () => {
    service.removerAgendamentosAntigos();
    const agendamentos = service.listarAgendamentos({});

    expect(agendamentos.length).toBe(2);
    expect(agendamentos.find((a) => a.id === "1")).toBeUndefined();
    expect(agendamentos.find((a) => a.id === "2")).toBeDefined();
    expect(agendamentos.find((a) => a.id === "3")).toBeDefined();
  });
});
