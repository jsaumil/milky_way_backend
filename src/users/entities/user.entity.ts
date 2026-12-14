import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 100 })
  name: string

  @Column({ unique: true })
  email: string

  @Column({ length: 50, unique: true })
  username: string

  @Column({ default: false })
  verify: boolean

  @CreateDateColumn()
  createdAt: Date
}
