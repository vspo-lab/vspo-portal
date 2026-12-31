import type { AppError, Result } from "@vspo-lab/error";
type LanguageCode = "en" | "ja" | "fr" | "de" | "es" | "cn" | "tw" | "ko" | "default";
type Platform = "youtube" | "twitch" | "twitcasting" | "niconico" | "bilibili" | "unknown";
type Pagination = {
    currentPage: number;
    totalPage: number;
    totalCount: number;
    hasNext: boolean;
    prevPage?: number;
    nextPage?: number;
};
type CreatorMemberType = "vspo_jp" | "vspo_en" | "vspo_ch" | "vspo_all" | "general" | "custom";
export type Creator = {
    id: string;
    memberType: CreatorMemberType;
    thumbnailURL: string;
    name?: string;
    channel: {
        youtube: {
            name: string;
            thumbnailURL: string;
        } | null;
    } | null;
};
export type Video = {
    id: string;
    rawId: string;
    title: string;
    languageCode: LanguageCode;
    rawChannelID: string;
    description: string;
    publishedAt: string;
    platform: Platform;
    tags: string[];
    thumbnailURL: string;
    viewCount: number;
    creatorName?: string;
    creatorThumbnailURL?: string;
    link?: string;
    deleted?: boolean;
    translated?: boolean;
    videoPlayerLink?: string | null;
    chatPlayerLink?: string | null;
};
export type Stream = Video & {
    status: "live" | "upcoming" | "ended" | "unknown";
    startedAt: string | null;
    endedAt: string | null;
};
type Clip = Video & {
    type: "short" | "clip";
};
type VspoEvent = {
    title: string;
    storageFileId: string;
    startedDate: string;
    id?: string;
    visibility?: "public" | "private" | "internal";
    tags?: string[];
    createdAt?: string;
    updatedAt?: string;
};
type CreatorListParams = {
    limit: number;
    page: number;
    memberType?: "vspo_jp" | "vspo_en" | "vspo_ch" | "general" | undefined;
};
type StreamListParams = {
    limit: number;
    page: number;
    languageCode: string;
    memberType?: string | undefined;
    platform?: string | undefined;
    status?: string | undefined;
    orderBy?: "asc" | "desc" | undefined;
    startDateFrom?: Date | undefined;
    startDateTo?: Date | undefined;
    skipCount?: boolean | undefined;
};
type ClipListParams = {
    limit: number;
    page: number;
    languageCode: string;
    platform?: string | undefined;
    clipType?: "clip" | "short" | undefined;
    orderBy?: "asc" | "desc" | undefined;
    orderKey?: "publishedAt" | "viewCount" | undefined;
    beforePublishedAtDate?: Date | undefined;
    afterPublishedAtDate?: Date | undefined;
};
type EventListParams = {
    limit: number;
    page: number;
    visibility?: "public" | "private" | "internal" | undefined;
    startedDateFrom?: string | undefined;
    startedDateTo?: string | undefined;
};
type FreechatListParams = {
    limit: number;
    page: number;
    languageCode: string;
    orderBy?: "asc" | "desc" | undefined;
    orderKey?: "publishedAt" | "creatorName" | undefined;
};
type List<Params, Data> = {
    list: (params: Params) => Promise<Result<Data & {
        pagination: Pagination;
    }, AppError>>;
};
export type PublicReadService = {
    newCreatorUsecase: () => List<CreatorListParams, {
        creators: Creator[];
    }>;
    newStreamUsecase: () => List<StreamListParams, {
        streams: Stream[];
    }>;
    newClipUsecase: () => List<ClipListParams, {
        clips: Clip[];
    }>;
    newEventUsecase: () => List<EventListParams, {
        events: VspoEvent[];
    }>;
    newFreechatUsecase: () => List<FreechatListParams, {
        freechats: Video[];
    }>;
};
type DiscordChannel = {
    id: string;
    serverId: string;
    createdAt: string;
    updatedAt: string;
    rawId: string;
    name: string;
    languageCode: string;
    memberType?: CreatorMemberType | undefined;
    selectedMemberIds?: string[] | undefined;
    isInitialAdd?: boolean | undefined;
};
type DiscordServer = {
    id: string;
    name: string;
    languageCode: string;
    createdAt: string;
    updatedAt: string;
    rawId: string;
    discordChannels: DiscordChannel[];
};
type AdjustBotChannelParams = {
    type: "add" | "remove";
    serverId: string;
    targetChannelId: string;
    channelLangaugeCode?: string | undefined;
    memberType?: CreatorMemberType | undefined;
    selectedMemberIds?: string[] | undefined;
};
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
type DiscordUsecase = {
    get: (serverId: string) => Promise<Result<DiscordServer, AppError>>;
    adjustBotChannel: (params: AdjustBotChannelParams) => Promise<Result<DiscordServer, AppError>>;
    batchUpsertEnqueue: (servers: DiscordServer[]) => Promise<void>;
    listGuildChannels: (guildId: string) => Promise<Result<{
        id: string;
        name: string;
        type: number;
        position: number;
    }[], AppError>>;
    listBotGuildIds: () => Promise<Result<string[], AppError>>;
    getBotStats: () => Promise<Result<{
        guildCount: number;
        totalMemberCount: number;
    }, AppError>>;
    checkUserGuildAdmin: (userId: string, guildIds: string[]) => Promise<Result<Record<string, boolean>, AppError>>;
    exchangeOAuthCode: (params: {
        code: string;
        redirectUri: string;
        codeVerifier?: string | undefined;
    }) => Promise<Result<OAuthTokenResponse, AppError>>;
    refreshOAuthToken: (refreshToken: string) => Promise<Result<OAuthTokenResponse, AppError>>;
    getOAuthUser: (accessToken: string) => Promise<Result<OAuthUser, AppError>>;
    getOAuthUserGuilds: (accessToken: string) => Promise<Result<OAuthGuild[], AppError>>;
};
export type ApplicationService = Pick<PublicReadService, "newCreatorUsecase"> & {
    newDiscordUsecase: () => DiscordUsecase;
};
export {};
