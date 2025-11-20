import { Body, Controller, Post } from '@nestjs/common';
import { NotificacionService} from './email_notificacion.service';
import { SendEmailDto } from './dto/send-email.dto';

@Controller('notificacion')
export class NotificacionController {
  constructor(private readonly notificacionService: NotificacionService) {}

  @Post('send')
  async sendEmail(@Body() dto: SendEmailDto) {
    return this.notificacionService.sendEmail(dto);
  }
}
