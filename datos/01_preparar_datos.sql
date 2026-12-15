-- BIBLIOTECA SQL | 2. PREPARAR LOS DATOS PARA CONSULTAS
-- Requisitos: MySQL Server 8.0 o posterior; paso 1 e importacion completados.
-- Conserva train_csv como fuente original; este archivo no la modifica.
-- Ejecuta los bloques A, B y C por separado y en orden, en la misma conexion.
-- No ejecutes todo el archivo de una vez ni ignores errores.
-- En DBeaver: usa confirmacion manual y desactiva la confirmacion automatica
-- al finalizar scripts (SQL Processing > Scripts > Commit type: No commit).
-- Configura detenerse ante el primer error; no uses Ignore/Continue.
-- Si ventas_train existe, detente: puede contener una preparacion anterior.
-- Empieza sin transacciones pendientes. Consulta LEEME.txt para reintentos.

-- BLOQUE A | COMPROBAR LA FUENTE
USE biblioteca_sql;

-- Debe devolver: 9800 | 9800 | 4922 | 2261536.7827.
SELECT COUNT(*) AS filas, COUNT(DISTINCT `Row ID`) AS ids_unicos,
       COUNT(DISTINCT `Order ID`) AS pedidos,
       SUM(`Sales`) AS ventas_registradas
FROM train_csv;

-- Si los cuatro resultados anteriores no coinciden, NO continues.

-- BLOQUE B | CREAR LA TABLA CON NOMBRES EN ESPANOL
-- Las fechas pasan de texto dia/mes/ano a DATE; el codigo postal vacio a NULL.
-- ventas contiene el importe de cada registro, no un precio unitario.
CREATE TABLE ventas_train (
    id_fila INT NOT NULL PRIMARY KEY,
    id_pedido VARCHAR(30) NOT NULL,
    fecha_pedido DATE NOT NULL,
    fecha_envio DATE NOT NULL,
    modo_envio VARCHAR(30) NOT NULL,
    id_cliente VARCHAR(20) NOT NULL,
    cliente VARCHAR(100) NOT NULL,
    segmento VARCHAR(30) NOT NULL,
    pais VARCHAR(60) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    codigo_postal VARCHAR(20) NULL,
    region VARCHAR(30) NOT NULL,
    id_producto VARCHAR(30) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    subcategoria VARCHAR(50) NOT NULL,
    producto VARCHAR(255) NOT NULL,
    ventas DECIMAL(16,4) NOT NULL
) ENGINE=InnoDB;

-- BLOQUE C | COPIAR Y COMPROBAR, SIN CONFIRMAR TODAVIA
START TRANSACTION;
INSERT INTO ventas_train (
    id_fila, id_pedido, fecha_pedido, fecha_envio, modo_envio,
    id_cliente, cliente, segmento, pais, ciudad, estado, codigo_postal,
    region, id_producto, categoria, subcategoria, producto, ventas
)
SELECT
    `Row ID`, `Order ID`,
    STR_TO_DATE(`Order Date`, '%d/%m/%Y'),
    STR_TO_DATE(`Ship Date`, '%d/%m/%Y'),
    `Ship Mode`, `Customer ID`, `Customer Name`, `Segment`,
    `Country`, `City`, `State`, NULLIF(TRIM(`Postal Code`), ''),
    `Region`, `Product ID`, `Category`, `Sub-Category`, `Product Name`, `Sales`
FROM train_csv;

-- Confirmar 9800 filas, 4922 pedidos y el total original ANTES de COMMIT.
SELECT COUNT(*) AS filas, COUNT(DISTINCT id_pedido) AS pedidos,
       SUM(ventas) AS ventas_registradas,
       MIN(fecha_pedido) AS primera_fecha, MAX(fecha_pedido) AS ultima_fecha
FROM ventas_train;
-- Esperado: 9800 | 4922 | 2261536.7827 | 2015-01-03 | 2018-12-30.

-- BLOQUE D | DECISION MANUAL EN LA MISMA CONEXION
-- Ejecutar COMMIT por separado SOLO si los controles coinciden.
-- COMMIT;
-- Ante un error o diferencia: detenerse y ejecutar ROLLBACK; antes de revisar.
-- MySQL confirma DDL como CREATE TABLE fuera de esta transaccion:
-- ROLLBACK revierte la insercion pendiente, no la tabla creada.

-- Para observar las once lineas sin codigo postal (despues de confirmar):
SELECT id_fila, ciudad, estado, codigo_postal
FROM ventas_train WHERE codigo_postal IS NULL ORDER BY id_fila;
