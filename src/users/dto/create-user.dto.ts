// src/users/dto/create-user.dto.ts
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @IsEmail() email: string;
  @IsNotEmpty() @IsString() password: string;
  @IsOptional() @IsString() firstname?: string;
  @IsOptional() @IsString() lastname?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() image?: string;
  @IsOptional() @IsString() role?: string;
}