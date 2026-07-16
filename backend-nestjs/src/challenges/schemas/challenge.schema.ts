import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

const SUPPORTED_LANGUAGES = ['js', 'py'];
const DIFFICULTIES = ['Easy', 'Moderate', 'Hard'];

export type ChallengeDocument = HydratedDocument<Challenge>;

@Schema({ _id: false })
export class FunctionInputDefinition {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  type: string;
}
export const FunctionInputDefinitionSchema = SchemaFactory.createForClass(
  FunctionInputDefinition,
);

@Schema({ _id: false })
export class CodeSnippet {
  @Prop({ required: true, enum: SUPPORTED_LANGUAGES })
  language: string;

  @Prop({ required: true })
  content: string;
}
export const CodeSnippetSchema = SchemaFactory.createForClass(CodeSnippet);

@Schema({ _id: false })
export class Code {
  @Prop({ required: true, trim: true })
  functionName: string;

  @Prop({
    type: [CodeSnippetSchema],
    required: true,
    validate: {
      validator: (snippets: unknown[]) =>
        Array.isArray(snippets) && snippets.length > 0,
      message: 'Code must include at least one snippet',
    },
  })
  snippets: CodeSnippet[];

  @Prop({ type: [FunctionInputDefinitionSchema], default: [] })
  inputs: FunctionInputDefinition[];
}
export const CodeSchema = SchemaFactory.createForClass(Code);

@Schema({ _id: false })
export class FunctionInputValue {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: SchemaTypes.Mixed, required: true })
  value: unknown;
}
export const FunctionInputValueSchema =
  SchemaFactory.createForClass(FunctionInputValue);

@Schema()
export class TestCase {
  @Prop({ required: true, min: 0, max: 1 })
  weight: number;

  @Prop({ type: [FunctionInputValueSchema], default: [] })
  inputs: FunctionInputValue[];

  @Prop({ type: SchemaTypes.Mixed, required: true })
  expectedOutput: unknown;
}
export const TestCaseSchema = SchemaFactory.createForClass(TestCase);

@Schema({ timestamps: true })
export class Challenge {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Manager', required: true, index: true })
  manager: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true, index: true })
  category: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: DIFFICULTIES })
  difficulty: string;

  @Prop({ type: CodeSchema, required: true })
  code: Code;

  @Prop({
    type: [TestCaseSchema],
    required: true,
    validate: {
      validator: (cases: unknown[]) => Array.isArray(cases) && cases.length > 0,
      message: 'Challenge must include at least one test case',
    },
  })
  testCases: TestCase[];
}

export const ChallengeSchema = SchemaFactory.createForClass(Challenge);
