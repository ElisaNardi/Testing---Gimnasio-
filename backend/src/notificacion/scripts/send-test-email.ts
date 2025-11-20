// Load dotenv from project root and module-specific env before importing app modules
try {
  require('dotenv').config();
} catch (e) {}
try {
  require('dotenv').config({ path: 'src/notificacion/.env' });
} catch (e) {}

// Helper: trim env vars
function trimEnvVar(name: string) {
  const v = process.env[name];
  if (typeof v === 'string') {
    const t = v.trim().replace(/^\"|\"$/g, '');
    process.env[name] = t;
    return t;
  }
  return v;
}
// Variables de entorno trimadas
trimEnvVar('MAIL_HOST');
trimEnvVar('MAIL_PORT');
trimEnvVar('MAIL_USER');
trimEnvVar('MAIL_PASS');

// Importa todas las dependencias de sistema de archivos necesarias
import * as fs from 'fs';
import * as path from 'path';

function loadEnvFile(filepath: string) {
  try {
    const abs = path.resolve(process.cwd(), filepath);
    if (!fs.existsSync(abs)) return;
    const content = fs.readFileSync(abs, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const l = line.trim();
      if (!l || l.startsWith('#')) continue;
      const idx = l.indexOf('=');
      if (idx === -1) continue;
      const key = l.slice(0, idx).trim();
      let val = l.slice(idx + 1).trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      // Si ya no está presente o es el placeholder '...'
      if (!process.env[key] || process.env[key] === '...') {
        process.env[key] = val;
      }
    }
  } catch (err) {
  }
}

if (!process.env.MAIL_HOST || process.env.MAIL_HOST === '...') {
  // Intentar módulo específico primero, luego raíz
  loadEnvFile('src/notificacion/.env');
  loadEnvFile('.env');
  // 
  trimEnvVar('MAIL_HOST');
  trimEnvVar('MAIL_PORT');
  trimEnvVar('MAIL_USER');
  trimEnvVar('MAIL_PASS');
}

(async () => {
  // Log de variables de entorno cargadas
  console.log('[send-test-email] MAIL_HOST=', process.env.MAIL_HOST || '...');
  console.log('[send-test-email] MAIL_PORT=', process.env.MAIL_PORT || '...');
  console.log('[send-test-email] MAIL_USER=', process.env.MAIL_USER || '...');
  console.log('[send-test-email] MAIL_PASS=', process.env.MAIL_PASS ? '***masked***' : '(empty)');
  // Valida variables de entorno esenciales
  if (!process.env.MAIL_HOST) {
    console.error('[send-test-email]  MAIL_HOST no está cargado. Revisa tu env');
    process.exit(1);
  }

  // Decide destination: prefer TEST_EMAIL_TO, but avoid obvious placeholders
  let toEnv = process.env.TEST_EMAIL_TO;
  const mailUser = process.env.MAIL_USER;
  const placeholderPattern = /(example|correo\.test|test|\.\.\.)/i;
  if (!toEnv || placeholderPattern.test(toEnv)) {
    console.warn(`[send-test-email] TEST_EMAIL_TO no está definido o parece un placeholder (${toEnv}). Usaré MAIL_USER=${mailUser} como destino de prueba.`);
    toEnv = mailUser;
  }


  // Importa los módulos de la aplicación dinámicamente después de que dotenv se haya cargado para evitar problemas de elevación de importación
  const { NestFactory } = require('@nestjs/core');
  const { AppModule } = require('../../app.module');
  const { NotificacionService } = require('../email_notificacion.service');

  const app = await NestFactory.createApplicationContext(AppModule);
  const service = app.get(NotificacionService);

  try {
    console.log('[send-test-email] Verificando transportador SMTP...');
    await service.verifyTransport();
    console.log('[send-test-email] Transportador OK, enviando email de prueba...');
  } catch (err) {
    console.error('[send-test-email] Falló verificación del transportador:', err);
    await app.close();
    process.exit(1);
  }

  try {
    await service.sendEmail({
      to: toEnv || 'kevinborgo7@gmail.com',
      subject: 'Test Email',
      template: 'recordatorio',
      context: {
        nombre: 'Kevin',
        diasRestantes: 5,
        diasRestantesPlural: 'días',
        fechaVencimientoFormatted: '04/02/2026',
        plan: '3 días',
        monto: 38000,
      }
    });
    console.log('Email enviado');
  } catch (err) {
    console.error('[send-test-email] Error enviando email de prueba:', err);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
})();
