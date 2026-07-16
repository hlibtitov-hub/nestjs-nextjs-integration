import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Challenge, ChallengeDocument } from './schemas/challenge.schema';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';

@Injectable()
export class ChallengesService {
  constructor(
    @InjectModel(Challenge.name)
    private readonly challengeModel: Model<ChallengeDocument>,
  ) {}

  async findAll(): Promise<Challenge[]> {
    return this.challengeModel.find().populate('manager', '-password').exec();
  }

  async findOne(id: string): Promise<Challenge> {
    this.assertValidId(id);
    const challenge = await this.challengeModel
      .findById(id)
      .populate('manager', '-password')
      .exec();
    if (!challenge) {
      throw new NotFoundException(`Challenge ${id} not found`);
    }
    return challenge;
  }

  async create(
    dto: CreateChallengeDto,
    managerId: string,
  ): Promise<Challenge> {
    const challenge = await this.challengeModel.create({
      ...dto,
      manager: managerId,
    });
    return challenge;
  }

  async update(
    id: string,
    dto: UpdateChallengeDto,
    managerId: string,
  ): Promise<Challenge> {
    await this.assertOwner(id, managerId);

    const updated = await this.challengeModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .populate('manager', '-password')
      .exec();
    if (!updated) {
      throw new NotFoundException(`Challenge ${id} not found`);
    }
    return updated;
  }

  async remove(id: string, managerId: string): Promise<void> {
    await this.assertOwner(id, managerId);
    await this.challengeModel.findByIdAndDelete(id).exec();
  }

  private assertValidId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException(`Challenge ${id} not found`);
    }
  }

  private async assertOwner(id: string, managerId: string): Promise<void> {
    this.assertValidId(id);
    const challenge = await this.challengeModel
      .findById(id, { manager: 1 })
      .exec();
    if (!challenge) {
      throw new NotFoundException(`Challenge ${id} not found`);
    }
    if (challenge.manager.toString() !== managerId) {
      throw new ForbiddenException('You do not manage this challenge');
    }
  }
}
