import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  fullName!: string;

  @IsEmail()
  email!: string;

  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const digits = value.replace(/\D/g, '');
    if (!digits) return value;
    if (digits.startsWith('502') && digits.length === 11) {
      return `+${digits}`;
    }
    if (digits.length === 8) {
      return `+502${digits}`;
    }
    return `+${digits}`;
  })
  @Matches(/^\+\d{8,15}$/)
  phone!: string;

  @IsOptional()
  points?: number;
}
