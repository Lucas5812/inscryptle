SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS cartas CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE cartas;

CREATE TABLE IF NOT EXISTS cartas (
  id          INT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  power       VARCHAR(20)  NOT NULL,            -- número ou 'Variável'
  health      INT NOT NULL,
  costamount  INT NOT NULL,
  costtype    ENUM('sangue','ossos','nenhum') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tribos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sigilos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS caracteristicas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carta_tribo (
  cartaid INT NOT NULL,
  triboid INT NOT NULL,
  PRIMARY KEY (cartaid, triboid),
  FOREIGN KEY (cartaid) REFERENCES cartas(id) ON DELETE CASCADE,
  FOREIGN KEY (triboid) REFERENCES tribos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carta_sigilo (
  cartaid  INT NOT NULL,
  sigiloid INT NOT NULL,
  PRIMARY KEY (cartaid, sigiloid),
  FOREIGN KEY (cartaid)  REFERENCES cartas(id)  ON DELETE CASCADE,
  FOREIGN KEY (sigiloid) REFERENCES sigilos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carta_caracteristica (
  cartaid          INT NOT NULL,
  caracteristicaid INT NOT NULL,
  PRIMARY KEY (cartaid, caracteristicaid),
  FOREIGN KEY (cartaid)          REFERENCES cartas(id)          ON DELETE CASCADE,
  FOREIGN KEY (caracteristicaid) REFERENCES caracteristicas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Dados iniciais (só entram se o banco ainda estiver vazio)
INSERT IGNORE INTO cartas VALUES
  (1,'Víbora','1',1,2,'sangue'),
  (2,'Lobo Alfa','1',2,5,'ossos'),
  (3,'Amálgama','3',3,2,'sangue'),
  (4,'Ameba','1',2,2,'ossos'),
  (5,'Formiga','Variável',2,1,'sangue'),
  (6,'Formiga-Rainha','Variável',3,2,'sangue'),
  (7,'Morcego','2',1,4,'ossos'),
  (8,'Castor','1',4,2,'sangue'),
  (9,'Abelha','1',1,0,'nenhum'),
  (10,'Colmeia','0',2,1,'sangue'),
  (11,'Sabujo','2',3,2,'sangue'),
  (12,'Rã-touro','1',2,1,'sangue'),
  (13,'Lobo Enjaulado','0',6,0,'nenhum'),
  (14,'Gato','0',1,1,'sangue'),
  (15,'Gato Morto-Vivo','3',6,0,'nenhum'),
  (16,'Barata','1',1,4,'ossos'),
  (17,'Coiote','2',1,4,'ossos'),
  (18,'Daus','2',2,2,'sangue'),
  (19,'Cauda','0',2,0,'nenhum'),
  (20,'Alce','2',4,2,'sangue'),
  (21,'Filhote de Alce','1',1,1,'sangue'),
  (22,'Ratos-do-campo','2',2,2,'sangue'),
  (23,'Lagartixa','1',1,0,'nenhum'),
  (24,'Cabra Preta','0',1,1,'sangue'),
  (25,'Urso','4',6,3,'sangue'),
  (26,'Criança 13','0',1,1,'sangue'),
  (27,'Martim-pescador','1',1,1,'sangue'),
  (28,'Larvas Cadavéricas','1',2,5,'ossos'),
  (29,'Pega-Rabuda','1',1,2,'sangue'),
  (30,'Louva-a-Deus','1',1,1,'sangue'),
  (31,'Louva-a-Deus Rei','1',1,1,'sangue'),
  (32,'Toupeira','0',4,1,'sangue'),
  (33,'Homem-toupeira','0',6,1,'sangue'),
  (34,'Alce','3',7,3,'sangue'),
  (35,'Larva-Esdrúxula','0',3,1,'sangue'),
  (36,'Pupa-Esdrúxula','0',3,0,'nenhum'),
  (37,'Homem-mariposa','7',3,0,'nenhum'),
  (38,'Mula-de-carga','0',5,0,'nenhum'),
  (39,'Gambá','1',1,2,'ossos'),
  (40,'Lontra','1',1,1,'sangue'),
  (41,'Ouroboros','1',1,2,'sangue'),
  (42,'Rato de Mochila','2',2,2,'sangue'),
  (43,'Porco-espinho','1',2,1,'sangue'),
  (44,'Antilocapra','1',3,2,'sangue'),
  (45,'Coelho','0',1,0,'nenhum'),
  (46,'Rei dos Ratos','2',1,2,'sangue'),
  (47,'Cascavel','3',1,6,'ossos'),
  (48,'Corvo','2',3,2,'sangue'),
  (49,'Ovo de Corvo','0',2,1,'sangue'),
  (50,'Tubarão-branco','4',2,3,'sangue'),
  (51,'Escincido','1',2,1,'sangue'),
  (52,'Cauda Contorcida','0',2,0,'nenhum'),
  (53,'Cangambá','0',3,1,'sangue'),
  (54,'Tartaruga-mordedora','1',6,2,'sangue'),
  (55,'Espinha-de-Caribu','1',2,4,'ossos'),
  (56,'Pardal','1',2,1,'sangue'),
  (57,'Tentáculo do Sino','Variável',3,1,'sangue'),
  (58,'Tentáculo de Cartas','Variável',1,1,'sangue'),
  (59,'Tentáculo Espelho','Variável',3,1,'sangue'),
  (60,'Esquilo','0',1,0,'nenhum'),
  (61,'Arminho','1',3,1,'sangue'),
  (62,'Cauda de Penas','0',2,0,'nenhum'),
  (63,'Cauda Peluda','0',2,0,'nenhum'),
  (64,'Perna Contorcida','0',2,0,'nenhum'),
  (65,'Urayuli','7',7,4,'sangue'),
  (66,'Urubu','3',3,8,'ossos'),
  (67,'Toca','0',2,1,'sangue'),
  (68,'Lobo','3',2,2,'sangue'),
  (69,'Filhote de Lobo','1',1,1,'sangue'),
  (70,'Argolídeo','0',1,1,'sangue'),
  (71,'Percervejo','1',2,2,'ossos'),
  (72,'Lobo Franzino','2',2,1,'sangue');

INSERT IGNORE INTO tribos VALUES
  (1,'Réptil',NULL),
  (2,'Canídeo',NULL),
  (3,'Ave',NULL),
  (4,'Inseto',NULL),
  (5,'Ungulado',NULL),
  (6,'Esquilo',NULL);

INSERT IGNORE INTO sigilos VALUES
  (1,'Toque da Morte',NULL),
  (2,'Líder',NULL),
  (3,'Amorfo',NULL),
  (4,'Formigueiro',NULL),
  (5,'Aéreo',NULL),
  (6,'Construção de Barragens',NULL),
  (7,'Alma de Abelha',NULL),
  (8,'Cão de Guarda',NULL),
  (9,'Salto Pujante',NULL),
  (10,'Muitas Vidas',NULL),
  (11,'Imortalidade',NULL),
  (12,'Amante de Sinos',NULL),
  (13,'Veloz',NULL),
  (14,'Fecundidade',NULL),
  (15,'Sacrifício Digno',NULL),
  (16,'Papa-cadáver',NULL),
  (17,'Golpe Bifurcado',NULL),
  (18,'Golpe Trifurcado',NULL),
  (19,'Escavador',NULL),
  (20,'Vigor',NULL),
  (21,'Infante',NULL),
  (22,'Aquático',NULL),
  (23,'Porta-coisas',NULL),
  (24,'Espinhos afiados',NULL),
  (25,'Colheita de Ossos',NULL),
  (26,'Cauda Solta',NULL),
  (27,'Fedor',NULL),
  (28,'Toca do Coelho',NULL),
  (29,'Colecionador',NULL);

INSERT IGNORE INTO caracteristicas VALUES
  (1,'Mata Sobreviventes',NULL),
  (2,'Formiga',NULL),
  (3,'Terreno',NULL),
  (4,'Cabra',NULL),
  (5,'Incortável',NULL),
  (6,'Satisfaz o Ordálio do Anel',NULL),
  (7,'Sem Ocaso',NULL);

INSERT IGNORE INTO carta_tribo VALUES
  (1,1),
  (2,2),
  (3,3),
  (5,4),
  (6,4),
  (9,4),
  (10,4),
  (11,2),
  (12,1),
  (13,2),
  (16,4),
  (17,2),
  (20,5),
  (21,5),
  (23,1),
  (24,5),
  (26,5),
  (27,3),
  (28,4),
  (29,3),
  (30,4),
  (31,4),
  (34,5),
  (35,4),
  (36,4),
  (37,4),
  (38,5),
  (41,1),
  (44,5),
  (47,1),
  (48,3),
  (49,3),
  (51,1),
  (52,1),
  (54,1),
  (55,5),
  (56,3),
  (60,6),
  (66,3),
  (68,2),
  (69,2),
  (70,4),
  (71,4),
  (72,2),
  (3,2),
  (3,4),
  (3,1),
  (3,5),
  (3,6);

INSERT IGNORE INTO carta_sigilo VALUES
  (1,1),
  (2,2),
  (4,3),
  (6,4),
  (7,5),
  (8,6),
  (9,5),
  (10,7),
  (11,8),
  (12,9),
  (14,10),
  (16,11),
  (18,12),
  (20,13),
  (21,13),
  (22,14),
  (24,15),
  (26,10),
  (27,5),
  (28,16),
  (29,5),
  (30,17),
  (31,18),
  (32,19),
  (33,19),
  (34,20),
  (35,21),
  (36,21),
  (37,5),
  (38,13),
  (40,22),
  (41,11),
  (42,23),
  (43,24),
  (44,13),
  (46,25),
  (48,5),
  (49,21),
  (50,22),
  (51,26),
  (53,27),
  (55,13),
  (56,5),
  (66,5),
  (67,28),
  (69,21),
  (71,27),
  (21,21),
  (27,22),
  (29,29),
  (33,9),
  (44,17),
  (55,1);

INSERT IGNORE INTO carta_caracteristica VALUES
  (1,1),
  (5,2),
  (6,2),
  (13,3),
  (24,4),
  (38,5),
  (41,6),
  (55,1),
  (61,7),
  (70,1),
  (72,7),
  (13,7);

CREATE DATABASE IF NOT EXISTS jogo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE jogo;

CREATE TABLE IF NOT EXISTS desafiosdiarios (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  `Date`  DATE NOT NULL UNIQUE,
  cartaid INT  NOT NULL
) ENGINE=InnoDB;

CREATE DATABASE IF NOT EXISTS ocasos CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE ocasos;

CREATE TABLE IF NOT EXISTS usuarios (
  usuarioid INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(50)  NOT NULL UNIQUE,
  email     VARCHAR(100) NOT NULL UNIQUE,
  senha     VARCHAR(255) NOT NULL,             -- hash bcrypt (60 chars), nunca a senha pura
  tipo      ENUM('Jogador','Admin') NOT NULL DEFAULT 'Jogador'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS partidas (
  partidaid  INT AUTO_INCREMENT PRIMARY KEY,
  usuarioid  INT NOT NULL,
  desafioid  INT NOT NULL,                     -- jogo.desafiosdiarios.id
  datainicio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  datafim    DATETIME NULL,
  concluido  TINYINT(1) NOT NULL DEFAULT 0,
  tentativas INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_partida_usuario_desafio (usuarioid, desafioid),  -- 1 partida por pessoa por dia
  FOREIGN KEY (usuarioid) REFERENCES usuarios(usuarioid) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS palpites (
  palpiteid   INT AUTO_INCREMENT PRIMARY KEY,
  partidaid   INT NOT NULL,
  cartaid     INT NOT NULL,                    -- cartas.cartas.id
  datapalpite DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_palpite_partida_carta (partidaid, cartaid),      -- não conta a mesma carta duas vezes
  FOREIGN KEY (partidaid) REFERENCES partidas(partidaid) ON DELETE CASCADE
) ENGINE=InnoDB;
