-- BIBLIOTECA SQL | 1. CREAR LA TABLA DE IMPORTACION
-- Requisitos: MySQL Server 8.0 o posterior y un cliente como DBeaver Community.
-- No necesitas haber realizado un curso. Lee LEEME.txt antes de comenzar.
-- Necesitas permisos CREATE e INSERT en biblioteca_sql.
-- Usa una conexion sin cambios pendientes: CREATE DATABASE/TABLE confirma DDL.
-- Este archivo no borra ni reemplaza datos existentes.
-- Si train_csv ya existe, detente y revisa su contenido; no repitas la carga.
-- Ejecuta primero SOLO el bloque A. Importa el CSV y despues ejecuta el B.

-- BLOQUE A | CREAR LA BASE Y LA TABLA VACIA
CREATE DATABASE IF NOT EXISTS biblioteca_sql
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE biblioteca_sql;

-- Encabezados identicos a train.csv para facilitar el mapeo en DBeaver.
-- Fechas como texto: se preserva dd/mm/aaaa hasta el paso de conversion.
-- Codigo postal como texto: no es una cantidad y puede faltar.
-- Sales tiene hasta cuatro decimales; no redondear durante la carga.
CREATE TABLE train_csv (
    `Row ID` INT NOT NULL PRIMARY KEY,
    `Order ID` VARCHAR(30) NOT NULL,
    `Order Date` VARCHAR(10) NOT NULL,
    `Ship Date` VARCHAR(10) NOT NULL,
    `Ship Mode` VARCHAR(30) NOT NULL,
    `Customer ID` VARCHAR(20) NOT NULL,
    `Customer Name` VARCHAR(100) NOT NULL,
    `Segment` VARCHAR(30) NOT NULL,
    `Country` VARCHAR(60) NOT NULL,
    `City` VARCHAR(100) NOT NULL,
    `State` VARCHAR(100) NOT NULL,
    `Postal Code` VARCHAR(20) NULL,
    `Region` VARCHAR(30) NOT NULL,
    `Product ID` VARCHAR(30) NOT NULL,
    `Category` VARCHAR(50) NOT NULL,
    `Sub-Category` VARCHAR(50) NOT NULL,
    `Product Name` VARCHAR(255) NOT NULL,
    `Sales` DECIMAL(16,4) NOT NULL
) ENGINE=InnoDB;

-- AHORA detenerse: importar train.csv con el asistente de DBeaver.
-- Ruta: train_csv > clic derecho > Import Data > CSV.
-- Archivo descomprimido, UTF-8, separador coma, comillas dobles,
-- encabezados en primera fila. Mantener las 18 columnas y su orden/mapeo.
-- Destino: tabla EXISTENTE biblioteca_sql.train_csv.
-- No activar reemplazo ni vaciado de tablas.
-- BLOQUE B | CONTROL DESPUES DE IMPORTAR
-- Selecciona y ejecuta SOLO este SELECT despues de terminar la importacion:
SELECT COUNT(*) AS filas,
       COUNT(DISTINCT `Order ID`) AS pedidos,
       SUM(`Sales`) AS ventas_registradas
FROM train_csv;
-- Antes de importar: 0 filas. Despues: 9800 | 4922 | 2261536.7827.
-- Continuar con 01_preparar_datos.sql solo si coincide.
