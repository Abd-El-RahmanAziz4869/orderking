import { Module } from '@nestjs/common';
import { SupabaseAuthService } from './supabase-auth.service';
import { SupabaseJwtGuard } from './supabase-jwt.guard';

@Module({
  providers: [SupabaseAuthService, SupabaseJwtGuard],
  exports: [SupabaseAuthService, SupabaseJwtGuard],
})
export class AuthModule {}
