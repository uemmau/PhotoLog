-- CreateEnum
CREATE TYPE "EstadoSesion" AS ENUM ('agendado', 'en_edicion', 'listo_entrega', 'entregado');

-- CreateTable
CREATE TABLE "clientes" (
    "id" UUID NOT NULL,
    "nombre_completo" TEXT NOT NULL,
    "telefono" TEXT,
    "email" TEXT,
    "preferencias" TEXT,
    "notas" TEXT,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesiones" (
    "id" UUID NOT NULL,
    "cliente_id" UUID NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo_sesion" TEXT NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "ubicacion" TEXT,
    "descripcion" TEXT,
    "requerimientos" TEXT,
    "notas" TEXT,
    "estado" "EstadoSesion" NOT NULL DEFAULT 'agendado',
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sesiones_cliente_id_idx" ON "sesiones"("cliente_id");

-- AddForeignKey
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
