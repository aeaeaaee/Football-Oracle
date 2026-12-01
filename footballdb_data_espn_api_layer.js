(function (global) {
    'use strict';

    /* =========================================================================
     * 1. COMPETITION CONFIGURATIONS, SCORING BASELINES & TEAM IDENTITY HELPERS
     * ========================================================================= */
    const cfgs = {
        PL: {
            name: "Premier League",
            espnSlug: "eng.1",
            cupSlugs: ["eng.fa", "eng.league_cup", "uefa.champions", "uefa.europa", "uefa.europa.conf"],
            matchesPerRound: 10,
            maxTeams: 20,
            totalRounds: 38,
            roundPrefix: "MW",
            activeRound: "MW13",
            phaseType: "LEAGUE",
            assocCoeff: 119.5,
            muLeague: 1.42,
            shrinkageK: 10
        },
// ... existing code ...
    const seedTeams = {
        PL: {
            ARS: mkClub('PL', 359, "Arsenal", "ARS", "#EF0107", 2.02, 0.78, 12, 19, 9, 29, 1, ['W','W','W','D','D'], 'ENG', 119.000, 1945),
            MCI: mkClub('PL', 382, "Manchester City", "MCI", "#6CABDD", 2.15, 0.92, 12, 24, 16, 23, 2, ['L','L','L','D','D'], 'ENG', 125.500, 1955),
            BHA: mkClub('PL', 331, "Brighton & Hove Albion", "BHA", "#0057B8", 1.94, 0.95, 12, 26, 10, 22, 3, ['L','W','W','L','L'], 'ENG', 34.500, 1785),
            LIV: mkClub('PL', 364, "Liverpool", "LIV", "#C8102E", 1.88, 0.98, 12, 19, 11, 22, 4, ['W','L','W','W','D'], 'ENG', 130.000, 1930),
            BOU: mkClub('PL', 349, "Bournemouth", "BOU", "#DA291C", 1.56, 1.24, 12, 20, 15, 21, 5, ['W','W','W','W','W'], 'ENG', 23.903, 1745, [], "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/IcOt-hrK04B-RlRwI3R0yA_500x500.png"),
            BRE: mkClub('PL', 337, "Brentford", "BRE", "#E30613", 1.72, 1.08, 12, 24, 11, 20, 6, ['D','W','L','W','W'], 'ENG', 22.100, 1740),
            LEE: mkClub('PL', 357, "Leeds United", "LEE", "#1D428A", 1.42, 1.08, 12, 17, 9, 20, 7, ['D','L','W','W','W'], 'ENG', 22.100, 1685),
            TOT: mkClub('PL', 367, "Tottenham Hotspur", "TOT", "#132257", 1.68, 1.18, 12, 14, 11, 18, 8, ['W','W','L','W','W'], 'ENG', 68.500, 1805),
            HUL: mkClub('PL', 306, "Hull City", "HUL", "#F5A12D", 1.32, 1.18, 12, 16, 13, 17, 9, ['D','D','L','W','W'], 'ENG', 22.100, 1595, [], "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/riiyZbb1JHuFQgZ3831jUQ_500x500.png"),
            EVE: mkClub('PL', 368, "Everton", "EVE", "#003399", 1.24, 1.24, 12, 13, 15, 17, 10, ['L','W','W','L','D'], 'ENG', 22.100, 1715),
            CHE: mkClub('PL', 363, "Chelsea", "CHE", "#034694", 1.82, 1.24, 12, 22, 23, 16, 11, ['L','W','L','L','L'], 'ENG', 79.000, 1835),
            NEW: mkClub('PL', 361, "Newcastle United", "NEW", "#241F20", 1.52, 1.38, 12, 16, 18, 16, 12, ['W','L','D','D','W'], 'ENG', 44.000, 1815),
            AVL: mkClub('PL', 362, "Aston Villa", "AVL", "#670E36", 1.45, 1.32, 12, 16, 19, 15, 13, ['W','D','D','D','D'], 'ENG', 83.000, 1840),
            NFO: mkClub('PL', 393, "Nottingham Forest", "NFO", "#DD0000", 1.18, 1.38, 12, 12, 17, 12, 14, ['D','L','W','L','W'], 'ENG', 22.100, 1720),
            IPS: mkClub('PL', 373, "Ipswich Town", "IPS", "#3A64A3", 1.34, 1.56, 12, 17, 24, 12, 15, ['D','D','L','L','D'], 'ENG', 22.100, 1645),
            COV: mkClub('PL', 388, "Coventry City", "COV", "#0593D0", 1.28, 1.52, 12, 13, 24, 12, 16, ['L','W','L','W','L'], 'ENG', 22.100, 1590, [], "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/KHpmY4tIwqiutl8Cfl0MAw_500x500.png"),
            FUL: mkClub('PL', 370, "Fulham", "FUL", "#111827", 1.32, 1.28, 12, 12, 15, 11, 17, ['W','D','D','D','L'], 'ENG', 22.100, 1735),
            SUN: mkClub('PL', 366, "Sunderland", "SUN", "#EB172B", 1.05, 1.62, 12, 8, 19, 9, 18, ['D','L','W','D','L'], 'ENG', 23.903, 1650, [], "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/CQFeTfHrtxqgr3VKWtTwfA_500x500.png"),
            MUN: mkClub('PL', 360, "Manchester United", "MUN", "#DA291C", 1.35, 1.58, 12, 14, 27, 8, 19, ['L','L','D','L','L'], 'ENG', 76.500, 1795),
            CRY: mkClub('PL', 384, "Crystal Palace", "CRY", "#1B458F", 1.18, 1.72, 12, 14, 30, 7, 20, ['L','L','L','L','L'], 'ENG', 23.903, 1715, [], "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/8piQOzndGmApKYTcvyN9vA_500x500.png")
        },
        LALIGA: {
// ... existing code ...
        ['MW11','LIV','MUN','2026-11-22T16:30:00Z','FT',4,0],['MW11','BRE','EVE','2026-11-23T20:00:00Z','FT',4,0],
        ['MW12','NFO','CHE','2026-11-27T20:00:00Z','FT',3,2],['MW12','LEE','COV','2026-11-28T15:00:00Z','FT',3,0],
        ['MW12','MUN','BRE','2026-11-28T15:00:00Z','FT',0,4],['MW12','IPS','AVL','2026-11-28T17:30:00Z','FT',2,2],
        ['MW12','EVE','LIV','2026-11-29T12:00:00Z','FT',1,1],['MW12','BHA','NEW','2026-11-29T14:05:00Z','FT',0,1],
        ['MW12','CRY','HUL','2026-11-29T14:05:00Z','FT',2,3],['MW12','SUN','TOT','2026-11-29T14:05:00Z','FT',0,2],
        ['MW12','FUL','BOU','2026-11-29T14:05:00Z','FT',1,2],['MW12','ARS','MCI','2026-11-29T16:30:00Z','FT',2,2],
        ['MW2','CRY','MCI','2026-08-28T19:00:00Z','FT',1,4],['MW2','LIV','NFO','2026-08-29T11:30:00Z','FT',2,2],
        ['MW2','BOU','EVE','2026-08-29T14:00:00Z','FT',1,1],['MW2','COV','HUL','2026-08-29T14:00:00Z','FT',0,1],
        ['MW2','TOT','NEW','2026-08-29T14:00:00Z','FT',0,2],['MW2','LEE','BRE','2026-08-29T14:00:00Z','FT',1,1],
        ['MW2','SUN','FUL','2026-08-29T16:30:00Z','FT',1,0],['MW2','CHE','BHA','2026-08-30T13:00:00Z','FT',4,3],
        ['MW2','MUN','IPS','2026-08-30T15:30:00Z','FT',5,2],['MW2','AVL','ARS','2026-08-31T19:00:00Z','FT',0,1],
        ['MW3','IPS','LIV','2026-09-04T19:00:00Z','FT',0,2],['MW3','NEW','BOU','2026-09-05T11:30:00Z','FT',2,2],
        ['MW3','BRE','SUN','2026-09-05T14:00:00Z','FT',1,1],['MW3','BHA','LEE','2026-09-05T14:00:00Z','FT',1,1],
        ['MW3','FUL','CRY','2026-09-05T14:00:00Z','FT',2,3],['MW3','MCI','COV','2026-09-05T14:00:00Z','FT',1,0],
        ['MW3','NFO','TOT','2026-09-05T16:30:00Z','FT',0,0],['MW3','HUL','AVL','2026-09-06T13:00:00Z','FT',0,0],
        ['MW3','EVE','MUN','2026-09-06T13:00:00Z','FT',2,2],['MW3','ARS','CHE','2026-09-06T15:30:00Z','FT',2,1],
        ['MW4','AVL','NFO','2026-09-12T11:30:00Z','FT',1,2],['MW4','BOU','BRE','2026-09-12T14:00:00Z','FT',2,2],
        ['MW4','CHE','HUL','2026-09-12T14:00:00Z','FT',2,2],['MW4','CRY','IPS','2026-09-12T14:00:00Z','FT',2,3],
        ['MW4','LIV','FUL','2026-09-12T14:00:00Z','FT',0,0],['MW4','TOT','EVE','2026-09-12T14:00:00Z','FT',0,0],
        ['MW4','SUN','ARS','2026-09-12T16:30:00Z','FT',0,2],['MW4','COV','BHA','2026-09-13T13:00:00Z','FT',0,5],
        ['MW4','MUN','MCI','2026-09-13T15:30:00Z','FT',0,1],['MW4','LEE','NEW','2026-09-14T19:00:00Z','FT',4,1],
        ['MW5','BRE','CHE','2026-09-18T19:00:00Z','FT',3,0],['MW5','TOT','AVL','2026-09-19T11:30:00Z','FT',2,3],
        ['MW5','BHA','ARS','2026-09-19T14:00:00Z','FT',3,0],['MW5','EVE','IPS','2026-09-19T14:00:00Z','FT',1,0],
        ['MW5','NEW','HUL','2026-09-19T14:00:00Z','FT',2,1],['MW5','NFO','COV','2026-09-19T14:00:00Z','FT',0,1],
        ['MW5','BOU','LIV','2026-09-19T16:30:00Z','FT',0,1],['MW5','LEE','CRY','2026-09-20T13:00:00Z','FT',0,0],
        ['MW5','MCI','SUN','2026-09-20T13:00:00Z','FT',5,3],['MW5','FUL','MUN','2026-09-20T15:30:00Z','FT',1,1],
        ['MW6','ARS','LEE','2026-10-10T11:30:00Z','FT',2,1],['MW6','AVL','BRE','2026-10-10T14:00:00Z','FT',2,2],
        ['MW6','CHE','BOU','2026-10-10T14:00:00Z','FT',5,1],['MW6','IPS','FUL','2026-10-10T14:00:00Z','FT',2,1],
        ['MW6','SUN','BHA','2026-10-10T14:00:00Z','FT',0,2],['MW6','MUN','TOT','2026-10-10T16:30:00Z','FT',1,1],
        ['MW6','CRY','NFO','2026-10-11T13:00:00Z','FT',3,1],['MW6','HUL','EVE','2026-10-11T13:00:00Z','FT',2,2],
        ['MW6','LIV','MCI','2026-10-11T15:30:00Z','FT',0,3],['MW6','COV','NEW','2026-10-12T19:00:00Z','FT',4,1],
        ['MW7','EVE','CHE','2026-10-17T11:30:00Z','FT',0,2],['MW7','BRE','LIV','2026-10-17T14:00:00Z','FT',1,2],
        ['MW7','FUL','HUL','2026-10-17T14:00:00Z','FT',1,0],['MW7','MCI','IPS','2026-10-17T14:00:00Z','FT',3,2],
        ['MW7','NEW','AVL','2026-10-17T14:00:00Z','FT',0,1],['MW7','BOU','SUN','2026-10-17T16:30:00Z','FT',2,0],
        ['MW7','BHA','CRY','2026-10-18T13:00:00Z','FT',5,0],['MW7','LEE','MUN','2026-10-18T13:00:00Z','FT',1,1],
        ['MW7','NFO','ARS','2026-10-18T15:30:00Z','FT',0,1],['MW7','TOT','COV','2026-10-19T19:00:00Z','FT',3,1],
        ['MW8','IPS','NFO','2026-10-23T19:00:00Z','FT',1,1],['MW8','AVL','MCI','2026-10-24T11:30:00Z','FT',2,1],
        ['MW8','ARS','EVE','2026-10-24T14:00:00Z','FT',2,0],['MW8','COV','FUL','2026-10-24T14:00:00Z','FT',0,1],
        ['MW8','CHE','TOT','2026-10-24T14:00:00Z','FT',0,2],['MW8','CRY','NEW','2026-10-24T14:00:00Z','FT',0,2],
        ['MW8','HUL','BRE','2026-10-24T16:30:00Z','FT',1,1],['MW8','LIV','BHA','2026-10-25T14:00:00Z','FT',2,0],
        ['MW8','MUN','BOU','2026-10-25T14:00:00Z','FT',0,3],['MW8','SUN','LEE','2026-10-25T16:30:00Z','FT',0,0],
        ['MW9','CHE','MUN','2026-10-31T12:30:00Z','FT',2,0],['MW9','BOU','LEE','2026-10-31T15:00:00Z','FT',2,0],
        ['MW9','BRE','NFO','2026-10-31T15:00:00Z','FT',2,0],['MW9','COV','SUN','2026-10-31T15:00:00Z','FT',3,1],
        ['MW9','HUL','IPS','2026-10-31T15:00:00Z','FT',2,2],['MW9','MCI','BHA','2026-10-31T15:00:00Z','FT',0,1],
        ['MW9','TOT','CRY','2026-10-31T17:30:00Z','FT',2,0],['MW9','AVL','FUL','2026-11-01T14:00:00Z','FT',1,1],
        ['MW9','LIV','ARS','2026-11-01T16:30:00Z','FT',0,1],['MW9','NEW','EVE','2026-11-02T20:00:00Z','FT',0,1],
        ['MW13','COV','IPS','2026-12-01T20:00:00Z','UPCOMING'],['MW13','CHE','CRY','2026-12-02T19:30:00Z','UPCOMING'],
// ... existing code ...
    const FootballDB = {
        DB_VERSION: 'v76',
        STORAGE_KEY: 'football_predictor_db_v76',
        state: { version: 'v76', leagues: {} },

        makeCrestSvg(code, bgHex = '#37003c') {
// ... existing code ...
                // 2. Tight 7-Day Scoreboard Windows (±14 Days Total — prevents busy-week truncation)
                onProgress(`Syncing ${cfg.name} live & ±14-day match scores...`);
                const fmtYmd = (d) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
                const now = new Date();
                const past14 = new Date(now.getTime() - 14 * 86400000);
                const past7 = new Date(now.getTime() - 7 * 86400000);
                const next7 = new Date(now.getTime() + 7 * 86400000);
                const next14 = new Date(now.getTime() + 14 * 86400000);

                const sbUrls = [
                    `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?limit=150`,
                    `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${fmtYmd(past7)}-${fmtYmd(now)}&limit=150`,
                    `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${fmtYmd(past14)}-${fmtYmd(past7)}&limit=150`,
                    `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${fmtYmd(now)}-${fmtYmd(next7)}&limit=150`,
                    `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${fmtYmd(next7)}-${fmtYmd(next14)}&limit=150`
                ];

                // Store an array of events per pair so an older season/cup tie never blocks a current-season fixture
                const harvestedOverlay = new Map();
                const harvestEventIntoOverlay = (ev) => {
                    const comp = ev?.competitions?.[0];
                    if (!comp || !Array.isArray(comp.competitors) || comp.competitors.length < 2) return;
                    const homeComp = comp.competitors.find(c => c.homeAway === 'home');
                    const awayComp = comp.competitors.find(c => c.homeAway === 'away');
                    const hCode = resolveTeamCode(homeComp?.team);
                    const aCode = resolveTeamCode(awayComp?.team);
                    if (!hCode || !aCode) return;

                    const stType = comp.status?.type || ev.status?.type || {};
                    const state = stType.state || 'pre';
                    const rawStatusLabel = `${stType.name || ''} ${stType.description || ''} ${stType.shortDetail || ''}`;
                    const isPostponed = /postponed|ppd/i.test(rawStatusLabel);
                    const isSuspended = /suspended|susp|abandoned/i.test(rawStatusLabel);
                    const isCompleted = (Boolean(stType.completed) || state === 'post') && !isPostponed && !isSuspended;
                    const isLive = state === 'in';
                    const hScore = parseScoreSafe(homeComp?.score);
                    const aScore = parseScoreSafe(awayComp?.score);
                    const utcIso = ev.date || comp.date || null;
                    const ts = utcIso ? new Date(utcIso).getTime() : NaN;
                    const statusText = isCompleted ? 'FT' : (isLive ? (stType.shortDetail || 'LIVE') : (isSuspended ? 'SUSP' : (isPostponed ? 'PPD' : 'UPCOMING')));

                    const key = `${hCode}-${aCode}`;
                    const entry = { id: ev.id ? String(ev.id) : '', hCode, aCode, utcIso, ts, status: statusText, isLive, isCompleted, hScore, aScore };
                    if (!harvestedOverlay.has(key)) harvestedOverlay.set(key, []);
                    const list = harvestedOverlay.get(key);

                    // Deduplicate same match (same ESPN event ID or kickoff within 3 days)
                    const dupIdx = list.findIndex(e =>
                        (entry.id && e.id && e.id === entry.id) ||
                        (!isNaN(e.ts) && !isNaN(entry.ts) && Math.abs(e.ts - entry.ts) <= 3 * 86400000)
                    );
                    if (dupIdx === -1) {
                        list.push(entry);
                    } else {
                        const prev = list[dupIdx];
                        if ((entry.isCompleted && !prev.isCompleted) || (entry.isLive && !prev.isCompleted) || (entry.hScore !== undefined && prev.hScore === undefined)) {
                            list[dupIdx] = entry;
                        }
                    }
                };

                const sbResponses = await Promise.all(sbUrls.map(u => {
// ... existing code ...
                // 4. Overlay Live & Completed Scores onto Season Fixtures (Date-Matched within ±28 Days)
                harvestedCount = Array.from(harvestedOverlay.values()).reduce((sum, arr) => sum + arr.length, 0);
                (lg.fixtures || []).forEach(f => {
                    const candidates = harvestedOverlay.get(`${f.homeCode}-${f.awayCode}`);
                    if (!candidates || candidates.length === 0) return;
                    const fMs = f.utcIso ? new Date(f.utcIso).getTime() : NaN;

                    const inWindow = candidates.filter(ov => {
                        if (isNaN(fMs) || isNaN(ov.ts)) return true;
                        return Math.abs(fMs - ov.ts) <= 28 * 86400000;
                    });
                    if (inWindow.length === 0) return;

                    // Pick closest match in time, prioritizing Completed/Live over Upcoming
                    inWindow.sort((a, b) => {
                        const aRank = a.isCompleted ? 2 : (a.isLive ? 1 : 0);
                        const bRank = b.isCompleted ? 2 : (b.isLive ? 1 : 0);
                        if (aRank !== bRank) return bRank - aRank;
                        const ad = (isNaN(fMs) || isNaN(a.ts)) ? 0 : Math.abs(fMs - a.ts);
                        const bd = (isNaN(fMs) || isNaN(b.ts)) ? 0 : Math.abs(fMs - b.ts);
                        return ad - bd;
                    });

                    const ov = inWindow[0];
                    if (ov.utcIso) f.utcIso = ov.utcIso;
                    if ((ov.isCompleted || ov.isLive) && ov.hScore !== undefined && ov.aScore !== undefined) {
                        const changed = (f.status !== ov.status || f.hScore !== ov.hScore || f.aScore !== ov.aScore || f.isLive !== ov.isLive);
                        f.status = ov.status;
                        f.isLive = ov.isLive;
                        f.hScore = ov.hScore;
                        f.aScore = ov.aScore;
                        delete f.statusNote;
                        if (changed) scoresUpdated++;
                    } else if (ov.status === 'PPD' || ov.status === 'SUSP') {
                        if (f.status !== ov.status) scoresUpdated++;
                        f.status = ov.status;
                        f.isLive = false;
                        f.statusNote = ov.status === 'SUSP' ? 'Suspended • Awaiting Resumption' : 'Postponed (Cup / Schedule)';
                    }
                });

                lg.standings = this.buildStandingsSnapshot(targetTeams, cfg.phaseType || 'LEAGUE', leagueKey);
                lg.activeRound = this.resolveCurrentRoundFromFixtures(leagueKey, lg.fixtures);
                lg.lastSyncedAt = new Date().toISOString();
                this.save();

                return {
                    apiCalls,
                    standingsUpdated,
                    scoresUpdated,
                    harvestedCount,
                    formsUpdated,
                    healedIdsCount: healedIds.size,
                    activeRound: lg.activeRound
                };
            } catch (err) {
                return { error: err?.message || 'ESPN fetch failed', apiCalls };
            }
        }
    };

    FootballDB.init();

    // Step 3a (v68): Apply verified 2026-27 Bundesliga BL1-BL11 results (99 matches) & 11-game standings
    (function applyVerifiedBundesligaV68() {
        const lg = FootballDB.getLeague('BUNDESLIGA');
        if (!lg || !lg.teams || !Array.isArray(lg.fixtures)) return;

        const blPacked = [
            ['BL1','2026-08-29','BAY-STU 5:1 18:30 2026-08-28|ELV-LEV 3:2 13:30|KOL-TSG 3:2 13:30|UNB-SGE 3:3 13:30|M05-PAD 0:0 13:30|RBL-BMG 3:0 13:30|DOR-HSV 2:0 16:30|SCF-SVW 4:1 13:30 2026-08-30|FCA-S04 3:0 15:30 2026-08-30'],
            ['BL2','2026-09-05','STU-KOL 4:1 18:30 2026-09-04|PAD-SCF 0:1 13:30|SVW-RBL 3:1 13:30|BMG-ELV 3:4 13:30|LEV-UNB 4:0 13:30|TSG-DOR 2:3 13:30|S04-BAY 0:0 16:30|HSV-M05 0:5 13:30 2026-09-06|SGE-FCA 1:4 15:30 2026-09-06'],
            ['BL3','2026-09-12','UNB-S04 1:3 18:30 2026-09-11|M05-SGE 1:3 13:30|FCA-LEV 2:2 13:30|SCF-BMG 5:0 13:30|TSG-STU 2:1 13:30|DOR-PAD 3:0 13:30|KOL-SVW 1:1 16:30|RBL-HSV 5:0 13:30 2026-09-13|ELV-BAY 1:2 15:30 2026-09-13'],
            ['BL4','2026-09-19','BAY-UNB 7:0 18:30 2026-09-18|SVW-FCA 3:2 13:30|HSV-KOL 2:1 13:30|BMG-M05 3:4 13:30|SGE-SCF 2:2 13:30|STU-DOR 0:1 16:30|LEV-RBL 2:0 13:30 2026-09-20|S04-ELV 0:0 15:30 2026-09-20|PAD-TSG 3:1 17:30 2026-09-20'],
            ['BL5','2026-10-10','UNB-ELV 1:0 18:30 2026-10-09|DOR-SVW 2:2 13:30|RBL-SGE 6:0 13:30|TSG-HSV 2:3 13:30|SCF-S04 2:1 13:30|KOL-BMG 2:1 13:30|FCA-BAY 2:2 16:30|M05-LEV 3:4 13:30 2026-10-11|PAD-STU 0:2 15:30 2026-10-11'],
            ['BL6','2026-10-17','S04-M05 0:1 18:30 2026-10-16|LEV-SCF 2:1 13:30|SGE-KOL 1:0 13:30|UNB-DOR 0:0 13:30|BMG-TSG 1:2 13:30|SVW-PAD 2:2 13:30|BAY-RBL 6:1 16:30|HSV-STU 1:0 13:30 2026-10-18|ELV-FCA 4:3 15:30 2026-10-18'],
            ['BL7','2026-10-24','PAD-HSV 1:0 18:30 2026-10-23|RBL-ELV 4:0 13:30|STU-BMG 2:3 13:30|TSG-LEV 3:0 13:30|FCA-UNB 1:1 13:30|KOL-S04 0:0 13:30|DOR-SGE 1:0 16:30|SCF-BAY 1:3 14:30 2026-10-25|M05-SVW 2:3 16:30 2026-10-25'],
            ['BL8','2026-10-31','ELV-M05 4:1 19:30 2026-10-30|LEV-STU 2:4 14:30|SGE-HSV 3:1 14:30|FCA-SCF 1:2 14:30|UNB-KOL 1:1 14:30|S04-RBL 0:2 14:30|BAY-DOR 2:2 17:30|BMG-PAD 0:0 14:30 2026-11-01|SVW-TSG 2:0 16:30 2026-11-01'],
            ['BL9','2026-11-07','HSV-BMG 3:1 19:30 2026-11-06|DOR-ELV 2:1 14:30|RBL-FCA 5:2 14:30|TSG-S04 2:1 14:30|SCF-UNB 2:0 14:30|M05-BAY 1:2 14:30|KOL-LEV 1:2 17:30|STU-SVW 1:0 14:30 2026-11-08|PAD-SGE 2:2 16:30 2026-11-08'],
            ['BL10','2026-11-21','BAY-KOL 1:1 19:30 2026-11-20|ELV-SCF 0:1 14:30|BMG-DOR 0:1 14:30|UNB-RBL 1:5 14:30|SGE-TSG 1:0 14:30|LEV-PAD 4:0 14:30|S04-STU 0:0 17:30|FCA-M05 3:1 14:30 2026-11-22|SVW-HSV 4:0 16:30 2026-11-22'],
            ['BL11','2026-11-28','SVW-BMG 3:3 19:30 2026-11-27|PAD-S04 8:1 14:30|KOL-ELV 5:0 14:30|HSV-BAY 0:0 14:30|M05-UNB 2:1 14:30|STU-SGE 2:2 17:30|SCF-RBL 2:2 14:30 2026-11-29|TSG-FCA 0:4 16:30 2026-11-29|DOR-LEV 1:2 18:30 2026-11-29']
        ];

        const verifiedRounds = new Set(blPacked.map(r => r[0]));
        const parsed = [];
        blPacked.forEach(([round, defaultDate, listStr]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const [hScore, aScore] = parts[1].split(':').map(Number);
                const time = parts[2] || '14:30';
                const dt = parts[3] || defaultDate;
                parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'FT', isLive: false, hScore, aScore });
            });
        });

        // Preserve BL12-BL34 fixtures (including any live ESPN syncs) and replace BL1-BL11 with verified results
        const remaining = lg.fixtures.filter(f => !verifiedRounds.has(f.round));
        lg.fixtures = [...parsed, ...remaining].sort((a, b) =>
            (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
        );

        // Update Bundesliga 11-game standings only if not yet advanced past MD11 by a future live ESPN sync
        const maxPlayed = Math.max(...Object.values(lg.teams).map(t => Number(t.played || 0)));
        if (maxPlayed <= 11) {
            const blStats11 = {
                DOR: [11, 18, 9, 24, 1, 'WDWWL'], BAY: [11, 30, 10, 23, 2, 'WDWDD'], SCF: [11, 23, 12, 23, 3, 'LWWWD'],
                RBL: [11, 34, 16, 22, 4, 'WWWWD'], LEV: [11, 26, 18, 22, 5, 'LLWWW'], SVW: [11, 24, 18, 19, 6, 'WWLWD'],
                SGE: [11, 18, 22, 16, 7, 'LWDWD'], FCA: [11, 27, 21, 15, 8, 'DLLWW'], STU: [11, 17, 17, 14, 9, 'LWWDD'],
                KOL: [11, 16, 15, 13, 10, 'DDLDW'], PAD: [11, 16, 16, 13, 11, 'WDDLW'], M05: [11, 21, 23, 13, 12, 'LLLLW'],
                ELV: [11, 17, 24, 13, 13, 'LWLLL'], HSV: [11, 10, 24, 13, 14, 'LLWLD'], TSG: [11, 16, 22, 12, 15, 'WLWLL'],
                S04: [11, 6, 19, 7, 16, 'DLLDL'], UNB: [11, 9, 28, 7, 17, 'DDLLL'], BMG: [11, 15, 29, 5, 18, 'WDLLD']
            };
            Object.entries(blStats11).forEach(([code, [played, gf, ga, pts, rank, formStr]]) => {
                const t = lg.teams[code];
                if (!t) return;
                t.played = played; t.gf = gf; t.ga = ga; t.gd = gf - ga; t.pts = pts; t.espnRank = rank;
                if (!Array.isArray(t.formDetails) || t.formDetails.length === 0) t.form = formStr.split('');
            });
        }

        lg.standings = FootballDB.buildStandingsSnapshot(lg.teams, 'LEAGUE', 'BUNDESLIGA');
        lg.activeRound = FootballDB.resolveCurrentRoundFromFixtures('BUNDESLIGA', lg.fixtures);
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // Step 3b (v69): Apply verified 2026-27 La Liga MD1-MD14 results (139 FT + 1 rescheduled MD8) & 14-game standings
    (function applyVerifiedLaLigaV69() {
        const lg = FootballDB.getLeague('LALIGA');
        if (!lg || !lg.teams || !Array.isArray(lg.fixtures)) return;

        const llPacked = [
            ['MD1','2026-08-16','ALA-GET 3:0 17:30 2026-08-15|SEV-RAY 2:1 19:30 2026-08-15|RAC-VIL 2:2 15:00|ESP-LEV 3:0 17:00|DEP-ELC 1:1 19:00 2026-08-17|ATM-MAL 2:0 19:00 2026-08-19|VAL-BET 0:1 19:00 2026-08-25|RMA-RSO 4:1 19:00 2026-08-26|CEL-OSA 1:2 18:30 2026-08-27|BAR-ATH 2:0 19:00 2026-08-27'],
            ['MD2','2026-08-23','RAY-ALA 1:1 19:00 2026-08-20|BET-RSO 1:0 19:00 2026-08-21|ATH-SEV 1:3 15:00 2026-08-22|VAL-CEL 0:0 17:30 2026-08-22|ESP-RMA 1:2 19:30 2026-08-22|ATM-VIL 2:2 15:00|GET-RAC 1:0 17:30|ELC-BAR 0:5 19:30|OSA-LEV 0:0 17:30 2026-08-24|MAL-DEP 1:1 19:30 2026-08-24'],
            ['MD3','2026-08-30','RAC-ELC 3:2 17:00 2026-08-28|ALA-VIL 1:0 19:30 2026-08-28|LEV-BET 5:2 15:00 2026-08-29|RSO-ESP 2:1 17:00 2026-08-29|SEV-ATM 1:3 19:30 2026-08-29|RMA-MAL 4:0 15:00|DEP-VAL 3:1 17:30|CEL-ATH 0:2 19:30|OSA-GET 1:0 17:30 2026-08-31|BAR-RAY 5:2 19:30 2026-08-31'],
            ['MD4','2026-09-06','BET-RMA 1:0 19:00 2026-09-04|ATH-ATM 3:0 14:15 2026-09-05|RAY-RAC 3:2 16:30 2026-09-05|VIL-DEP 2:3 19:00 2026-09-05|VAL-BAR 0:5 14:15|ALA-OSA 5:2 16:30|MAL-LEV 0:0 16:30|ESP-SEV 1:1 19:00|GET-CEL 1:1 17:00 2026-09-07|ELC-RSO 2:3 19:00 2026-09-07'],
            ['MD5','2026-09-13','SEV-VAL 1:0 19:00 2026-09-11|RAC-ALA 2:1 12:00 2026-09-12|OSA-ESP 0:2 14:15 2026-09-12|ATH-ELC 1:1 16:30 2026-09-12|RMA-RAY 4:1 19:00 2026-09-12|CEL-MAL 1:1 12:00|LEV-BAR 2:4 14:15|GET-DEP 1:1 16:30|RSO-ATM 0:3 19:00|VIL-BET 1:2 19:00 2026-09-14'],
            ['MD6','2026-09-16','RSO-CEL 0:0 19:00 2026-09-03|RAY-ESP 2:1 17:00 2026-09-15|ALA-VAL 0:1 17:00 2026-09-15|ELC-RMA 2:3 19:00 2026-09-15|ATM-OSA 4:0 17:00|DEP-SEV 0:1 17:00|BAR-RAC 7:2 19:30|BET-GET 1:0 15:00 2026-09-17|MAL-VIL 1:3 19:30 2026-09-17|LEV-ATH 3:1 18:00 2026-10-21'],
            ['MD7','2026-09-20','ESP-ELC 1:3 19:00 2026-09-18|OSA-RAY 1:1 12:00 2026-09-19|ATH-ALA 0:0 14:15 2026-09-19|CEL-RAC 5:0 16:30 2026-09-19|SEV-BAR 1:3 19:00 2026-09-19|GET-MAL 1:0 12:00|ATM-RMA 2:1 14:15|DEP-BET 1:1 16:30|VIL-LEV 3:1 16:30|VAL-RSO 2:3 19:00'],
            ['MD8','2026-10-11','MAL-ESP 1:1 19:00 2026-10-09|ALA-ATM 1:2 14:15 2026-10-10|BAR-GET 3:0 16:30 2026-10-10|RMA-VIL 1:0 19:00 2026-10-10|RAY-ATH RESCHED 19:00 2026-12-09|ELC-CEL 0:0 12:00|RSO-DEP 3:2 14:15|BET-OSA 5:2 16:30|RAC-VAL 2:2 19:00|LEV-SEV 3:3 19:00 2026-10-12'],
            ['MD9','2026-10-18','DEP-LEV 1:1 19:00 2026-10-16|ESP-ATM 0:1 12:00 2026-10-17|VIL-ELC 0:0 14:15 2026-10-17|BET-BAR 2:5 16:30 2026-10-17|VAL-ATH 0:0 19:00 2026-10-17|OSA-RAC 2:0 12:00|CEL-ALA 2:1 14:15|MAL-RSO 2:5 16:30|RMA-SEV 4:1 19:00|GET-RAY 1:1 19:00 2026-10-19'],
            ['MD10','2026-10-25','ALA-MAL 1:1 19:00 2026-10-23|RAY-ELC 0:3 12:00 2026-10-24|RAC-ESP 2:1 14:15 2026-10-24|VAL-VIL 1:2 16:30 2026-10-24|ATM-DEP 1:0 19:00 2026-10-24|ATH-GET 4:0 13:00|CEL-BET 0:0 15:15|RSO-LEV 2:1 17:30|BAR-RMA 1:2 20:00|SEV-OSA 2:0 20:00 2026-10-26'],
            ['MD11','2026-11-01','VIL-ESP 0:1 20:00 2026-10-30|LEV-ATM 0:2 13:00 2026-10-31|RAY-CEL 3:0 15:15 2026-10-31|BET-MAL 2:1 17:30 2026-10-31|BAR-ALA 6:1 20:00 2026-10-31|GET-SEV 3:1 13:00|RAC-RMA 0:3 15:15|ELC-VAL 0:1 17:30|ATH-RSO 2:1 20:00|DEP-OSA 2:1 20:00 2026-11-02'],
            ['MD12','2026-11-08','SEV-ALA 0:0 20:00 2026-11-06|MAL-RAC 1:2 13:00 2026-11-07|ESP-DEP 0:0 15:15 2026-11-07|OSA-ATH 1:1 17:30 2026-11-07|VAL-RMA 0:3 20:00 2026-11-07|ELC-BET 0:2 13:00|RSO-RAY 1:0 15:15|CEL-LEV 0:0 17:30|VIL-GET 2:0 17:30|ATM-BAR 1:2 20:00'],
            ['MD13','2026-11-21','ATH-ESP 0:1 20:00 2026-11-20|ALA-DEP 3:1 13:00|RAY-VAL 0:1 15:15|SEV-BET 1:1 17:30|RMA-CEL 2:1 20:00|BAR-VIL 3:2 13:00 2026-11-22|RAC-RSO 3:2 15:15 2026-11-22|OSA-MAL 1:0 17:30 2026-11-22|GET-ATM 0:3 20:00 2026-11-22|LEV-ELC 1:1 20:00 2026-11-23'],
            ['MD14','2026-11-28','LEV-RAC 1:3 20:00 2026-11-27|BET-RAY 0:1 13:00|MAL-ATH 3:4 15:15|ELC-ATM 2:3 17:30|RMA-ALA 1:2 20:00|VAL-OSA 1:1 13:00 2026-11-29|DEP-BAR 1:5 15:15 2026-11-29|CEL-VIL 1:2 17:30 2026-11-29|RSO-SEV 2:4 20:00 2026-11-29|ESP-GET 0:0 20:00 2026-11-30']
        ];

        const verifiedRounds = new Set(llPacked.map(r => r[0]));
        const parsed = [];
        llPacked.forEach(([round, defaultDate, listStr]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const sc = parts[1];
                const time = parts[2] || '15:15';
                const dt = parts[3] || defaultDate;
                if (sc && sc.includes(':')) {
                    const [hScore, aScore] = sc.split(':').map(Number);
                    parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'FT', isLive: false, hScore, aScore });
                } else if (sc === 'RESCHED' || sc === 'PPD' || sc === 'SUSP') {
                    const note = (round === 'MD8' && homeCode === 'RAY' && awayCode === 'ATH') ? 'Suspended 0-0 • Rescheduled' : 'Rescheduled Fixture';
                    parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: sc, statusNote: note, isLive: false });
                } else {
                    parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'UPCOMING', isLive: false });
                }
            });
        });

        // Preserve MD15-MD38 fixtures (including any live ESPN syncs) and replace MD1-MD14 with verified results
        const remaining = lg.fixtures.filter(f => !verifiedRounds.has(f.round));
        lg.fixtures = [...parsed, ...remaining].sort((a, b) =>
            (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
        );

        // Update La Liga 14-game standings only if not yet advanced past MD14 by a future live ESPN sync
        const maxPlayed = Math.max(...Object.values(lg.teams).map(t => Number(t.played || 0)));
        if (maxPlayed <= 14) {
            const llStats14 = {
                BAR: [14, 56, 16, 39, 1, 'LWWWW'], ATM: [14, 29, 12, 34, 2, 'WWLWW'], RMA: [14, 34, 13, 33, 3, 'WWWWL'],
                BET: [14, 21, 17, 27, 4, 'DWWDL'], SEV: [14, 22, 22, 22, 5, 'WLDDW'], RSO: [14, 25, 27, 22, 6, 'WLWLL'],
                RAC: [14, 23, 33, 20, 7, 'WLWWW'], ATH: [13, 19, 15, 19, 8, 'WWDLW'], ALA: [14, 20, 19, 19, 9, 'DLDWW'],
                VIL: [14, 21, 19, 18, 10, 'WLWLW'], ESP: [14, 14, 14, 16, 11, 'LWDWD'], OSA: [14, 14, 24, 16, 12, 'LLDWD'],
                DEP: [14, 17, 22, 15, 13, 'LWDLL'], RAY: [13, 16, 22, 15, 14, 'LWLLW'], CEL: [14, 12, 14, 13, 15, 'DLDLL'],
                VAL: [14, 10, 21, 13, 16, 'LWLWD'], GET: [14, 8, 21, 13, 17, 'LWLLD'], LEV: [14, 18, 25, 12, 18, 'LLDDL'],
                ELC: [14, 17, 24, 11, 19, 'WLLDL'], MAL: [14, 12, 28, 5, 20, 'DLLLL']
            };
            Object.entries(llStats14).forEach(([code, [played, gf, ga, pts, rank, formStr]]) => {
                const t = lg.teams[code];
                if (!t) return;
                t.played = played; t.gf = gf; t.ga = ga; t.gd = gf - ga; t.pts = pts; t.espnRank = rank;
                if (!Array.isArray(t.formDetails) || t.formDetails.length === 0) t.form = formStr.split('');
            });
        }

        lg.standings = FootballDB.buildStandingsSnapshot(lg.teams, 'LEAGUE', 'LALIGA');
        lg.activeRound = FootballDB.resolveCurrentRoundFromFixtures('LALIGA', lg.fixtures);
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // v71: Replace synthetic PL MW14-MW38 with all 250 official 2026-27 Premier League fixtures
    (function applyVerifiedPremierLeagueV71() {
        const lg = FootballDB.getLeague('PL');
        if (!lg || !Array.isArray(lg.fixtures)) return;

        const plFuturePacked = [
            ['MW14','2026-12-05','CHE-LIV - 12:30|AVL-CRY - 15:00|BOU-HUL - 15:00|MUN-COV - 15:00|LEE-IPS - 15:00|NFO-BHA - 17:30|BRE-MCI - 20:00|EVE-FUL - 14:00 2026-12-06|NEW-SUN - 14:00 2026-12-06|TOT-ARS - 16:30 2026-12-06','15:00'],
            ['MW15','2026-12-12','FUL-BRE - 15:00|IPS-NEW - 15:00|LIV-LEE - 15:00|MCI-CHE - 17:30|ARS-BOU - 14:00 2026-12-13|BHA-EVE - 14:00 2026-12-13|SUN-NFO - 14:00 2026-12-13|COV-AVL - 16:30 2026-12-13|CRY-MUN - 19:00 2026-12-13|HUL-TOT - 20:00 2026-12-14','15:00'],
            ['MW16','2026-12-19','BRE-NEW - 12:30|BOU-COV - 15:00|LEE-FUL - 15:00|MCI-HUL - 15:00|LIV-TOT - 17:30|BHA-IPS - 14:00 2026-12-20|NFO-EVE - 14:00 2026-12-20|SUN-CRY - 14:00 2026-12-20|ARS-MUN - 16:30 2026-12-20|CHE-AVL - 20:00 2026-12-21','15:00'],
            ['MW17','2026-12-26','AVL-LEE - 12:30|EVE-SUN - 15:00|FUL-BHA - 15:00|IPS-BRE - 15:00|TOT-BOU - 15:00|HUL-LIV - 17:30|NEW-MCI - 20:00|COV-CHE - 14:00 2026-12-27|MUN-NFO - 16:30 2026-12-27|CRY-ARS - 19:00 2026-12-27','15:00'],
            ['MW18','2026-12-30','HUL-LEE - 19:30 2026-12-29|TOT-BHA - 19:30 2026-12-29|EVE-MCI - 20:15 2026-12-29|COV-BRE - 19:30|CRY-BOU - 19:30|FUL-ARS - 19:30|MUN-SUN - 19:30|NEW-NFO - 19:30|AVL-LIV - 20:15|IPS-CHE - 20:15','19:30'],
            ['MW19','2027-01-02','LEE-EVE - 20:00 2027-01-01|BHA-MUN - 12:30|ARS-IPS - 15:00|BRE-CRY - 15:00|LIV-COV - 15:00|NFO-FUL - 15:00|SUN-HUL - 15:00|BOU-AVL - 17:30|CHE-NEW - 14:00 2027-01-03|MCI-TOT - 16:30 2027-01-03','15:00'],
            ['MW20','2027-01-06','ARS-BRE - 19:30 2027-01-05|BHA-BOU - 19:30 2027-01-05|EVE-AVL - 19:30 2027-01-05|NFO-HUL - 19:30 2027-01-05|SUN-LIV - 20:15 2027-01-05|CRY-CHE - 19:30|FUL-TOT - 19:30|IPS-COV - 19:30|LEE-MCI - 20:15|MUN-NEW - 20:00 2027-01-07','19:30'],
            ['MW21','2027-01-16','COV-EVE - 12:30|CHE-SUN - 15:00|HUL-ARS - 15:00|LIV-CRY - 15:00|MCI-NFO - 15:00|NEW-FUL - 15:00|AVL-MUN - 17:30|BOU-IPS - 14:00 2027-01-17|TOT-LEE - 16:30 2027-01-17|BRE-BHA - 20:00 2027-01-18','15:00'],
            ['MW22','2027-01-23','FUL-AVL - 15:00|IPS-HUL - 15:00|ARS-NEW - 17:30|BHA-MCI - 20:00|CRY-TOT - 14:00 2027-01-24|EVE-BRE - 14:00 2027-01-24|NFO-BOU - 14:00 2027-01-24|SUN-COV - 14:00 2027-01-24|MUN-LIV - 16:30 2027-01-24|LEE-CHE - 20:00 2027-01-25','15:00'],
            ['MW23','2027-01-30','LIV-EVE - 12:30|AVL-IPS - 15:00|NEW-BHA - 15:00|CHE-NFO - 17:30|BOU-FUL - 14:00 2027-01-31|COV-LEE - 14:00 2027-01-31|HUL-CRY - 14:00 2027-01-31|TOT-SUN - 14:00 2027-01-31|MCI-ARS - 16:30 2027-01-31|BRE-MUN - 20:00 2027-02-01','15:00'],
            ['MW24','2027-02-06','ARS-LIV|BHA-HUL|CRY-COV|EVE-NEW|FUL-MCI|IPS-TOT|LEE-BOU|MUN-CHE|NFO-BRE|SUN-AVL','15:00'],
            ['MW25','2027-02-10','AVL-BOU|COV-LIV|CRY-BRE|EVE-LEE|FUL-NFO|HUL-SUN|IPS-ARS|MUN-BHA|NEW-CHE|TOT-MCI','20:00'],
            ['MW26','2027-02-20','BOU-CRY|ARS-FUL|BRE-COV|BHA-TOT|CHE-IPS|LEE-AVL|LIV-HUL|MCI-NEW|NFO-MUN|SUN-EVE','15:00'],
            ['MW27','2027-02-27','AVL-CHE|COV-BOU|CRY-SUN|EVE-NFO|FUL-LEE|HUL-MCI|IPS-BHA|MUN-ARS|NEW-BRE|TOT-LIV','15:00'],
            ['MW28','2027-03-03','BOU-TOT|ARS-CRY|BRE-IPS|BHA-FUL|CHE-COV|LEE-HUL|LIV-AVL|MCI-EVE|NFO-NEW|SUN-MUN','20:00'],
            ['MW29','2027-03-13','BOU-NEW|AVL-HUL|CHE-ARS|COV-MCI|CRY-FUL|LEE-BHA|LIV-IPS|MUN-EVE|SUN-BRE|TOT-NFO','15:00'],
            ['MW30','2027-03-20','ARS-SUN|BRE-BOU|BHA-COV|EVE-TOT|FUL-LIV|HUL-CHE|IPS-CRY|MCI-MUN|NEW-LEE|NFO-AVL','15:00'],
            ['MW31','2027-04-10','BOU-MCI|AVL-BHA|CHE-FUL|COV-ARS|CRY-EVE|LEE-NFO|LIV-NEW|MUN-HUL|SUN-IPS|TOT-BRE','14:00'],
            ['MW32','2027-04-17','ARS-AVL|BRE-LEE|BHA-CHE|EVE-BOU|FUL-SUN|HUL-COV|IPS-MUN|MCI-CRY|NEW-TOT|NFO-LIV','14:00'],
            ['MW33','2027-04-24','BOU-ARS|AVL-COV|BRE-FUL|CHE-MCI|EVE-BHA|LEE-LIV|MUN-CRY|NEW-IPS|NFO-SUN|TOT-HUL','14:00'],
            ['MW34','2027-05-01','ARS-TOT|BHA-NFO|COV-MUN|CRY-AVL|FUL-EVE|HUL-BOU|IPS-LEE|LIV-CHE|MCI-BRE|SUN-NEW','14:00'],
            ['MW35','2027-05-08','BOU-MUN|BRE-AVL|BHA-SUN|EVE-HUL|FUL-IPS|LEE-ARS|MCI-LIV|NEW-COV|NFO-CRY|TOT-CHE','14:00'],
            ['MW36','2027-05-15','ARS-NFO|AVL-NEW|CHE-EVE|COV-TOT|CRY-BHA|HUL-FUL|IPS-MCI|LIV-BRE|MUN-LEE|SUN-BOU','14:00'],
            ['MW37','2027-05-23','BOU-CHE|BRE-HUL|BHA-LIV|EVE-ARS|FUL-COV|LEE-SUN|MCI-AVL|NEW-CRY|NFO-IPS|TOT-MUN','14:00'],
            ['MW38','2027-05-30','ARS-BHA|AVL-TOT|CHE-BRE|COV-NFO|CRY-LEE|HUL-NEW|IPS-EVE|LIV-BOU|MUN-FUL|SUN-MCI','15:00']
        ];

        const futureRounds = new Set(plFuturePacked.map(r => r[0]));
        const existingSynced = new Map();
        lg.fixtures.forEach(f => {
            if (futureRounds.has(f.round) && (f.status === 'FT' || f.isLive)) {
                existingSynced.set(`${f.round}:${f.homeCode}-${f.awayCode}`, f);
            }
        });

        const parsed = [];
        plFuturePacked.forEach(([round, defaultDate, listStr, defaultTime]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const synced = existingSynced.get(`${round}:${homeCode}-${awayCode}`);
                if (synced) { parsed.push(synced); return; }
                const time = parts[2] || defaultTime || '15:00';
                const dt = parts[3] || defaultDate;
                parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'UPCOMING', isLive: false });
            });
        });

        const kept = lg.fixtures.filter(f => !futureRounds.has(f.round));
        lg.fixtures = [...kept, ...parsed].sort((a, b) =>
            (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
        );
        lg.activeRound = FootballDB.resolveCurrentRoundFromFixtures('PL', lg.fixtures);
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // v72: Replace synthetic La Liga MD16-MD38 with all 230 official 2026-27 asymmetric fixtures
    (function applyVerifiedLaLigaV72() {
        const lg = FootballDB.getLeague('LALIGA');
        if (!lg || !Array.isArray(lg.fixtures)) return;

        const llFuturePacked = [
            ['MD16','2026-12-13','ELC-SEV - 20:00 2026-12-11|LEV-ALA - 13:00 2026-12-12|VIL-RAY - 15:15 2026-12-12|MAL-BAR - 17:30 2026-12-12|BET-RAC - 20:00 2026-12-12|ATM-VAL - 13:00|DEP-ATH - 15:15|RSO-GET - 17:30|RMA-OSA - 20:00|ESP-CEL - 20:00 2026-12-14','16:00'],
            ['MD17','2026-12-20','SEV-RAC - 13:00 2026-12-19|VAL-ESP - 15:15 2026-12-19|OSA-VIL - 17:30 2026-12-19|BAR-RSO - 20:00 2026-12-19|RAY-MAL - 13:00|CEL-ATM - 15:15|GET-LEV - 16:00|ALA-ELC - 17:30|DEP-RMA - 20:00|ATH-BET - 20:00 2026-12-21','16:00'],
            ['MD18','2027-01-03','BET-ALA|CEL-DEP|ESP-BAR|LEV-VAL|MAL-ELC|RAC-ATH|RAY-ATM|RMA-GET|RSO-OSA|VIL-SEV','16:00'],
            ['MD19','2027-01-10','ALA-RSO|ATH-VIL|ATM-RAC|DEP-RAY|ELC-GET|ESP-BET|OSA-BAR|RMA-LEV|SEV-CEL|VAL-MAL','16:00'],
            ['MD20','2027-01-17','ATM-RSO|BET-DEP|CEL-VAL|BAR-ELC|GET-ATH|LEV-ESP|MAL-RMA|RAC-OSA|RAY-SEV|VIL-ALA','16:00'],
            ['MD21','2027-01-24','ALA-BAR|ATH-LEV|DEP-ATM|ELC-RAY|ESP-VIL|GET-OSA|RAC-CEL|RMA-BET|RSO-MAL|VAL-SEV','16:00'],
            ['MD22','2027-01-31','ATM-ESP|BET-ELC|CEL-GET|BAR-VAL|LEV-RSO|MAL-ALA|OSA-DEP|RAY-RMA|SEV-ATH|VIL-RAC','16:00'],
            ['MD23','2027-02-07','RSO-RMA - 18:00 2026-12-02|BAR-ATM - 20:30 2026-12-02|ALA-CEL|ATH-OSA|BET-SEV|DEP-MAL|ELC-LEV|ESP-RAY|GET-VIL|VAL-RAC','16:00'],
            ['MD24','2027-02-14','CEL-RAY|ELC-DEP|LEV-MAL|OSA-ATM|RAC-GET|RMA-ATH|RSO-BET|SEV-ESP|VAL-ALA|VIL-BAR','16:00'],
            ['MD25','2027-02-21','ALA-RAC|ATH-CEL|ATM-ELC|DEP-RSO|ESP-OSA|BAR-LEV|MAL-BET|RAY-GET|SEV-RMA|VIL-VAL','16:00'],
            ['MD26','2027-02-28','ATH-BAR|BET-VIL|CEL-ESP|GET-ALA|LEV-DEP|MAL-ATM|OSA-SEV|RAC-RAY|RMA-VAL|RSO-ELC','16:00'],
            ['MD27','2027-03-07','ALA-ATH|ATM-CEL|DEP-GET|ELC-MAL|ESP-RAC|BAR-BET|RAY-OSA|SEV-RSO|VAL-LEV|VIL-RMA','16:00'],
            ['MD28','2027-03-14','ALA-SEV|ATH-VAL|BET-LEV|ELC-VIL|BAR-DEP|GET-RSO|MAL-RAY|OSA-CEL|RAC-ATM|RMA-ESP','16:00'],
            ['MD29','2027-03-21','ATM-GET|CEL-RMA|ESP-ATH|LEV-OSA|RAC-BET|RAY-BAR|RSO-ALA|SEV-ELC|VAL-DEP|VIL-MAL','16:00'],
            ['MD30','2027-04-04','ATH-RAC|BET-CEL|DEP-VIL|ELC-ALA|BAR-SEV|GET-ESP|LEV-RAY|MAL-OSA|RMA-ATM|RSO-VAL','15:00'],
            ['MD31','2027-04-11','ALA-BET|ATM-LEV|CEL-ELC|ESP-MAL|OSA-RMA|RAC-BAR|RAY-RSO|SEV-DEP|VAL-GET|VIL-ATH','15:00'],
            ['MD32','2027-04-18','ALA-RAY|ATM-SEV|BET-ATH|DEP-CEL|ELC-OSA|BAR-ESP|GET-RMA|LEV-VIL|MAL-VAL|RSO-RAC','15:00'],
            ['MD33','2027-04-21','ATH-DEP|CEL-BAR|ESP-RSO|GET-BET|OSA-ALA|RAC-MAL|RMA-ELC|SEV-LEV|VAL-RAY|VIL-ATM','19:00'],
            ['MD34','2027-05-02','ATM-ALA|BET-VAL|CEL-SEV|DEP-RAC|ELC-ESP|BAR-OSA|LEV-RMA|MAL-GET|RAY-VIL|RSO-ATH','15:00'],
            ['MD35','2027-05-09','ALA-LEV|ATH-MAL|BET-ESP|GET-ELC|OSA-RSO|RAC-SEV|RAY-DEP|RMA-BAR|VAL-ATM|VIL-CEL','15:00'],
            ['MD36','2027-05-16','ATM-RAY|DEP-ALA|ELC-ATH|ESP-VAL|LEV-GET|MAL-CEL|OSA-BET|RMA-RAC|RSO-BAR|SEV-VIL','15:00'],
            ['MD37','2027-05-23','ALA-RMA|ATM-ATH|CEL-RSO|DEP-ESP|BAR-MAL|RAC-LEV|RAY-BET|SEV-GET|VAL-ELC|VIL-OSA','17:00'],
            ['MD38','2027-05-30','ATH-RAY|BET-ATM|ELC-RAC|ESP-ALA|GET-BAR|LEV-CEL|MAL-SEV|OSA-VAL|RMA-DEP|RSO-VIL','19:00']
        ];

        const futureRounds = new Set(llFuturePacked.map(r => r[0]));
        const existingSynced = new Map();
        lg.fixtures.forEach(f => {
            if (futureRounds.has(f.round) && (f.status === 'FT' || f.isLive)) {
                existingSynced.set(`${f.round}:${f.homeCode}-${f.awayCode}`, f);
            }
        });

        const parsed = [];
        llFuturePacked.forEach(([round, defaultDate, listStr, defaultTime]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const synced = existingSynced.get(`${round}:${homeCode}-${awayCode}`);
                if (synced) { parsed.push(synced); return; }
                const time = parts[2] || defaultTime || '16:00';
                const dt = parts[3] || defaultDate;
                const fx = { round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'UPCOMING', isLive: false };
                if (round === 'MD23' && ((homeCode === 'RSO' && awayCode === 'RMA') || (homeCode === 'BAR' && awayCode === 'ATM'))) {
                    fx.statusNote = 'Moved forward • Supercopa de España';
                }
                parsed.push(fx);
            });
        });

        const kept = lg.fixtures.filter(f => !futureRounds.has(f.round));
        lg.fixtures = [...kept, ...parsed].sort((a, b) =>
            (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
        );
        lg.activeRound = FootballDB.resolveCurrentRoundFromFixtures('LALIGA', lg.fixtures);
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // v73: Replace synthetic Bundesliga BL14-BL34 with all 189 official 2026-27 fixtures
    (function applyVerifiedBundesligaV73() {
        const lg = FootballDB.getLeague('BUNDESLIGA');
        if (!lg || !Array.isArray(lg.fixtures)) return;

        const blFuturePacked = [
            ['BL14','2026-12-19','BAY-SVW - 19:30 2026-12-18|FCA-PAD - 14:30|M05-KOL - 14:30|LEV-SGE - 14:30|ELV-HSV - 14:30|RBL-DOR - 17:30|SCF-STU - 14:30 2026-12-20|UNB-TSG - 16:30 2026-12-20|S04-BMG - 18:30 2026-12-20','14:30'],
            ['BL15','2027-01-09','DOR-M05 - 19:30 2027-01-08|PAD-RBL - 14:30|KOL-SCF - 14:30|SGE-S04 - 14:30|STU-FCA - 14:30|TSG-ELV - 14:30|BMG-BAY - 17:30|SVW-UNB - 14:30 2027-01-10|HSV-LEV - 16:30 2027-01-10','14:30'],
            ['BL16','2027-01-13','RBL-STU - 17:30 2027-01-12|KOL-DOR - 19:30 2027-01-12|M05-TSG - 19:30 2027-01-12|FCA-BMG - 19:30 2027-01-12|ELV-SGE - 17:30|UNB-PAD - 19:30|SCF-HSV - 19:30|BAY-LEV - 19:30|S04-SVW - 19:30 2027-01-14','19:30'],
            ['BL17','2027-01-16','STU-M05 - 19:30 2027-01-15|PAD-KOL - 14:30|HSV-FCA - 14:30|BMG-UNB - 14:30|TSG-RBL - 14:30|DOR-SCF - 14:30|SGE-BAY - 17:30|SVW-ELV - 14:30 2027-01-17|LEV-S04 - 16:30 2027-01-17','14:30'],
            ['BL18','2027-01-23','SVW-SCF - 19:30 2027-01-22|PAD-M05 - 14:30|S04-FCA - 14:30|BMG-RBL - 14:30|STU-BAY - 14:30|HSV-DOR - 17:30|SGE-UNB - 14:30 2027-01-24|LEV-ELV - 16:30 2027-01-24|TSG-KOL - 18:30 2027-01-24','14:30'],
            ['BL19','2027-01-30','KOL-STU|SCF-PAD|RBL-SVW|ELV-BMG|UNB-LEV|DOR-TSG|BAY-S04|M05-HSV|FCA-SGE','14:30'],
            ['BL20','2027-02-06','S04-UNB|SGE-M05|LEV-FCA|BMG-SCF|STU-TSG|PAD-DOR|SVW-KOL|HSV-RBL|BAY-ELV','14:30'],
            ['BL21','2027-02-13','UNB-BAY|FCA-SVW|KOL-HSV|M05-BMG|SCF-SGE|DOR-STU|RBL-LEV|ELV-S04|TSG-PAD','14:30'],
            ['BL22','2027-02-20','ELV-UNB|SVW-DOR|SGE-RBL|HSV-TSG|S04-SCF|BMG-KOL|BAY-FCA|LEV-M05|STU-PAD','14:30'],
            ['BL23','2027-02-27','M05-S04|SCF-LEV|KOL-SGE|DOR-UNB|TSG-BMG|PAD-SVW|RBL-BAY|STU-HSV|FCA-ELV','14:30'],
            ['BL24','2027-03-03','HSV-PAD|ELV-RBL|BMG-STU|LEV-TSG|UNB-FCA|S04-KOL|SGE-DOR|BAY-SCF|SVW-M05','19:30'],
            ['BL25','2027-03-06','M05-ELV|STU-LEV|HSV-SGE|SCF-FCA|KOL-UNB|RBL-S04|DOR-BAY|PAD-BMG|TSG-SVW','14:30'],
            ['BL26','2027-03-13','BMG-HSV|ELV-DOR|FCA-RBL|S04-TSG|UNB-SCF|BAY-M05|LEV-KOL|SVW-STU|SGE-PAD','14:30'],
            ['BL27','2027-03-20','KOL-BAY|SCF-ELV|DOR-BMG|RBL-UNB|TSG-SGE|PAD-LEV|STU-S04|M05-FCA|HSV-SVW','14:30'],
            ['BL28','2027-04-03','BMG-SVW|S04-PAD|ELV-KOL|BAY-HSV|UNB-M05|SGE-STU|RBL-SCF|FCA-TSG|LEV-DOR','13:30'],
            ['BL29','2027-04-10','PAD-BAY|M05-RBL|HSV-UNB|TSG-SCF|BMG-LEV|KOL-FCA|SVW-SGE|DOR-S04|STU-ELV','13:30'],
            ['BL30','2027-04-17','S04-HSV|UNB-STU|RBL-KOL|ELV-PAD|FCA-DOR|SGE-BMG|SCF-M05|BAY-TSG|LEV-SVW','13:30'],
            ['BL31','2027-04-24','SVW-BAY|PAD-FCA|KOL-M05|SGE-LEV|HSV-ELV|DOR-RBL|STU-SCF|TSG-UNB|BMG-S04','13:30'],
            ['BL32','2027-05-08','M05-DOR|RBL-PAD|SCF-KOL|S04-SGE|FCA-STU|ELV-TSG|BAY-BMG|UNB-SVW|LEV-HSV','13:30'],
            ['BL33','2027-05-15','STU-RBL|DOR-KOL|TSG-M05|BMG-FCA|SGE-ELV|PAD-UNB|HSV-SCF|LEV-BAY|SVW-S04','13:30'],
            ['BL34','2027-05-22','M05-STU|KOL-PAD|FCA-HSV|UNB-BMG|RBL-TSG|SCF-DOR|BAY-SGE|ELV-SVW|S04-LEV','13:30']
        ];

        const futureRounds = new Set(blFuturePacked.map(r => r[0]));
        const existingSynced = new Map();
        lg.fixtures.forEach(f => {
            if (futureRounds.has(f.round) && (f.status === 'FT' || f.isLive)) {
                existingSynced.set(`${f.round}:${f.homeCode}-${f.awayCode}`, f);
            }
        });

        const parsed = [];
        blFuturePacked.forEach(([round, defaultDate, listStr, defaultTime]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const synced = existingSynced.get(`${round}:${homeCode}-${awayCode}`);
                if (synced) { parsed.push(synced); return; }
                const time = parts[2] || defaultTime || '14:30';
                const dt = parts[3] || defaultDate;
                parsed.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'UPCOMING', isLive: false });
            });
        });

        const kept = lg.fixtures.filter(f => !futureRounds.has(f.round));
        lg.fixtures = [...kept, ...parsed].sort((a, b) =>
            (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
        );
        lg.activeRound = FootballDB.resolveCurrentRoundFromFixtures('BUNDESLIGA', lg.fixtures);
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // v74: Apply verified 2026-27 UEL Matchday 5 (Nov 26) results + 5-match standings (advancing to UEL6) & complete UCL 5-match standings
    (function applyVerifiedUefaV74() {
        // 1. UEFA Europa League: UEL5 (18 FT results) & 36-club 5-match standings
        const uel = FootballDB.getLeague('UEL');
        if (uel && uel.teams && Array.isArray(uel.fixtures)) {
            const uel5Str = 'BES-HBS 2:1 17:45|RBS-ARA 2:0 17:45|VIK-BEN 4:0 17:45|DIN-LEV 0:2 17:45|OLY-MIL 2:4 17:45|MAR-LVS 1:0 17:45|USG-LEC 2:2 17:45|CLV-BOU 1:2 17:45|SPA-AZ 2:4 20:00|CRY-RSO 2:1 20:00|FER-CLJ 0:0 20:00|JUV-OMO 4:1 20:00|NEC-REN 3:1 20:00|OFI-AND 1:3 20:00|LYO-LIL 0:0 20:00|TOR-CEL 1:2 20:00|SUN-JAG 1:1 20:00|TSG-STU 3:1 20:00';
            const uel5Parsed = uel5Str.split('|').map(item => {
                const [pair, sc, time] = item.trim().split(' ');
                const [homeCode, awayCode] = pair.split('-');
                const [hScore, aScore] = sc.split(':').map(Number);
                return { round: 'UEL5', homeCode, awayCode, utcIso: `2026-11-26T${time}:00Z`, status: 'FT', isLive: false, hScore, aScore };
            });

            const keptUel = uel.fixtures.filter(f => f.round !== 'UEL5');
            uel.fixtures = [...keptUel, ...uel5Parsed].sort((a, b) =>
                (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0)
            );

            const maxUelPlayed = Math.max(...Object.values(uel.teams).map(t => Number(t.played || 0)));
            if (maxUelPlayed <= 5) {
                const uelStats5 = {
                    BOU: [5, 13, 3, 15, 1, 'WWWWW'], JUV: [5, 15, 5, 13, 2, 'WWDWW'], FER: [5, 11, 3, 13, 3, 'WWWWD'],
                    LEV: [5, 10, 1, 12, 4, 'WWWLW'], BEN: [5, 13, 7, 12, 5, 'WWWWL'], USG: [5, 12, 4, 11, 6, 'WDWWD'],
                    BES: [5, 13, 9, 10, 7, 'WWDLW'], NEC: [5, 11, 10, 10, 8, 'LDWWW'], OLY: [5, 6, 5, 10, 9, 'WWWDL'],
                    AZ:  [5, 11, 6, 9, 10, 'LWWLW'], AND: [5, 9, 4, 9, 11, 'LLWWW'], CRY: [5, 11, 7, 8, 12, 'WLDDW'],
                    SUN: [5, 5, 5, 8, 13, 'WWDLD'], LYO: [5, 6, 7, 8, 14, 'WWLDD'], TSG: [5, 9, 7, 7, 15, 'LLWDW'],
                    LVS: [5, 4, 4, 7, 16, 'LDWWL'], DIN: [5, 5, 6, 7, 17, 'DWLWL'], RBS: [5, 5, 8, 7, 18, 'WLDLW'],
                    VIK: [5, 7, 7, 6, 19, 'LLLWW'], MIL: [5, 8, 9, 6, 20, 'LWLLW'], OFI: [5, 6, 7, 6, 21, 'WLLWL'],
                    REN: [5, 5, 6, 6, 22, 'DWDDL'], TOR: [5, 8, 11, 6, 23, 'WLLWL'], MAR: [5, 3, 6, 6, 24, 'LLLWW'],
                    CEL: [5, 8, 12, 6, 25, 'LLLWW'], OMO: [5, 7, 11, 6, 26, 'WWLLL'], RSO: [5, 10, 6, 5, 27, 'LDWDL'],
                    CLJ: [5, 5, 9, 5, 28, 'LLDWD'], SPA: [5, 8, 10, 4, 29, 'WDLLL'], JAG: [5, 5, 8, 4, 30, 'LWLLD'],
                    STU: [5, 4, 9, 4, 31, 'DLWLL'], CLV: [5, 5, 8, 3, 32, 'LLWLL'], LIL: [5, 2, 10, 2, 33, 'LDLLD'],
                    LEC: [5, 4, 14, 2, 34, 'LLDLD'], HBS: [5, 2, 10, 1, 35, 'DLLLL'], ARA: [5, 4, 16, 0, 36, 'LLLLL']
                };
                Object.entries(uelStats5).forEach(([code, [played, gf, ga, pts, rank, formStr]]) => {
                    const t = uel.teams[code];
                    if (!t) return;
                    t.played = played; t.gf = gf; t.ga = ga; t.gd = gf - ga; t.pts = pts; t.espnRank = rank;
                    if (!Array.isArray(t.formDetails) || t.formDetails.length === 0) t.form = formStr.split('');
                });
            }
            uel.standings = FootballDB.buildStandingsSnapshot(uel.teams, 'LEAGUE', 'UEL');
            uel.activeRound = FootballDB.resolveCurrentRoundFromFixtures('UEL', uel.fixtures);
        }

        // 2. UEFA Champions League: Reconcile all 36 clubs to full 5-match standings (post-Nov 25 MD5)
        const ucl = FootballDB.getLeague('UCL');
        if (ucl && ucl.teams) {
            const maxUclPlayed = Math.max(...Object.values(ucl.teams).map(t => Number(t.played || 0)));
            if (maxUclPlayed <= 5) {
                const uclStats5 = {
                    RMA: [5, 18, 8, 15, 1, 'WWWWW'], PSG: [5, 22, 7, 13, 2, 'WWWWD'], COM: [5, 20, 6, 12, 3, 'WLWWW'],
                    BAR: [5, 18, 7, 12, 4, 'WWLWW'], LIV: [5, 17, 10, 12, 5, 'WWWLW'], BET: [5, 10, 6, 12, 6, 'WWWLW'],
                    ARS: [5, 9, 4, 11, 7, 'WWDWD'], MCI: [5, 14, 9, 10, 8, 'WLWWD'], SCP: [5, 10, 6, 10, 9, 'WWLWD'],
                    DOR: [5, 8, 6, 10, 10, 'WLWWD'], AVL: [5, 12, 7, 9, 11, 'WWWLL'], INT: [5, 10, 6, 9, 12, 'LLWWW'],
                    BRU: [5, 11, 10, 9, 13, 'LWWWL'], GAL: [5, 9, 9, 9, 14, 'LLWWW'], BAY: [5, 13, 7, 8, 15, 'WDDWL'],
                    FEN: [5, 7, 11, 8, 16, 'DLDWW'], STU: [5, 7, 6, 7, 17, 'WWDLL'], ATM: [5, 6, 5, 7, 18, 'LWDLW'],
                    MUN: [5, 10, 10, 7, 19, 'WLLWD'], BOD: [5, 5, 9, 7, 20, 'LWLDW'], LAS: [5, 10, 10, 6, 21, 'LLWWL'],
                    POR: [5, 7, 7, 6, 22, 'LLLWW'], RBL: [5, 8, 12, 6, 23, 'LWLLW'], VIL: [5, 9, 14, 6, 24, 'LWLLW'],
                    ROM: [5, 12, 10, 5, 25, 'DLWLD'], SHK: [5, 4, 5, 4, 26, 'DWLLL'], VIK: [5, 9, 12, 4, 27, 'LDLWL'],
                    NAP: [5, 8, 13, 4, 28, 'LLWLD'], LIL: [5, 6, 11, 4, 29, 'LLLDW'], PSV: [5, 4, 9, 4, 30, 'DLWLL'],
                    AEK: [5, 5, 12, 3, 31, 'WLLLL'], FEY: [5, 4, 12, 3, 32, 'LWLLL'], SAB: [5, 5, 14, 3, 33, 'LWLLL'],
                    LEN: [5, 5, 19, 3, 34, 'WLLLL'], SLA: [5, 5, 10, 1, 35, 'LLDLL'], SLO: [5, 1, 19, 0, 36, 'LLLLL']
                };
                Object.entries(uclStats5).forEach(([code, [played, gf, ga, pts, rank, formStr]]) => {
                    const t = ucl.teams[code];
                    if (!t) return;
                    t.played = played; t.gf = gf; t.ga = ga; t.gd = gf - ga; t.pts = pts; t.espnRank = rank;
                    if (!Array.isArray(t.formDetails) || t.formDetails.length === 0) t.form = formStr.split('');
                });
                ucl.standings = FootballDB.buildStandingsSnapshot(ucl.teams, 'LEAGUE', 'UCL');
            }
        }
        if (typeof FootballDB.save === 'function') FootballDB.save();
    })();

    // v75 (Step 1): Register 2026-27 Italian Serie A (ita.1) — 20 clubs, verified 13-game standings & SA1-SA15
    (function registerSerieAV75() {
        cfgs.SERIEA = {
            name: "Serie A",
            espnSlug: "ita.1",
            cupSlugs: ["ita.coppa_italia", "uefa.champions", "uefa.europa", "uefa.europa.conf"],
            matchesPerRound: 10,
            maxTeams: 20,
            totalRounds: 38,
            roundPrefix: "SA",
            activeRound: "SA14",
            phaseType: "LEAGUE",
            assocCoeff: 97.5,
            muLeague: 1.46,
            shrinkageK: 10
        };

        const G = (slug) => `https://ssl.gstatic.com/onebox/media/sports/logos/${slug}_500x500.png`;
        const mkClubSA = (espnId, name, short, color, xg, xga, played, gf, ga, pts, rank, formStr, uefaPow, logoUrl) => ({
            espnId,
            name,
            short,
            color,
            uefaPowerRating: uefaPow,
            logo: logoUrl || `https://a.espncdn.com/i/teamlogos/soccer/500/${espnId}.png`,
            fallbackLogo: FootballDB.makeCrestSvg(short, color),
            xg,
            xga,
            baseXg: xg,
            baseXga: xga,
            shots: Math.max(8, Math.round(xg * 8.1)),
            sot: Math.max(3, Math.round(xg * 3.1)),
            bigChances: Math.max(1, Math.round(xg * 1.5)),
            poss: Math.min(66, Math.max(41, Math.round(48 + (xg - xga) * 9))),
            played,
            gf,
            ga,
            gd: gf - ga,
            pts,
            espnRank: rank,
            form: formStr.split('')
        });

        const saTeams = {
            LAZ: mkClubSA(112, "Lazio", "LAZ", "#87D8F7", 1.98, 0.88, 13, 30, 10, 35, 1, 'WWDWW', 79.4, G('optimized/VCmS5WyitnqY3ECAr0UYGw')),
            ROM: mkClubSA(104, "AS Roma", "ROM", "#8E1F2F", 2.28, 0.92, 13, 40, 11, 33, 2, 'WWWWW', 81.4, G('optimized/BQdP4jUBFJfG7U_JBsFIMg')),
            INT: mkClubSA(110, "Inter Milan", "INT", "#010E80", 2.24, 1.04, 13, 36, 17, 32, 3, 'WLWDW', 89.2, G('optimized/l2-icwsMhIvsbRw8AwC1yg')),
            MIL: mkClubSA(103, "AC Milan", "MIL", "#FB090B", 1.96, 1.02, 13, 29, 14, 30, 4, 'LWWWW', 82.6, G('optimized/0E1JciuKLW0EbG48I5cFRQ')),
            COM: mkClubSA(2572, "Como 1907", "COM", "#0055A4", 1.72, 0.90, 13, 23, 10, 29, 5, 'WWLWW', 70.2, G('13phr148I8nZgDiw1df0dQ')),
            FRO: mkClubSA(3267, "Frosinone", "FRO", "#FACC15", 1.74, 1.38, 13, 28, 20, 23, 6, 'WWLLW', 60.5, G('optimized/_J6w-PL2RjW-fRR-D7Dl-w')),
            JUV: mkClubSA(111, "Juventus", "JUV", "#111827", 1.62, 1.08, 13, 19, 15, 21, 7, 'LWDWL', 84.5, G('optimized/Y5vu3UZBApWMe4i66MimpA')),
            NAP: mkClubSA(114, "Napoli", "NAP", "#12A0D7", 1.66, 1.04, 13, 19, 14, 19, 8, 'WLDWD', 80.8, G('optimized/ueX_32AIja-hLmJSHpUuFg')),
            BOL: mkClubSA(107, "Bologna", "BOL", "#1A2F48", 1.44, 1.12, 13, 17, 15, 19, 9, 'WWWDD', 73.2, G('optimized/WnKdNmw06v2lz7HjhqPRPw')),
            ATA: mkClubSA(105, "Atalanta", "ATA", "#1E71B8", 1.76, 1.48, 13, 23, 25, 18, 10, 'DLWDW', 81.8, G('aRlyKnUTdE3GoCZaofdwvg')),
            GEN: mkClubSA(3263, "Genoa", "GEN", "#AD1919", 1.18, 1.38, 13, 13, 20, 16, 11, 'WWLWL', 63.5, G('optimized/85QkdgIOpAt-_EuQ9mKTPg')),
            CAG: mkClubSA(2925, "Cagliari", "CAG", "#002350", 1.08, 1.32, 13, 10, 18, 16, 12, 'LLWLL', 62.2, G('optimized/e9XfySyGdfyJ4UzEkYwENw')),
            TOR: mkClubSA(239, "Torino", "TOR", "#8A1E03", 1.28, 1.42, 13, 16, 20, 14, 13, 'LLDLL', 66.8, G('optimized/ovE3HSEx4GWXkW8GU7KVhA')),
            MON: mkClubSA(4007, "Monza", "MON", "#E30613", 1.36, 1.76, 13, 20, 29, 10, 14, 'LLLWL', 60.8, G('optimized/g2S0HUWrWZX9hwKC87W11Q')),
            LEC: mkClubSA(113, "Lecce", "LEC", "#E30613", 1.14, 1.68, 13, 13, 27, 10, 15, 'LLDLL', 61.0, G('optimized/tIaC5FB7Gm8CIULc77qMjg')),
            FIO: mkClubSA(109, "Fiorentina", "FIO", "#482E92", 1.42, 1.68, 13, 17, 29, 9, 16, 'DWDLL', 74.5, G('optimized/h-HS2cEVCwMJZFSlwYeWmA')),
            UDI: mkClubSA(118, "Udinese", "UDI", "#111827", 1.22, 1.62, 13, 14, 26, 9, 17, 'DLLDW', 64.5, G('optimized/92Aw_iasBENKmzvdpbTpHQ')),
            SAS: mkClubSA(3997, "Sassuolo", "SAS", "#00A752", 1.32, 1.84, 13, 16, 31, 9, 18, 'LLLLD', 62.0, G('optimized/GoeTFIVAZLA5JWk0-A6B0A')),
            PAR: mkClubSA(115, "Parma", "PAR", "#1D428A", 1.04, 1.64, 13, 10, 25, 8, 19, 'DWLLL', 62.8, G('optimized/Pr7ZXZlx34eEXdUMTkLvkw')),
            VEN: mkClubSA(1790, "Venezia", "VEN", "#006A4E", 0.96, 1.66, 13, 8, 25, 7, 20, 'LLWLD', 59.2, G('optimized/S5qwh0Wd4RMAX-XRKTNgmA'))
        };

        const saCorePacked = [
            ['SA1','2026-08-23','GEN-NAP 0:2 16:30 2026-08-22|PAR-CAG 0:1 18:45 2026-08-22|INT-MON 4:1 18:45 2026-08-22|VEN-LEC 0:2 16:30|FRO-JUV 0:1 16:30|ATA-SAS 2:1 18:45|TOR-MIL 1:2 18:45|UDI-COM 1:1 16:30 2026-08-24|BOL-LAZ 0:1 16:30 2026-08-24|ROM-FIO 4:0 18:45 2026-08-24'],
            ['SA2','2026-08-30','MIL-VEN 2:0 16:30 2026-08-29|JUV-PAR 2:0 18:45 2026-08-29|SAS-TOR 2:1 16:30|FIO-FRO 0:3 16:30|MON-UDI 2:3 16:30|NAP-COM 1:2 16:30|CAG-INT 0:1 18:45|LAZ-GEN 1:0 18:45|LEC-ROM 0:4 16:30 2026-08-31|ATA-BOL 1:0 18:45 2026-08-31'],
            ['SA3','2026-09-06','GEN-COM 1:4 18:45 2026-09-04|FIO-TOR 1:2 13:00 2026-09-05|INT-NAP 3:2 16:00 2026-09-05|ROM-ATA 2:1 18:45 2026-09-05|BOL-SAS 2:2 13:00|FRO-VEN 3:2 16:00|PAR-MON 1:1 16:00|JUV-MIL 1:1 18:45|CAG-LEC 1:0 16:30 2026-09-07|UDI-LAZ 1:2 18:45 2026-09-07'],
            ['SA4','2026-09-13','VEN-FIO 2:4 18:45 2026-09-11|GEN-FRO 1:1 13:00 2026-09-12|LAZ-MIL 2:2 16:00 2026-09-12|ATA-CAG 1:2 18:45 2026-09-12|COM-PAR 2:1 13:00|LEC-MON 3:2 13:00|NAP-BOL 1:0 16:00|TOR-ROM 0:2 16:00|SAS-JUV 3:2 18:45|INT-UDI 5:3 18:45 2026-09-14'],
            ['SA5','2026-09-20','MON-SAS 2:1 18:45 2026-09-18|UDI-CAG 0:1 13:00 2026-09-19|BOL-TOR 1:1 16:00 2026-09-19|ROM-INT 2:2 18:45 2026-09-19|VEN-LAZ 0:2 18:45 2026-09-19|PAR-GEN 2:1 13:00|FRO-COM 2:0 13:00|FIO-NAP 1:1 16:00|JUV-ATA 2:0 16:00|MIL-LEC 3:0 18:45'],
            ['SA6','2026-10-10','COM-ROM 0:0 13:00|GEN-FIO 2:1 13:00|INT-PAR 3:0 16:00|NAP-FRO 3:0 16:00|SAS-MIL 1:1 18:45|TOR-UDI 2:1 18:45|LAZ-MON 3:1 13:00 2026-10-11|LEC-BOL 1:2 16:00 2026-10-11|CAG-JUV 1:1 18:45 2026-10-11|ATA-VEN 3:1 16:30 2026-10-12'],
            ['SA7','2026-10-17','FIO-COM 1:3 13:00|FRO-SAS 4:2 13:00|PAR-TOR 0:3 16:00|BOL-INT 1:3 18:45|ROM-GEN 2:0 13:00 2026-10-18|UDI-LEC 0:3 13:00 2026-10-18|VEN-NAP 1:0 16:00 2026-10-18|MIL-ATA 3:2 16:00 2026-10-18|JUV-LAZ 0:3 18:45 2026-10-18|MON-CAG 4:0 16:30 2026-10-19'],
            ['SA8','2026-10-24','CAG-BOL 0:2 13:00|COM-SAS 2:0 13:00|GEN-VEN 1:0 16:00|LAZ-PAR 2:1 18:45|ATA-FRO 4:4 14:00 2026-10-25|TOR-MON 3:2 14:00 2026-10-25|UDI-MIL 0:2 14:00 2026-10-25|LEC-JUV 0:2 17:00 2026-10-25|INT-FIO 2:1 17:00 2026-10-25|NAP-ROM 3:3 19:45 2026-10-25'],
            ['SA9','2026-10-28','SAS-LAZ 2:6 17:30 2026-10-27|ROM-CAG 4:2 19:45 2026-10-27|MIL-BOL 2:4 17:30|MON-NAP 1:4 17:30|PAR-UDI 0:0 17:30|TOR-COM 1:3 19:45|VEN-INT 0:2 19:45|GEN-JUV 2:0 19:45|FRO-LEC 5:1 17:30 2026-10-29|FIO-ATA 2:2 19:45 2026-10-29'],
            ['SA10','2026-10-31','BOL-MON 2:1 14:00|COM-VEN 1:0 14:00|MIL-INT 3:1 17:00|FRO-TOR 2:0 19:45|LAZ-CAG 2:1 14:00 2026-11-01|LEC-GEN 1:2 14:00 2026-11-01|SAS-FIO 2:4 14:00 2026-11-01|UDI-ROM 2:5 17:00 2026-11-01|JUV-NAP 2:0 19:45 2026-11-01|ATA-PAR 0:3 19:45 2026-11-02'],
            ['SA11','2026-11-07','CAG-FRO 1:0 14:00|VEN-UDI 2:1 14:00|PAR-BOL 1:2 17:00|INT-COM 2:0 19:45|NAP-LAZ 1:1 11:30 2026-11-08|MON-ATA 0:1 14:00 2026-11-08|TOR-LEC 1:1 14:00 2026-11-08|ROM-SAS 3:0 17:00 2026-11-08|GEN-MIL 1:2 17:00 2026-11-08|FIO-JUV 2:2 19:45 2026-11-08'],
            ['SA12','2026-11-21','COM-CAG 2:0 14:00|LAZ-LEC 3:0 14:00|PAR-ROM 1:5 17:00|NAP-TOR 1:0 19:45|JUV-VEN 4:0 11:30 2026-11-22|SAS-GEN 0:2 14:00 2026-11-22|BOL-UDI 1:1 14:00 2026-11-22|MIL-FRO 5:1 17:00 2026-11-22|ATA-INT 4:4 19:45 2026-11-22|MON-FIO 3:0 19:45 2026-11-23'],
            ['SA13','2026-11-28','VEN-BOL 0:0 19:45 2026-11-27|FRO-PAR 3:0 14:00|TOR-LAZ 1:2 17:00|INT-GEN 4:0 19:45|UDI-FIO 1:0 11:30 2026-11-29|SAS-NAP 0:0 14:00 2026-11-29|ROM-MON 4:0 17:00 2026-11-29|COM-JUV 3:0 19:45 2026-11-29|LEC-ATA 1:2 17:30 2026-11-30|CAG-MIL 0:1 19:45 2026-11-30'],
            ['SA14','2026-12-05','BOL-ROM - 19:45 2026-12-04|MON-COM - 14:00|FRO-INT - 17:00|NAP-LEC - 19:45|GEN-TOR - 11:30 2026-12-06|LAZ-ATA - 14:00 2026-12-06|JUV-UDI - 17:00 2026-12-06|MIL-PAR - 19:45 2026-12-06|VEN-SAS - 17:30 2026-12-07|FIO-CAG - 19:45 2026-12-07'],
            ['SA15','2026-12-12','UDI-FRO - 19:45 2026-12-11|CAG-VEN - 14:00|LEC-SAS - 17:00|COM-BOL - 19:45|LAZ-ROM - 11:30 2026-12-13|INT-TOR - 14:00 2026-12-13|PAR-FIO - 17:00 2026-12-13|NAP-MIL - 19:45 2026-12-13|ATA-GEN - 17:30 2026-12-14|JUV-MON - 19:45 2026-12-14'],
            ['SA16','2026-12-19','SAS-PAR - 14:00|MIL-COM - 17:00|ROM-JUV - 19:45|ATA-NAP - 14:00|FIO-BOL - 14:00|FRO-LAZ - 14:00|GEN-UDI - 14:00|TOR-CAG - 14:00|VEN-MON - 14:00|LEC-INT - 14:00 2026-12-20','14:00'],
            ['SA17','2027-01-02','CAG-GEN - 11:30|TOR-VEN - 14:00|FIO-LAZ - 14:00|ROM-FRO - 17:00|MON-MIL - 19:45|INT-SAS - 11:30 2027-01-03|COM-LEC - 14:00 2027-01-03|UDI-ATA - 14:00 2027-01-03|PAR-NAP - 17:00 2027-01-03|BOL-JUV - 19:45 2027-01-03','14:00'],
            ['SA18','2027-01-06','GEN-MON - 17:30 2027-01-05|VEN-ROM - 17:30 2027-01-05|MIL-FIO - 19:45 2027-01-05|JUV-TOR - 11:30|FRO-BOL - 14:00|LEC-PAR - 14:00|ATA-COM - 17:00|LAZ-INT - 19:45|SAS-UDI - 17:30 2027-01-07|NAP-CAG - 19:45 2027-01-07','14:00'],
            ['SA19','2027-01-09','MON-FRO - 14:00|ROM-MIL - 17:00|BOL-GEN - 19:45|COM-LAZ - 11:30 2027-01-10|PAR-VEN - 14:00 2027-01-10|FIO-LEC - 14:00 2027-01-10|TOR-ATA - 17:00 2027-01-10|INT-JUV - 19:45 2027-01-10|CAG-SAS - 17:30 2027-01-11|UDI-NAP - 19:45 2027-01-11','14:00'],
            ['SA20','2027-01-16','MIL-TOR|ATA-ROM|CAG-COM|JUV-GEN|LAZ-BOL|PAR-INT|NAP-FIO|SAS-MON|VEN-FRO|LEC-UDI - 14:00 2027-01-17','14:00'],
            ['SA21','2027-01-23','ROM-UDI|BOL-ATA|COM-NAP|FIO-SAS|FRO-MIL|GEN-PAR|INT-VEN|JUV-CAG|MON-LAZ|LEC-TOR - 14:00 2027-01-24','14:00'],
            ['SA22','2027-01-30','MIL-JUV|ATA-FIO|CAG-PAR|GEN-LEC|LAZ-VEN|MON-ROM|NAP-INT|SAS-COM|TOR-FRO|UDI-BOL','14:00'],
            ['SA23','2027-02-06','ROM-TOR|ATA-LAZ|BOL-MIL|COM-MON|FIO-UDI|INT-CAG|JUV-SAS|PAR-FRO|VEN-GEN|LEC-NAP - 14:00 2027-02-07','14:00'],
            ['SA24','2027-02-13','ROM-PAR|BOL-COM|CAG-LAZ|FRO-FIO|GEN-ATA|INT-MIL|MON-LEC|NAP-JUV|TOR-SAS|UDI-VEN','14:00'],
            ['SA25','2027-02-20','MIL-GEN|ATA-MON|COM-TOR|FIO-INT|JUV-BOL|LAZ-NAP|SAS-ROM|UDI-PAR|VEN-CAG|LEC-FRO - 14:00 2027-02-21','14:00'],
            ['SA26','2027-02-27','ROM-VEN|BOL-LEC|CAG-UDI|COM-MIL|FRO-NAP|GEN-LAZ|INT-ATA|MON-JUV|PAR-SAS|TOR-FIO','14:00'],
            ['SA27','2027-03-06','MIL-CAG|ATA-TOR|FIO-VEN|JUV-ROM|LAZ-FRO|MON-GEN|NAP-PAR|SAS-BOL|UDI-INT|LEC-COM - 14:00 2027-03-07','14:00'],
            ['SA28','2027-03-13','MIL-SAS|BOL-NAP|CAG-FIO|COM-UDI|FRO-MON|GEN-ROM|PAR-LEC|TOR-INT|VEN-ATA|LAZ-JUV - 14:00 2027-03-14','14:00'],
            ['SA29','2027-03-20','ROM-LEC|ATA-MIL|FIO-GEN|INT-FRO|JUV-COM|MON-BOL|PAR-LAZ|NAP-VEN|SAS-CAG|UDI-TOR','14:00'],
            ['SA30','2027-04-03','MIL-MON|ROM-BOL|CAG-NAP|COM-FIO|FRO-UDI|GEN-INT|SAS-ATA|TOR-JUV|VEN-PAR|LEC-LAZ - 13:00 2027-04-04','13:00'],
            ['SA31','2027-04-10','BOL-VEN|CAG-ATA|FIO-MIL|FRO-GEN|INT-ROM|JUV-LEC|LAZ-TOR|PAR-COM|NAP-SAS|UDI-MON','13:00'],
            ['SA32','2027-04-17','MIL-NAP|ROM-LAZ|ATA-UDI|BOL-CAG|COM-FRO|FIO-PAR|MON-INT|SAS-LEC|TOR-GEN|VEN-JUV','13:00'],
            ['SA33','2027-04-24','CAG-MON|FRO-ROM|GEN-SAS|INT-BOL|JUV-FIO|LAZ-COM|PAR-ATA|NAP-UDI|VEN-TOR|LEC-MIL - 13:00 2027-04-25','13:00'],
            ['SA34','2027-05-01','MIL-LAZ|ROM-NAP|ATA-JUV|BOL-FIO|COM-INT|LEC-CAG|MON-VEN|SAS-FRO|TOR-PAR|UDI-GEN','13:00'],
            ['SA35','2027-05-09','FIO-ROM|FRO-ATA|GEN-CAG|INT-LEC|LAZ-SAS|NAP-MON|PAR-MIL|TOR-BOL|UDI-JUV|VEN-COM','13:00'],
            ['SA36','2027-05-16','BOL-FRO|CAG-TOR|COM-ATA|JUV-INT|LAZ-UDI|LEC-FIO|MIL-ROM|MON-PAR|NAP-GEN|SAS-VEN','13:00'],
            ['SA37','2027-05-23','VEN-MIL|ROM-COM|INT-LAZ|PAR-JUV|FRO-CAG|ATA-LEC|UDI-SAS|TOR-NAP|FIO-MON|GEN-BOL','13:00'],
            ['SA38','2027-05-30','JUV-FRO|NAP-ATA|COM-GEN|CAG-ROM|MON-TOR|BOL-PAR|SAS-INT|LAZ-FIO|LEC-VEN|MIL-UDI','13:00']
        ];

        const allFixtures = [];
        saCorePacked.forEach(([round, defaultDate, listStr, defaultTime]) => {
            listStr.split('|').forEach(item => {
                const parts = item.trim().split(' ');
                const [homeCode, awayCode] = parts[0].split('-');
                const sc = parts[1];
                const time = parts[2] || defaultTime || '14:00';
                const dt = parts[3] || defaultDate;
                if (sc && sc.includes(':')) {
                    const [hScore, aScore] = sc.split(':').map(Number);
                    allFixtures.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'FT', isLive: false, hScore, aScore });
                } else {
                    allFixtures.push({ round, homeCode, awayCode, utcIso: `${dt}T${time}:00Z`, status: 'UPCOMING', isLive: false });
                }
            });
        });
        allFixtures.sort((a, b) => (parseInt(String(a.round).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.round).replace(/\D/g, ''), 10) || 0));

        if (!FootballDB.state.leagues.SERIEA) {
            FootballDB.state.leagues.SERIEA = {
                teams: saTeams,
                fixtures: allFixtures,
                standings: FootballDB.buildStandingsSnapshot(saTeams, 'LEAGUE', 'SERIEA'),
                muLeague: 1.46,
                activeRound: FootballDB.resolveCurrentRoundFromFixtures('SERIEA', allFixtures),
                lastSyncedAt: null
            };
            if (typeof FootballDB.save === 'function') FootballDB.save();
        } else {
            // Upgrade any cached SA16-SA38 placeholders to official 2026-27 asymmetric fixtures while preserving live/FT syncs
            const existingSynced = new Map();
            (FootballDB.state.leagues.SERIEA.fixtures || []).forEach(f => {
                if (f.status === 'FT' || f.isLive) {
                    existingSynced.set(`${f.round}:${f.homeCode}-${f.awayCode}`, f);
                }
            });
            FootballDB.state.leagues.SERIEA.fixtures = allFixtures.map(f =>
                existingSynced.get(`${f.round}:${f.homeCode}-${f.awayCode}`) || f
            );
            FootballDB.state.leagues.SERIEA.activeRound = FootballDB.resolveCurrentRoundFromFixtures(
                'SERIEA',
                FootballDB.state.leagues.SERIEA.fixtures
            );
            if (typeof FootballDB.save === 'function') FootballDB.save();
        }
    })();

    global.FootballDB = FootballDB;
})(typeof window !== 'undefined' ? window : globalThis);