import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { APP_INITIALIZER, ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { RuntimeConfigService } from './core/services/runtime-config.service';
import { AuthService } from './core/auth/auth.service';

function initializeApp(config: RuntimeConfigService, auth: AuthService) {
  return async () => {
    // Runtime config MUST load before anything makes an API call.
    await config.load();
    // Attempt silent session restoration (refresh-token based) on reload.
    await auth.restoreSession();
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [RuntimeConfigService, AuthService],
      multi: true,
    },
  ],
};
