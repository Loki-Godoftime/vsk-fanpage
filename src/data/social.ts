/**
 * The club's Facebook presence.
 *
 * Hand-written, and deliberately not in `generated/`: Facebook serves its
 * pages behind a login wall and blocks automated requests, so no sync script
 * can refresh this the way `sync:club` and `sync:videos` refresh theirs.
 */
export type Page = {
  /** The page's own name, exactly as Facebook shows it. */
  name: string
  /** Latin-only short form, for places too narrow for the full name. */
  short: string
  url: string
}

/** The club's own page — the one to follow for official news. */
export const OFFICIAL: Page = {
  name: 'Visakha FC - Pride of Cambodia',
  short: 'Visakha FC',
  url: 'https://www.facebook.com/visakhafc',
}

/** The supporters' page this site belongs to. សេះខៀវ = "Blue Horse". */
export const FAN_PAGE: Page = {
  name: 'Just Visakha - សេះខៀវ',
  short: 'Just Visakha',
  url: 'https://www.facebook.com/justvisakha/',
}

/**
 * Facebook's official Page Plugin.
 *
 * The plugin renders at whatever pixel width it is told, so the width has to
 * be passed in rather than left to CSS — handing it a percentage gives a
 * fixed 340px box that ignores the card around it.
 *
 * `hide_cover` is on: the cover photo is a banner that eats a third of the
 * frame without carrying any news, and the point of the embed is to show the
 * posts themselves rather than to be a link you have to click.
 */
export function facebookEmbed(page: Page, width: number, height: number): string {
  const params = new URLSearchParams({
    href: page.url,
    tabs: 'timeline',
    width: String(Math.round(width)),
    height: String(height),
    small_header: 'true',
    adapt_container_width: 'true',
    hide_cover: 'true',
    show_facepile: 'false',
  })
  return `https://www.facebook.com/plugins/page.php?${params}`
}
