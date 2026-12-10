// Course structure and self-contained JOIN preparation.
const firstCard=cards.find(c=>c.id==='SELECT');
firstCard.id='SELECT / FROM';
firstCard.description='Elige las columnas con SELECT e indica la tabla de origen con FROM para responder una pregunta de negocio.';
firstCard.syntax='SELECT columna_1, columna_2\nFROM base_de_datos.tabla;';
firstCard.example='SELECT id_pedido, producto, ventas\nFROM curso_bi_train.ventas_train;';
firstCard.challenge='Muestra id_fila, cliente y ventas de la tabla ventas_train en curso_bi_train.';
firstCard.solution='SELECT id_fila, cliente, ventas\nFROM curso_bi_train.ventas_train;';
firstCard.explanation='SELECT define las columnas del resultado y FROM indica de qué tabla se obtienen los registros.';
firstCard.error='Separa las columnas con comas y coloca FROM después de la lista. No dejes una coma antes de FROM. Separa base y tabla con un punto: curso_bi_train.ventas_train.';
cards.splice(cards.findIndex(c=>c.id==='FROM'),1);
const joinSetupSQL=`CREATE DATABASE IF NOT EXISTS practica_ventas CHARACTER SET utf8mb4;
USE practica_ventas;

CREATE TABLE IF NOT EXISTS productos (
	id_producto INT PRIMARY KEY,
	producto VARCHAR(100) NOT NULL,
	categoria VARCHAR(50) NOT NULL,
	precio_unitario DECIMAL(12,2) NOT NULL
);
CREATE TABLE IF NOT EXISTS vendedores (
	id_vendedor INT PRIMARY KEY,
	nombre VARCHAR(100) NOT NULL,
	ciudad VARCHAR(100) NOT NULL
);
CREATE TABLE IF NOT EXISTS ventas (
	id_venta INT PRIMARY KEY,
	fecha DATE NOT NULL,
	id_producto INT NOT NULL,
	cantidad INT NOT NULL,
	id_vendedor INT NOT NULL,
	FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
	FOREIGN KEY (id_vendedor) REFERENCES vendedores(id_vendedor)
);

-- Conserva las tablas y registros existentes; inserta solo las claves que faltan.
INSERT INTO productos VALUES
(1, 'Smart TV LG 55"', 'TV', 2400),
(2, 'Laptop HP Pro', 'Laptops', 1950),
(3, 'iPhone 13', 'Celulares', 3900),
(4, 'Samsung Tablet A8', 'Tablets', 1100),
(5, 'AirPods Pro', 'Accesorios', 380)
ON DUPLICATE KEY UPDATE id_producto = productos.id_producto;
INSERT INTO vendedores VALUES
(1, 'Andrea', 'Bogotá'),
(2, 'Carlos', 'Medellín'),
(3, 'Sofía', 'Cali')
ON DUPLICATE KEY UPDATE id_vendedor = vendedores.id_vendedor;
INSERT INTO ventas VALUES
(1001, '2023-09-01', 1, 3, 1),
(1002, '2023-09-03', 2, 2, 2),
(1003, '2023-09-05', 3, 1, 1),
(1004, '2023-09-06', 4, 4, 3),
(1005, '2023-09-10', 5, 5, 2),
(1006, '2023-10-01', 1, 1, 1),
(1007, '2023-10-02', 2, 1, 2),
(1008, '2023-10-05', 4, 1, 3),
(1009, '2023-10-12', 3, 1, 1),
(1010, '2023-10-20', 5, 2, 1)
ON DUPLICATE KEY UPDATE id_venta = ventas.id_venta;`;
for(const card of cards)if(card.base==='practica'&&/\bJOIN\b/i.test(card.example+' '+card.solution))card.setupSql=joinSetupSQL;
