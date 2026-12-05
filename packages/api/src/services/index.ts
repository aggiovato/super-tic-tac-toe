// The API's use cases, one class per concern, each on repository contracts (never a database):
// getting into an account, its profile, its season, a room's play, and the delivery of a room's
// verified results.
export * from './account-services';
export * from './auth.service';
export * from './game-room.service';
export * from './profile.service';
export * from './result-delivery.service';
export * from './stats.service';
