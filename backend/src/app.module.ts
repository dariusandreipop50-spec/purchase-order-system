import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PurchaseOrderModule } from './purchase-orders/purchase-order.module';

@Module({ imports: [AuthModule, PurchaseOrderModule] })
export class AppModule {}
