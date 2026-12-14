import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string

  @IsOptional()
  @IsEmail()
  @IsNotEmpty()
  email?: string

  @IsOptional()
  @IsBoolean()
  verify?: boolean

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  username?: string
}
