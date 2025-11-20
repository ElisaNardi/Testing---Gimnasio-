import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class TemplateService {
  // Prefer template folder next to this file, but support common runtime layouts
  private readonly candidateTemplateDirs = [
    path.join(__dirname, 'templates'), // when running from src with ts-node
    path.join(process.cwd(), 'src', 'notificacion', 'templates'), // dev cwd layout
    path.join(process.cwd(), 'dist', 'src', 'notificacion', 'templates'), // some build layouts
    path.join(process.cwd(), 'dist', 'notificacion', 'templates'), // compiled dist layout
  ];

  renderTemplate(templateName: string, context: Record<string, any>): string {
    const tried: string[] = [];
    for (const dir of this.candidateTemplateDirs) {
      const filePath = path.join(dir, `${templateName}.hbs`);
      tried.push(filePath);
      if (fs.existsSync(filePath)) {
        const templateSource = fs.readFileSync(filePath, 'utf8');
        const compiledTemplate = handlebars.compile(templateSource);
        return compiledTemplate(context);
      }
    }

    // If we get here, none of the candidate paths had the template
    const available = this.candidateTemplateDirs
      .map(d => {
        try {
          return fs.existsSync(d) ? fs.readdirSync(d).join(',') : '(no dir)';
        } catch (e) {
          return '(error)';
        }
      })
      .join(' | ');

    // Provide a helpful error listing attempted paths and what was found
    throw new NotFoundException(
      `Template ${templateName} no encontrado. Paths intentados: ${tried.join('; ')}. Contenido de dirs: ${available}`,
    );
  }
}
