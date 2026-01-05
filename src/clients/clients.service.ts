import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '../generated/prisma/client';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  create(data: Prisma.ClientCreateInput) {
    return this.prisma.client.create({ data });
  }

  findAll() {
    return this.prisma.client.findMany({
      include: { projects: true }, //see which projects belong to this client
    });
  }

  findOne(id: string) {
    return this.prisma.client.findUnique({
      where: { id },
      include: { projects: true },
    });
  }
}