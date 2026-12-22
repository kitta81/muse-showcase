/**
 * 最終更新日の表示用フォーマッタ。
 * 日付そのものはビルド時に vite.config.ts の define で注入される
 * （__LAST_UPDATED__、日本時間の YYYY-MM-DD）。デプロイのたびに自動で更新される。
 */

/** YYYY-MM-DD を「YYYY年M月D日」にする。形式が違う文字列はそのまま返す。 */
export function formatLastUpdated(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (match === null) return isoDate
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`
}
