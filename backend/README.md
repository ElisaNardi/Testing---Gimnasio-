# DM GYM BACKEND - SISTEMA DE GESTIÓN DE GIMNASIO

Backend en NestJS con PostgreSQL para SISTEMA DE GESTIÓN DE GIMNASIO

# TECNOLOGÍAS:
- NestJS
- PostgreSQL
- TypeORM
- Docker
- Docker Compose

# PRERREQUISITOS:
- Node.js 
- Docker Desktop
- Docker Compose
- npm 

# Descargar Dependencias del proyecto
npm ci

# CONFIGURACIÓN DOCKER:

1. # Archivo docker-compose.yml:

version: "3.8"  //Especifica la versión de Docker Compose  

services: // Definimos los servicios
  postgres:
    image: postgres  // Usamos la imagen oficial de PostgreSQL
    container_name: gym-postgres  // Nombre del contenedor
    ports:
      - "5432:5432" // Mapeamos el puerto
    environment: // Variables de entorno para configurar PostgreSQL
      POSTGRES_USER: admin  // Usuario por defecto
      POSTGRES_PASSWORD: admin  // Contraseña por defecto
      POSTGRES_DB: db_gym  // Base de datos por defecto
    volumes:
      - postgres_data:/var/lib/postgresql/data  // Agregar volumen para persistencia

  pgadmin: // Servicio para pgAdmin
    image: dpage/pgadmin4 // Usamos la imagen oficial de pgAdmin
    container_name: gym-pgadmin  // Nombre del contenedor
    restart: always // Reiniciar siempre el contenedor si falla
    environment: // Variables de entorno para configurar pgAdmin
      PGADMIN_DEFAULT_EMAIL: admin@ejemplo.com // Email por defecto 
      PGADMIN_DEFAULT_PASSWORD: admin  // Contraseña por defecto, cone esto pueden conectarse
    ports:
      - "8080:80" // Definimos el puerto
    depends_on:
      - postgres // pgAdmin depende del servicio de PostgreSQL

volumes:
  postgres_data:  // Definimos el volumen

2. # Comandos Docker:

# Levantar servicios //En la ubicacion del .yml
docker-compose up 

# Ver estado
docker-compose ps

# Detener servicios
docker-compose down

# Ver logs
docker-compose logs -f

# Borrar lo que hay en la base de datos
docker compose down -v

3. # Accesos:
- PostgreSQL: localhost:5434
- pgAdmin: http://localhost:8080
  Email: admin@ejemplo.com
  Password: admin

# CONFIGURACIÓN NESTJS para la BD:

1. # Instalar dependencias de la BD:
npm install pg @nestjs/typeorm typeorm

2. # Configuración app.module.ts:

TypeOrmModule.forRoot({
      type: 'postgres', // Tipo de base de datos PostgreSQL
      host: 'localhost', // Usar 'localhost' para conectarse al contenedor desde la máquina host
      port: 5432, 
      username: 'admin', // Usuario mapeado en docker-compose.yml
      password: 'admin', // Contraseña mapeada en docker-compose.yml
      database: 'db_gym', // Nombre de la base de datos mapeada en docker-compose.yml
      entities: [__dirname + '/**/*.entity{.ts,.js}'], // Asegúrate de que las entidades estén correctamente ubicadas
      synchronize: true, 
    }),


# COMANDOS ÚTILES:

# Desarrollo
npm start
npm run start:dev
npm run build
npm run start:prod

# Docker
docker-compose up -d --build
docker-compose down -v
docker-compose logs postgres

# Base de datos
docker exec -it gym-postgres psql -U admin -d db_gym



# VARIABLES ENTORNO OPCIONALES (.env):
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=admin
DB_PASSWORD=admin
DB_NAME=db_gym

## 👥 Autores

- Borgo, Kevin
- Giovanardi Blanco, Felipe
- Nardi, Elisa 
- Rubio Falcon, Carolina