import { IsEnum, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { POCategory } from '@prisma/client';
export class CreatePurchaseOrderDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsOptional() description?: string;
  @Type(() => Number) @Min(0.01) amount: number;
  @IsEnum(POCategory) category: POCategory;
}
