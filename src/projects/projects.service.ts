import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '../generated/prisma/client';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  // Create a new project
  async create(data: Prisma.ProjectCreateInput) {
    return this.prisma.project.create({ data });
  }

  // Get all projects
  async findAll() {
    return this.prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get one project by ID
  async findOne(id: string) {
    return this.prisma.project.findUnique({ where: { id } });
  }

  async remove(id: string) {
    return this.prisma.project.delete({ where: { id } });
  }

  //associate project with client
  async update(id: string, data: Prisma.ProjectUpdateInput) {
    return this.prisma.project.update({
      where: { id },
      data,
    });
  }

  async addResource(projectId: string, userId: string, hourlyRate: number) {
    return this.prisma.projectResource.create({
      data: {
        projectId,
        userId,
        hourlyRate: hourlyRate || 0, 
      },
    });
  }
}