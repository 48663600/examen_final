import { IsInt, IsOptional, Matches, Min } from 'class-validator';

export class AvailabilityQueryDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string;

  @Matches(/^\d{2}:\d{2}$/)
  from!: string;

  @Matches(/^\d{2}:\d{2}$/)
  to!: string;

  @IsInt()
  @Min(1)
  partySize!: number;

  @IsOptional()
  @IsInt()
  tableNumber?: number;
}
