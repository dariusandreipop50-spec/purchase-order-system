import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto } from './dto/create-po.dto';
import { UpdatePurchaseOrderDto } from './dto/update-po.dto';
import { RejectPurchaseOrderDto } from './dto/reject-po.dto';

@UseGuards(JwtAuthGuard)
@Controller('purchase-orders')
export class PurchaseOrderController {
  constructor(private poService: PurchaseOrderService) {}
  @Post() create(@Req() req, @Body() dto: CreatePurchaseOrderDto) { return this.poService.create(req.user.id, dto); }
  @Get() findAll(@Req() req) { return this.poService.findAll(req.user); }
  @Get('approval-queue') approvalQueue(@Req() req) { return this.poService.approvalQueue(req.user); }
  @Get(':id') findOne(@Param('id') id: string) { return this.poService.findOne(id); }
  @Patch(':id') update(@Req() req, @Param('id') id: string, @Body() dto: UpdatePurchaseOrderDto) { return this.poService.update(req.user.id, id, dto); }
  @Post(':id/submit') submit(@Req() req, @Param('id') id: string) { return this.poService.submit(req.user.id, id); }
  @Post(':id/approve') approve(@Req() req, @Param('id') id: string) { return this.poService.approve(req.user, id); }
  @Post(':id/reject') reject(@Req() req, @Param('id') id: string, @Body() dto: RejectPurchaseOrderDto) { return this.poService.reject(req.user, id, dto.comment); }
  @Post(':id/invoice') invoice(@Req() req, @Param('id') id: string) { return this.poService.markAsInvoiced(req.user, id); }
}
