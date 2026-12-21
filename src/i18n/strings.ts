/**
 * UI strings, English and Khmer.
 *
 * Scope: this file holds the site's own chrome only. Club names, player names
 * and competition names are NOT here — they come from CPL in both languages
 * (`nameKm` on clubs, players and match sides) and are chosen at render time,
 * so a re-sync updates them and a translation can never drift from the source.
 *
 * Where CPL publishes a term in Khmer on its own site, that wording is used
 * rather than a fresh translation — តារាងចំណាត់ថ្នាក់ for the league table,
 * លទ្ធផល for results, រដូវកាល for season — so the site reads the way the
 * league itself reads.
 *
 * Khmer must never be letter-spaced: the marks that sit above and below the
 * baseline collide with the glyph beside them. See 17-khmer.css.
 */
export type Lang = 'en' | 'km'

export const STRINGS = {
  // --- navigation -------------------------------------------------------
  'nav.home': { en: 'Home', km: 'ទំព័រដើម' },
  'nav.video': { en: 'Content', km: 'វីដេអូ' },
  'nav.table': { en: 'Table', km: 'តារាងចំណាត់ថ្នាក់' },
  'nav.fixtures': { en: 'Fixtures & Results', km: 'កាលវិភាគ និងលទ្ធផល' },
  'nav.squad': { en: 'Squad', km: 'កីឡាករ' },
  'nav.achievements': { en: 'Achievements', km: 'ពានរង្វាន់' },
  'nav.menu': { en: 'Menu', km: 'ម៉ឺនុយ' },
  'nav.openMenu': { en: 'Open menu', km: 'បើកម៉ឺនុយ' },
  'nav.closeMenu': { en: 'Close menu', km: 'បិទម៉ឺនុយ' },

  // --- shell ------------------------------------------------------------
  'shell.tagline': { en: 'Fan webpage', km: 'គេហទំព័រអ្នកគាំទ្រ' },
  'shell.toLight': { en: 'Switch to light mode', km: 'ប្តូរទៅរចនាបថភ្លឺ' },
  'shell.toDark': { en: 'Switch to dark mode', km: 'ប្តូរទៅរចនាបថងងឹត' },
  // Names the control itself. Its two options are literal EN / ខ្មែរ in the
  // markup rather than keys: each is written in the script it selects, so
  // neither needs translating and neither changes with the active language.
  'shell.langTitle': { en: 'Language', km: 'ភាសា' },

  // --- hero -------------------------------------------------------------
  'hero.founded': { en: 'Founded', km: 'បង្កើតឆ្នាំ' },
  'hero.last5': { en: 'Last 5', km: '៥ ចុងក្រោយ' },
  'hero.inLeague': { en: 'in the league', km: 'ក្នុងតារាង' },
  'hero.played': { en: 'Played', km: 'ប្រកួត' },
  'hero.points': { en: 'Points', km: 'ពិន្ទុ' },
  'hero.gd': { en: 'GD', km: 'គ្រាប់ឡើងចុះ' },
  'hero.fullTable': { en: 'Full table', km: 'តារាងពេញ' },

  // --- next match + countdown -------------------------------------------
  'next.title': { en: 'Next match', km: 'ការប្រកួតបន្ទាប់' },
  'next.vs': { en: 'vs', km: 'ទល់នឹង' },
  'next.week': { en: 'Week', km: 'សប្តាហ៍ទី' },
  'next.allFixtures': { en: 'All fixtures', km: 'កាលវិភាគទាំងអស់' },
  'next.details': { en: 'Match details', km: 'ព័ត៌មានលម្អិត' },
  'cd.day': { en: 'Day', km: 'ថ្ងៃ' },
  'cd.days': { en: 'Days', km: 'ថ្ងៃ' },
  'cd.hrs': { en: 'Hrs', km: 'ម៉ោង' },
  'cd.min': { en: 'Min', km: 'នាទី' },
  'cd.sec': { en: 'Sec', km: 'វិនាទី' },
  'cd.kickoff': { en: 'Kick-off', km: 'ចាប់ផ្តើម' },

  // --- home cards -------------------------------------------------------
  'home.position': { en: 'League position', km: 'ចំណាត់ថ្នាក់ក្នុងលីគ' },
  'home.table': { en: 'Table', km: 'តារាង' },
  'home.recent': { en: 'Recent results', km: 'លទ្ធផលថ្មីៗ' },
  'home.allResults': { en: 'All results', km: 'លទ្ធផលទាំងអស់' },
  'home.leading': { en: 'Leading this season', km: 'ឈានមុខគេរដូវកាលនេះ' },
  'home.spotlight': { en: 'Squad spotlight', km: 'កីឡាករលេចធ្លោ' },
  'home.allPlayers': { en: 'All {n} players', km: 'កីឡាករទាំង {n} នាក់' },
  'home.latestClip': { en: 'Latest from the channel', km: 'វីដេអូថ្មីបំផុត' },
  'home.subscribe': { en: 'Subscribe', km: 'ជាវ' },
  'home.subsAndVideos': { en: '{s} subscribers · {v} videos', km: 'អ្នកជាវ {s} · វីដេអូ {v}' },
  'home.fbTitle': { en: 'Official Visakha page', km: 'ទំព័រផ្លូវការវិសាខា' },
  'home.follow': { en: 'Follow', km: 'តាមដាន' },
  'home.honours': { en: 'Honours', km: 'ពានរង្វាន់' },
  'home.cabinet': { en: 'Trophy cabinet', km: 'ទូពានរង្វាន់' },

  // --- stat labels ------------------------------------------------------
  'stat.goals': { en: 'Goals', km: 'គ្រាប់បាល់' },
  'stat.assists': { en: 'Assists', km: 'បាល់បញ្ជូន' },
  'stat.motm': { en: 'Player of the match', km: 'កីឡាករឆ្នើមប្រកួត' },
  'stat.cleanSheets': { en: 'Clean sheets', km: 'ទ្វារស្អាត' },
  'stat.apps': { en: 'Apps', km: 'ប្រកួត' },
  'stat.topScorer': { en: 'Top scorer', km: 'អ្នកស៊ុតបញ្ចូលទីច្រើនជាងគេ' },
  'stat.mostApps': { en: 'Most appearances', km: 'ចុះលេងច្រើនជាងគេ' },
  'stat.captain': { en: 'Captain', km: 'ប្រធានក្រុម' },

  // --- fixtures ---------------------------------------------------------
  'fx.title': { en: 'Fixtures & Results', km: 'កាលវិភាគ និងលទ្ធផល' },
  'fx.upcoming': { en: 'Upcoming', km: 'ការប្រកួតខាងមុខ' },
  'fx.results': { en: 'Results', km: 'លទ្ធផល' },
  'fx.thenMore': { en: 'Then {n} more', km: 'បន្ទាប់ទៀត {n}' },
  'fx.newestFirst': { en: '{n} matches · newest first', km: 'ប្រកួត {n} · ថ្មីបំផុតមុនគេ' },
  'fx.noneLeft': { en: 'No matches left to play in {s}.', km: 'គ្មានការប្រកួតនៅសល់ក្នុង {s} ទេ។' },
  'fx.noResults': { en: 'No results recorded for {s}.', km: 'គ្មានលទ្ធផលសម្រាប់ {s} ទេ។' },

  // --- table ------------------------------------------------------------
  'tbl.title': { en: 'Table', km: 'តារាងចំណាត់ថ្នាក់' },
  'tbl.clubs': { en: '{n} clubs', km: 'ក្លិប {n}' },

  // --- squad ------------------------------------------------------------
  'sq.title': { en: 'Club & Players', km: 'ក្លិប និងកីឡាករ' },
  'sq.goalkeepers': { en: 'Goalkeepers', km: 'អ្នកចាំទី' },
  'sq.defenders': { en: 'Defenders', km: 'ខ្សែការពារ' },
  'sq.midfielders': { en: 'Midfielders', km: 'ខ្សែបម្រើ' },
  'sq.forwards': { en: 'Forwards', km: 'ខ្សែប្រយុទ្ធ' },
  'sq.noRecord': { en: 'No CPL record', km: 'គ្មានកំណត់ត្រា CPL' },
  'sq.last5': { en: 'Last 5 matches', km: 'ប្រកួត ៥ ចុងក្រោយ' },
  'sq.career': { en: 'Career record', km: 'កំណត់ត្រាអាជីព' },
  'sq.seasons': {
    en: '{n} seasons · one row per competition',
    km: 'រដូវកាល {n} · មួយជួរក្នុងមួយការប្រកួត',
  },

  // --- achievements -----------------------------------------------------
  'ach.title': { en: 'Achievements', km: 'ពានរង្វាន់' },
  'ach.trophies': { en: '{n} trophies', km: 'ពានរង្វាន់ {n}' },

  // --- video ------------------------------------------------------------
  'vid.title': { en: 'Content', km: 'វីដេអូ' },
  'vid.onTab': { en: '{n} on the Videos tab', km: 'វីដេអូ {n}' },

  // --- match summary ----------------------------------------------------
  'ms.summary': { en: 'Match summary', km: 'សេចក្តីសង្ខេបការប្រកួត' },
  'ms.fullTime': { en: 'Full time', km: 'ចប់ការប្រកួត' },
  'ms.upcoming': { en: 'Not played yet', km: 'មិនទាន់ប្រកួត' },
  'ms.scorers': { en: 'Goals', km: 'គ្រាប់បាល់' },
  'ms.noScorers': { en: 'No goalscorers recorded for this match.', km: 'គ្មានអ្នកស៊ុតបញ្ចូលទីកត់ត្រាទេ។' },
  'ms.venue': { en: 'Venue', km: 'ទីលាន' },
  'ms.kickoff': { en: 'Kick-off', km: 'ម៉ោងចាប់ផ្តើម' },
  'ms.competition': { en: 'Competition', km: 'ការប្រកួត' },
  'ms.onCpl': { en: 'View on CPL', km: 'មើលនៅ CPL' },
  'ms.back': { en: 'Back', km: 'ត្រឡប់ក្រោយ' },
  'ms.halfTime': { en: 'Half time', km: 'ចប់ពាក់កណ្តាល' },

  'hero.league': { en: 'Cambodian Premier League', km: 'ជម្រើសជើងឯកខេមបូឌានព្រីមៀរលីគ' },
  'home.playedCount': {
    en: '{p} of {m} matches played this season',
    km: 'ប្រកួតរួច {p} ក្នុងចំណោម {m} រដូវកាលនេះ',
  },
  'home.sourcesFrom': {
    en: 'standings, fixtures and squad from',
    km: 'តារាង កាលវិភាគ និងបញ្ជីកីឡាករពី',
  },
  'home.rosterFrom': { en: 'roster from', km: 'បញ្ជីឈ្មោះពី' },
  'home.videoFrom': { en: 'video from', km: 'វីដេអូពី' },
  'next.homeTo': { en: 'Home to {o}', km: 'លេងក្នុងផ្ទះនឹង {o}' },
  'next.awayTo': { en: 'Away to {o}', km: 'លេងក្រៅផ្ទះនឹង {o}' },
  'stat.nGoals': { en: '{n} goals', km: 'គ្រាប់បាល់ {n}' },
  'stat.nApps': { en: '{n} apps', km: 'ប្រកួត {n}' },

  'tbl.club': { en: 'Club', km: 'ក្លិប' },
  'tbl.played': { en: 'Played', km: 'ប្រកួត' },
  'tbl.won': { en: 'Won', km: 'ឈ្នះ' },
  'tbl.drawn': { en: 'Drawn', km: 'ស្មើ' },
  'tbl.lost': { en: 'Lost', km: 'ចាញ់' },
  'tbl.gf': { en: 'Goals for', km: 'គ្រាប់បញ្ចូល' },
  'tbl.ga': { en: 'Goals against', km: 'គ្រាប់រងគ្រោះ' },
  'tbl.gd': { en: 'Goal difference', km: 'គ្រាប់ឡើងចុះ' },
  'tbl.points': { en: 'Points', km: 'ពិន្ទុ' },
  'tbl.form': { en: 'Form', km: 'សភាព' },
  'tbl.last5': { en: 'Last five matches', km: 'ប្រកួត ៥ ចុងក្រោយ' },
  'tbl.top6': { en: 'Top 6: Championship round', km: '៦ កំពូល៖ ជុំជើងឯក' },
  'tbl.relegation': { en: 'Relegation', km: 'ធ្លាក់ថ្នាក់' },
  'tbl.liveFrom': { en: 'Live standings from', km: 'តារាងផ្ទាល់ពី' },
  'tbl.refreshWith': { en: 'refresh with', km: 'ធ្វើបច្ចុប្បន្នភាពដោយ' },
  'misc.seasonPicker': { en: 'Season', km: 'រដូវកាល' },

  'fx.sourceFrom': { en: 'Fixtures and results from', km: 'កាលវិភាគ និងលទ្ធផលពី' },

  'sq.all': { en: 'All', km: 'ទាំងអស់' },
  'sq.positionPicker': { en: 'Position', km: 'តំណែង' },
  'sq.searchPlaceholder': {
    en: 'Search by name, position or shirt number',
    km: 'ស្វែងរកតាមឈ្មោះ តំណែង ឬលេខអាវ',
  },
  'sq.searchLabel': { en: 'Search the squad', km: 'ស្វែងរកកីឡាករ' },
  'sq.player': { en: 'player', km: 'កីឡាករ' },
  'sq.players': { en: 'players', km: 'កីឡាករ' },
  'sq.stats': { en: 'Stats', km: 'ស្ថិតិ' },
  'sq.noMatch': { en: 'No player matches “{q}”.', km: 'រកមិនឃើញកីឡាករ “{q}” ទេ។' },
  'sq.nextPlayer': { en: 'Next player', km: 'កីឡាករបន្ទាប់' },
  'club.location': { en: 'Location', km: 'ទីតាំង' },
  'club.squad': { en: 'Squad', km: 'កីឡាករ' },
  'club.avgAge': { en: 'Average age', km: 'អាយុមធ្យម' },
  'club.careerApps': { en: 'Career apps', km: 'ប្រកួតពេញអាជីព' },
  'club.careerGoals': { en: 'Career goals', km: 'គ្រាប់ពេញអាជីព' },
  'ach.byCompetition': { en: 'By competition', km: 'តាមការប្រកួត' },
  'ach.yearByYear': { en: 'Year by year', km: 'តាមឆ្នាំ' },
  'vid.noMatch': { en: 'No videos match that search.', km: 'រកមិនឃើញវីដេអូទេ។' },

  'ev.goal': { en: 'Goal', km: 'គ្រាប់បាល់' },
  'ev.penalty': { en: 'Penalty', km: 'ប៉េណាល់ទី' },
  'ev.own': { en: 'Own goal', km: 'គ្រាប់បញ្ចូលទីខ្លួនឯង' },
  'ev.yellow': { en: 'Yellow card', km: 'កាតលឿង' },
  'ev.red': { en: 'Red card', km: 'កាតក្រហម' },
  'ev.sub': { en: 'Substitution', km: 'ប្តូរកីឡាករ' },
  'ev.other': { en: 'Event', km: 'ព្រឹត្តិការណ៍' },
  'ev.assist': { en: 'Assist', km: 'បាល់បញ្ជូន' },
  'ev.off': { en: 'Off', km: 'ចេញ' },
  'ms.noSummary': {
    en: 'CPL has not published a timeline for this match.',
    km: 'CPL មិនទាន់ចេញផ្សាយកាលប្បវត្តិសម្រាប់ការប្រកួតនេះទេ។',
  },
  'ms.close': { en: 'Close match summary', km: 'បិទសេចក្តីសង្ខេប' },

  'ms.date': { en: 'Date', km: 'កាលបរិច្ឆេទ' },

  // --- misc -------------------------------------------------------------
  'misc.season': { en: 'Season', km: 'រដូវកាល' },
} as const

export type StringKey = keyof typeof STRINGS

/**
 * Position names as CPL spells them, singular and plural.
 *
 * Kept out of STRINGS because these are not the site's own labels — they are
 * values that arrive in the squad data, and are matched by exact string. A
 * position CPL adds later falls through untranslated rather than breaking.
 */
export const POSITIONS_KM: Record<string, string> = {
  Goalkeepers: 'អ្នកចាំទី',
  Defenders: 'ខ្សែការពារ',
  Midfielders: 'ខ្សែបម្រើ',
  Forwards: 'ខ្សែប្រយុទ្ធ',
  Goalkeeper: 'អ្នកចាំទី',
  Defender: 'ខ្សែការពារ',
  Midfielder: 'ខ្សែបម្រើ',
  Forward: 'ខ្សែប្រយុទ្ធ',
}
