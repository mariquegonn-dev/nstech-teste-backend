-- CreateTable
CREATE TABLE "Agendamento" (
    "id" SERIAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "dataHora" TIMESTAMP(3) NOT NULL,
    "numeroContrato" TEXT NOT NULL,
    "motoristaNome" TEXT NOT NULL,
    "motoristaCpf" TEXT NOT NULL,
    "placaCaminhao" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Agendamento_pkey" PRIMARY KEY ("id")
);
