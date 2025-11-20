export class SendEmailDto {
  to: string;
  subject: string;
  template: string; // nombre del archivo .hbs
  context: Record<string, any>; // variables para reemplazar en la plantilla
}

