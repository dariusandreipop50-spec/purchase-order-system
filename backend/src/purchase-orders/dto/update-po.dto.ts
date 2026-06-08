import { IsEnum, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { POCategory } from '@prisma/client';
export class UpdatePurchaseOrderDto {
  @IsString() @IsOptional() title?: string;
  @IsString() @IsOptional() description?: string;
  @Type(() => Number) @Min(0.01) @IsOptional() amount?: number;
  @IsEnum(POCategory) @IsOptional() category?: POCategory;
}
