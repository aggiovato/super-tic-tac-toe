import type { AuthService } from './auth.service';
import type { ProfileService } from './profile.service';
import type { StatsService } from './stats.service';

/** The accounts' use cases for one request, all on the same database. */
export interface AccountServices {
  readonly auth: AuthService;
  readonly profile: ProfileService;
  readonly stats: StatsService;
}
