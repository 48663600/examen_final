import {
  IsBoolean,
  IsInt,
  IsPositive,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateTableDto {
  @IsInt()
  @IsPositive()
  number!: number;

  @IsInt()
  @Min(1)
  @Max(20)
  capacity!: number;

  @IsString()
  location!: string;

  @IsBoolean()
  isActive = true;
}
