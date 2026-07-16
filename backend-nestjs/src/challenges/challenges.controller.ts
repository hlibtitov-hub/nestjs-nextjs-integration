import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthenticatedUser } from '../common/decorators/authenticated-user.decorator';
import type { AuthenticatedUser as AuthenticatedUserPayload } from '../common/interfaces/authenticated-user.interface';

@Controller('challenges')
@UseGuards(JwtAuthGuard)
@Roles('manager')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get()
  async findAll(@AuthenticatedUser() _user: AuthenticatedUserPayload) {
    return this.challengesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.challengesService.findOne(id);
  }

  @Post()
  async create(
    @Body() dto: CreateChallengeDto,
    @AuthenticatedUser() user: AuthenticatedUserPayload,
  ) {
    return this.challengesService.create(dto, user.id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateChallengeDto,
    @AuthenticatedUser() user: AuthenticatedUserPayload,
  ) {
    return this.challengesService.update(id, dto, user.id);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @AuthenticatedUser() user: AuthenticatedUserPayload,
  ) {
    await this.challengesService.remove(id, user.id);
    return { message: 'Challenge deleted' };
  }
}
