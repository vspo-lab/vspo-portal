export const ja = {
  // Common
  "app.name": "すぽじゅーる Bot",
  "app.title": "すぽじゅーる Bot ダッシュボード",

  // Login page
  "login.title": "ログイン",
  "login.headline": "ぶいすぽっ!の\n配信予定を\nDiscordへ",
  "login.description":
    "ぶいすぽっ!メンバーの配信予定をDiscordに自動で届けます。ブラウザ操作だけで通知設定が完了します。",
  "login.button": "Discordで管理画面へログイン",
  "login.addBot": "サーバーに追加する",
  "login.previewCaption": "通知イメージ",
  "login.previewAlt1": "ぶいすぽっ!公式メンバーの配信通知例",
  "login.previewAlt2": "個別メンバーの配信通知例",
  "login.stat.servers": "サーバー",
  "login.stat.users": "総利用者数",
  "footer.poweredBy": "Powered by すぽじゅーる",
  "footer.schedule": "配信予定を確認する",
  "footer.terms": "利用規約",
  "footer.privacy": "プライバシーポリシー",
  "login.feature.list": "まとめて管理",
  "login.feature.list.desc": "複数サーバーの設定をひとつの画面で確認・変更",
  "login.feature.filter": "通知対象を選べる",
  "login.feature.filter.desc":
    "チャンネルごとに JP / EN メンバーやカスタム選択で絞り込み",
  "login.pageSettings": "ページ設定",
  "login.features": "管理画面",
  "login.features.desc": "コマンド不要。ブラウザだけで設定できます。",
  "login.cta.headline": "使ってみる",
  "login.cta.description": "スラッシュコマンド不要、登録だけで使えます。",
  "login.feature.realtime": "コマンド入力なし",
  "login.feature.realtime.desc": "設定はすべてブラウザで完結します",
  "login.feature.settings": "Webで設定管理",
  "login.feature.settings.desc":
    "ダッシュボードから通知チャンネルや対象メンバーを変更",
  "login.feature.close": "閉じる",
  "login.feature.imagePlaceholder": "準備中",

  // Getting Started
  "login.howto": "かんたん3ステップ",
  "login.howto.desc": "すぐに使い始められます。",
  "login.howto.step1.title": "Bot をサーバーに追加",
  "login.howto.step1.desc": "「サーバーに追加する」ボタンからBotを招待します。",
  "login.howto.step2.title": "/setting で初期設定",
  "login.howto.step2.desc":
    "Discordで /setting を実行し、通知チャンネルと言語を設定します。",
  "login.howto.step3.title": "配信予定が届く",
  "login.howto.step3.desc":
    "ぶいすぽっ!メンバーの配信予定が自動で通知されます。",

  // Command Section
  "login.command": "/setting コマンド",
  "login.command.desc": "Discordから直接設定できるスラッシュコマンドです。",
  "login.command.add.title": "Bot を追加",
  "login.command.add.desc": "チャンネルに Bot を追加して通知を開始します。",
  "login.command.remove.title": "Bot を削除",
  "login.command.remove.desc": "通知を停止し、チャンネルからBotを解除します。",
  "login.command.lang.title": "言語設定",
  "login.command.lang.desc":
    "通知の表示言語を日本語・英語など8言語から選択できます。",
  "login.command.member.title": "メンバー選択",
  "login.command.member.desc":
    "JP / EN / 全メンバー / カスタムから通知対象を選べます。",

  // Dashboard
  "dashboard.servers": "サーバー一覧",
  "dashboard.servers.desc": "Bot が導入されているサーバーの設定を管理します。",
  "dashboard.installed": "Bot 導入済み",
  "dashboard.notInstalled": "Bot 未導入",
  "dashboard.noServers": "管理者権限を持つサーバーがありません。",
  "dashboard.allServers": "すべてのサーバー",
  "dashboard.channelsCount": "{total} チャンネル設定済み",
  "dashboard.stat.channels": "導入チャンネル数",
  "dashboard.error": "チャンネル設定の読み込みに失敗しました。",

  // Guild
  "guild.serverTitle": "サーバー {guildId}",
  "guild.active": "導入済み",
  "guild.manageSettings": "設定を管理",
  "guild.addBot": "Bot を追加",

  // Channel table
  "channel.name": "チャンネル",
  "channel.language": "言語",
  "channel.members": "メンバー",
  "channel.status": "ステータス",
  "channel.status.active": "有効",
  "channel.status.paused": "停止中",
  "channel.actions": "操作",
  "channel.edit": "編集",
  "channel.delete": "削除",
  "channel.add": "チャンネルを追加",
  "channel.add.search": "チャンネル名で検索",
  "channel.add.error": "チャンネルの取得に失敗しました",
  "channel.add.registered": "登録済み",
  "channel.add.empty": "チャンネルが見つかりません",
  "channel.add.submit": "追加する",
  "channel.add.cancel": "キャンセル",
  "channel.empty": "設定済みのチャンネルがありません。",
  "channel.table": "チャンネル設定",
  "channel.deleteConfirm": "#{channelName} を削除しますか？",
  "channel.deleteConfirm.desc":
    "この操作は取り消せません。このチャンネルの Bot 設定が完全に削除されます。",
  "channel.deleteConfirm.cancel": "キャンセル",
  "channel.deleteConfirm.submit": "削除する",

  // Channel config form
  "channelConfig.title": "#{channelName} の設定",
  "channelConfig.language": "言語",
  "channelConfig.language.ja": "日本語",
  "channelConfig.language.en": "英語",
  "channelConfig.language.fr": "フランス語",
  "channelConfig.language.de": "ドイツ語",
  "channelConfig.language.es": "スペイン語",
  "channelConfig.language.cn": "簡体中文",
  "channelConfig.language.tw": "繁體中文",
  "channelConfig.language.ko": "韓国語",
  "channelConfig.language.default": "デフォルト",
  "channelConfig.language.unknown": "未設定",
  "channelConfig.memberType": "メンバータイプ",
  "channelConfig.customMembers": "カスタムメンバー",
  "channelConfig.reset": "デフォルトに戻す",
  "channelConfig.reset.confirm": "設定をデフォルトに戻しますか？",
  "channelConfig.members.search": "メンバーを検索",
  "channelConfig.members.selectAll": "全選択",
  "channelConfig.members.deselectAll": "全解除",
  "channelConfig.members.selected": "{count} 名選択中",
  "channelConfig.members.jpGroup": "JP メンバー",
  "channelConfig.members.enGroup": "EN メンバー",
  "channelConfig.close": "閉じる",
  "channelConfig.cancel": "キャンセル",
  "channelConfig.save": "保存",
  "channelConfig.diff.title": "変更プレビュー",
  "channelConfig.diff.language": "言語",
  "channelConfig.diff.memberType": "メンバー",
  "channelConfig.diff.customMembers": "カスタムメンバー",

  // Navigation
  "nav.sidebar": "サーバーナビゲーション",
  "nav.menu": "メニュー",
  "nav.skipToContent": "メインコンテンツへスキップ",
  "nav.channels": "チャンネル設定",
  "nav.notifications": "お知らせ",
  "nav.announcements": "お知らせ",
  "nav.comingSoon": "準備中",
  "nav.breadcrumb": "パンくずリスト",
  "nav.sidebarCollapse": "サイドバーを折りたたむ",
  "nav.contact": "お問い合わせ",
  "announcements.title": "お知らせ",
  "announcements.empty": "お知らせはありません",
  "announcements.type.info": "お知らせ",
  "announcements.type.update": "アップデート",
  "announcements.type.maintenance": "メンテナンス",

  // Member types
  "memberType.vspo_jp": "VSPO JP",
  "memberType.vspo_jp.desc": "日本語メンバーの配信のみ通知",
  "memberType.vspo_en": "VSPO EN",
  "memberType.vspo_en.desc": "英語メンバーの配信のみ通知",
  "memberType.all": "全メンバー",
  "memberType.all.desc": "全メンバーの配信を通知",
  "memberType.custom": "カスタム",
  "memberType.custom.desc": "個別にメンバーを選択",

  // Settings
  "settings.theme": "テーマ",
  "settings.theme.toggle": "テーマ切替",
  "settings.theme.light": "ライト",
  "settings.theme.dark": "ダーク",
  "settings.theme.system": "システム",
  "settings.language": "言語",
  "settings.language.ja": "日本語",
  "settings.language.en": "English",

  // Error (404)
  "error.notFound.title": "ページが見つかりませんでした",
  "error.notFound.back": "ホームに戻る",

  // Error
  "error.auth_failed": "Discord 認証に失敗しました。もう一度お試しください。",
  "error.no_code": "認証コードが見つかりません。もう一度お試しください。",
  "error.fetch_failed":
    "ユーザー情報の取得に失敗しました。もう一度お試しください。",
  "error.invalid_state": "無効な認証リクエストです。もう一度お試しください。",

  // Toast / feedback
  "toast.addSuccess": "チャンネルを追加しました。",
  "toast.updateSuccess": "チャンネル設定を更新しました。",
  "toast.deleteSuccess": "チャンネル設定を削除しました。",
  "toast.resetSuccess": "チャンネル設定をデフォルトに戻しました。",
  "toast.error": "操作に失敗しました。",
  "toast.dismiss": "閉じる",
  "toast.retry": "再読み込み",

  // Auth
  "auth.logout": "ログアウト",

  // Meta descriptions
  "meta.login.description":
    "ぶいすぽっ!メンバーの配信予定をDiscordに自動で届けます。ブラウザ操作だけで通知設定が完了します。",
  "meta.dashboard.description":
    "Botが導入されているDiscordサーバーの通知設定を管理します。",
  "meta.guildDetail.description":
    "{guildName} の通知チャンネル設定を管理します。",
} as const;
