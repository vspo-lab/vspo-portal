import type { Result } from "@vspo-lab/error";
import { AppError, Err, Ok } from "@vspo-lab/error";
import { devMock, isDevMockActive } from "~/features/shared/dev-mock";
import type { ApplicationService } from "~/types/api";

type OAuthTokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
};

type OAuthUser = {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  locale?: string;
};

type OAuthGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
};

const unavailable = () =>
  Err(
    new AppError({
      code: "INTERNAL_SERVER_ERROR",
      message: "APP_WORKER is not available",
      context: {},
    }),
  );

/**
 * Discord OAuth2 API access layer via Worker RPC.
 * @precondition APP_WORKER Service Binding must be configured (except in dev-mock mode)
 */
const DiscordOAuthRpcRepository = {
  /** Exchange an authorization code for tokens via RPC. */
  exchangeCode: async (
    appWorker: ApplicationService,
    params: { code: string; redirectUri: string; codeVerifier?: string },
  ): Promise<Result<OAuthTokenResponse, AppError>> => {
    if (isDevMockActive()) {
      return Ok(devMock.oauthToken);
    }
    if (!appWorker?.newDiscordUsecase) return unavailable();
    return appWorker.newDiscordUsecase().exchangeOAuthCode(params);
  },

  /** Refresh an access token via RPC. */
  refreshToken: async (
    appWorker: ApplicationService,
    refreshToken: string,
  ): Promise<Result<OAuthTokenResponse, AppError>> => {
    if (isDevMockActive()) {
      return Ok(devMock.oauthToken);
    }
    if (!appWorker?.newDiscordUsecase) return unavailable();
    const discord = appWorker.newDiscordUsecase();
    return discord.refreshOAuthToken(refreshToken);
  },

  /** Retrieve the currently logged-in user's information via RPC. */
  getCurrentUser: async (
    appWorker: ApplicationService,
    accessToken: string,
  ): Promise<Result<OAuthUser, AppError>> => {
    if (isDevMockActive()) {
      return Ok(devMock.oauthUser);
    }
    if (!appWorker?.newDiscordUsecase) return unavailable();
    const discord = appWorker.newDiscordUsecase();
    return discord.getOAuthUser(accessToken);
  },

  /** Retrieve the list of servers the user belongs to via RPC. */
  getUserGuilds: async (
    appWorker: ApplicationService,
    accessToken: string,
  ): Promise<Result<OAuthGuild[], AppError>> => {
    if (isDevMockActive()) {
      return Ok([...devMock.oauthUserGuilds]);
    }
    if (!appWorker?.newDiscordUsecase) return unavailable();
    const discord = appWorker.newDiscordUsecase();
    return discord.getOAuthUserGuilds(accessToken);
  },
} as const;

export { DiscordOAuthRpcRepository };
