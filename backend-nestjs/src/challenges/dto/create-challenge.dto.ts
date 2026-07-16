import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

const SUPPORTED_LANGUAGES = ['js', 'py'];
const DIFFICULTIES = ['Easy', 'Moderate', 'Hard'];

export class FunctionInputDefinitionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;
}

export class CodeSnippetDto {
  @IsIn(SUPPORTED_LANGUAGES)
  language: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}

export class CodeDto {
  @IsString()
  @IsNotEmpty()
  functionName: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CodeSnippetDto)
  snippets: CodeSnippetDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FunctionInputDefinitionDto)
  inputs?: FunctionInputDefinitionDto[];
}

export class FunctionInputValueDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  value: unknown;
}

export class TestCaseDto {
  @IsNumber()
  @Min(0)
  @Max(1)
  weight: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FunctionInputValueDto)
  inputs?: FunctionInputValueDto[];

  @IsNotEmpty()
  expectedOutput: unknown;
}

export class CreateChallengeDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsIn(DIFFICULTIES)
  difficulty: string;

  @ValidateNested()
  @Type(() => CodeDto)
  code: CodeDto;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TestCaseDto)
  testCases: TestCaseDto[];
}
