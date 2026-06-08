import { IsNotEmpty, IsString } from 'class-validator';
export class RejectPurchaseOrderDto { @IsString() @IsNotEmpty() comment: string; }
