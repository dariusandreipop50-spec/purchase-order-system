import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { POAction, POCategory, POStatus, Role } from '@prisma/client';
import { CreatePurchaseOrderDto } from './dto/create-po.dto';
import { UpdatePurchaseOrderDto } from './dto/update-po.dto';

@Injectable()
export class PurchaseOrderService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreatePurchaseOrderDto) {
    const po = await this.prisma.purchaseOrder.create({
      data: {
        ...dto,
        creatorId: userId,
        status: POStatus.DRAFT,
      },
    });

    await this.addHistory(
      po.id,
      userId,
      POAction.CREATED,
      null,
      POStatus.DRAFT,
    );

    return po;
  }

  async findAll(user: any) {
    return this.prisma.purchaseOrder.findMany({
      where: user.role === Role.ADMIN ? {} : { creatorId: user.id },
      include: { creator: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approvalQueue(user: any) {
    let statuses: POStatus[] = [];

    if (user.role === Role.MANAGER) {
      statuses = [POStatus.PENDING_MANAGER_APPROVAL];
    }

    if (user.role === Role.IT) {
      statuses = [POStatus.PENDING_IT_VALIDATION];
    }

    if (user.role === Role.FINANCE) {
      statuses = [POStatus.PENDING_FINANCE_APPROVAL];
    }

    if (user.role === Role.ADMIN) {
      statuses = [
        POStatus.PENDING_MANAGER_APPROVAL,
        POStatus.PENDING_IT_VALIDATION,
        POStatus.PENDING_FINANCE_APPROVAL,
      ];
    }

    return this.prisma.purchaseOrder.findMany({
      where: { status: { in: statuses } },
      include: { creator: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: {
        creator: true,
        approvalHistory: {
          include: { actor: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!po) {
      throw new NotFoundException('Purchase Order not found');
    }

    return po;
  }

  async update(userId: string, poId: string, dto: UpdatePurchaseOrderDto) {
    const po = await this.getPO(poId);

    if (po.creatorId !== userId) {
      throw new ForbiddenException('Only the creator can edit this PO');
    }

    const editableStatuses: POStatus[] = [
      POStatus.DRAFT,
      POStatus.NEEDS_REWORK,
    ];

    if (!editableStatuses.includes(po.status)) {
      throw new BadRequestException('Only draft or rework POs can be edited');
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: dto,
    });

    await this.addHistory(poId, userId, POAction.UPDATED, po.status, po.status);

    return updated;
  }

  async submit(userId: string, poId: string) {
    const po = await this.getPO(poId);

    if (po.creatorId !== userId) {
      throw new ForbiddenException('Only creator can submit');
    }

    const submittableStatuses: POStatus[] = [
      POStatus.DRAFT,
      POStatus.NEEDS_REWORK,
    ];

    if (!submittableStatuses.includes(po.status)) {
      throw new BadRequestException('PO cannot be submitted from this status');
    }

    const nextStatus = this.getInitialStatus(Number(po.amount), po.category);

    const updated = await this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: nextStatus },
    });

    await this.addHistory(
      poId,
      userId,
      po.status === POStatus.DRAFT ? POAction.SUBMITTED : POAction.RESUBMITTED,
      po.status,
      nextStatus,
    );

    return updated;
  }

  async approve(user: any, poId: string) {
    const po = await this.getPO(poId);

    this.validateApprover(user.role, po.status);

    const nextStatus = this.getNextStatus(po.status, po.category);

    const updated = await this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: nextStatus },
    });

    await this.addHistory(
      poId,
      user.id,
      POAction.APPROVED,
      po.status,
      nextStatus,
    );

    return updated;
  }

  async reject(user: any, poId: string, comment: string) {
    const po = await this.getPO(poId);

    this.validateApprover(user.role, po.status);

    if (!comment) {
      throw new BadRequestException('Reject comment is required');
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: POStatus.NEEDS_REWORK },
    });

    await this.addHistory(
      poId,
      user.id,
      POAction.REJECTED,
      po.status,
      POStatus.NEEDS_REWORK,
      comment,
    );

    return updated;
  }

  async markAsInvoiced(user: any, poId: string) {
    const invoiceRoles: Role[] = [Role.FINANCE, Role.ADMIN];

    if (!invoiceRoles.includes(user.role)) {
      throw new ForbiddenException('Only finance can invoice');
    }

    const po = await this.getPO(poId);

    if (po.status !== POStatus.APPROVED) {
      throw new BadRequestException('Only approved POs can be invoiced');
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: POStatus.INVOICED },
    });

    await this.addHistory(
      poId,
      user.id,
      POAction.INVOICED,
      po.status,
      POStatus.INVOICED,
    );

    return updated;
  }

  private getInitialStatus(amount: number, category: POCategory): POStatus {
    if (amount >= 100) {
      return POStatus.PENDING_MANAGER_APPROVAL;
    }

    if (category === POCategory.IT_EQUIPMENT) {
      return POStatus.PENDING_IT_VALIDATION;
    }

    return POStatus.PENDING_FINANCE_APPROVAL;
  }

  private getNextStatus(status: POStatus, category: POCategory): POStatus {
    if (status === POStatus.PENDING_MANAGER_APPROVAL) {
      return category === POCategory.IT_EQUIPMENT
        ? POStatus.PENDING_IT_VALIDATION
        : POStatus.PENDING_FINANCE_APPROVAL;
    }

    if (status === POStatus.PENDING_IT_VALIDATION) {
      return POStatus.PENDING_FINANCE_APPROVAL;
    }

    if (status === POStatus.PENDING_FINANCE_APPROVAL) {
      return POStatus.APPROVED;
    }

    throw new BadRequestException('Invalid approval step');
  }

  private validateApprover(role: Role, status: POStatus) {
    const pendingStatuses: POStatus[] = [
      POStatus.PENDING_MANAGER_APPROVAL,
      POStatus.PENDING_IT_VALIDATION,
      POStatus.PENDING_FINANCE_APPROVAL,
    ];

    if (!pendingStatuses.includes(status)) {
      throw new BadRequestException('PO is not pending approval');
    }

    if (role === Role.ADMIN) {
      return;
    }

    if (
      status === POStatus.PENDING_MANAGER_APPROVAL &&
      role !== Role.MANAGER
    ) {
      throw new ForbiddenException('Manager approval required');
    }

    if (status === POStatus.PENDING_IT_VALIDATION && role !== Role.IT) {
      throw new ForbiddenException('IT validation required');
    }

    if (
      status === POStatus.PENDING_FINANCE_APPROVAL &&
      role !== Role.FINANCE
    ) {
      throw new ForbiddenException('Finance approval required');
    }
  }

  private async getPO(poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
    });

    if (!po) {
      throw new NotFoundException('Purchase Order not found');
    }

    return po;
  }

  private addHistory(
    purchaseOrderId: string,
    actorId: string,
    action: POAction,
    fromStatus: POStatus | null,
    toStatus: POStatus,
    comment?: string,
  ) {
    return this.prisma.approvalHistory.create({
      data: {
        purchaseOrderId,
        actorId,
        action,
        fromStatus,
        toStatus,
        comment,
      },
    });
  }
}