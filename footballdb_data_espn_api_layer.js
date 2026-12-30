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
        LALIGA: {
            name: "La Liga",
            espnSlug: "esp.1",
            cupSlugs: ["esp.copa_del_rey", "uefa.champions", "uefa.europa", "uefa.europa.conf"],
            matchesPerRound: 10,
            maxTeams: 20,
            totalRounds: 38,
            roundPrefix: "MD",
            activeRound: "MD15",
            phaseType: "LEAGUE",
            assocCoeff: 94.4,
            muLeague: 1.28,
            shrinkageK: 10
        },
        SERIEA: {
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
        },
        BUNDESLIGA: {
            name: "Bundesliga",
            espnSlug: "ger.1",
            cupSlugs: ["ger.dfb_pokal", "uefa.champions", "uefa.europa", "uefa.europa.conf"],
            matchesPerRound: 9,
            maxTeams: 18,
            totalRounds: 34,
            roundPrefix: "BL",
            activeRound: "BL12",
            phaseType: "LEAGUE",
            assocCoeff: 86.3,
            muLeague: 1.54,
            shrinkageK: 10
        },
        UCL: {
            name: "UEFA Champions League",
            espnSlug: "uefa.champions",
            cupSlugs: [],
            matchesPerRound: 18,
            maxTeams: 36,
            totalRounds: 8,
            roundPrefix: "UCL",
            activeRound: "UCL6",
            phaseType: "LEAGUE",
            assocCoeff: 100.0,
            muLeague: 1.48,
            shrinkageK: 12
        },
        UEL: {
            name: "UEFA Europa League",
            espnSlug: "uefa.europa",
            cupSlugs: [],
            matchesPerRound: 18,
            maxTeams: 36,
            totalRounds: 8,
            roundPrefix: "UEL",
            activeRound: "UEL6",
            phaseType: "LEAGUE",
            assocCoeff: 85.0,
            muLeague: 1.38,
            shrinkageK: 12
        },
        UNL: {
            name: "UEFA Nations League",
            espnSlug: "uefa.nations",
            cupSlugs: [],
            matchesPerRound: 26,
            maxTeams: 54,
            totalRounds: 8,
            roundPrefix: "UNL",
            activeRound: "UNL7",
            phaseType: "GROUP_STAGE",
            totalGroups: 14,
            assocCoeff: 90.0,
            muLeague: 1.26,
            shrinkageK: 8
        }
    };

    function makeSvgCrest(code, bgHex = '#37003c') {
        const safeCode = String(code || 'FC').slice(0, 4).toUpperCase();
        const fontSize = safeCode.length >= 4 ? 13.5 : 16.5;
        const fill = /^#[0-9A-Fa-f]{6}$/.test(String(bgHex || '')) ? bgHex : '#37003c';
        const lightFills = new Set(['#FDE100', '#FFE667', '#FACC15', '#FFD100', '#FDB913', '#8AC3EE', '#FEBE10', '#5EB6E4', '#00AFCA']);
        const textCol = lightFills.has(fill.toUpperCase()) ? '#0f172a' : '#ffffff';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4 L56 13 V33 C56 47 45 56 32 60 C19 56 8 47 8 33 V13 Z" fill="${fill}" stroke="#ffffff" stroke-width="3.5"/><path d="M32 9 L51 16.5 V32.5 C51 43.5 42.5 51 32 54.5 C21.5 51 13 43.5 13 32.5 V16.5 Z" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/><text x="32" y="38" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="${fontSize}" fill="${textCol}" letter-spacing="-0.5">${safeCode}</text></svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }

    function parseScoreSafe(raw) {
        if (raw === undefined || raw === null || raw === '') return undefined;
        const val = (typeof raw === 'object') ? (raw.value ?? raw.displayValue) : raw;
        const num = parseInt(val, 10);
        return Number.isFinite(num) ? num : undefined;
    }

    function parseAmericanToDecimal(raw) {
        if (raw === undefined || raw === null || raw === '') return null;
        const s = String(raw).trim().toUpperCase();
        if (s === 'EVEN' || s === 'EV' || s === 'PK') return 2.0;
        const n = Number(s.replace(/^\+/, ''));
        if (!Number.isFinite(n) || n === 0) return null;
        const dec = n > 0 ? (1 + n / 100) : (1 + 100 / Math.abs(n));
        return (Number.isFinite(dec) && dec > 1.01) ? Number(dec.toFixed(3)) : null;
    }

    function parseEspnOdds(comp) {
        const list = Array.isArray(comp?.odds) ? comp.odds : [];
        const o = list.find(x => x && typeof x === 'object');
        if (!o) return null;

        const homeAmRaw = o.moneyline?.home?.close?.odds ?? o.moneyline?.home?.open?.odds ?? o.homeTeamOdds?.moneyLine;
        const drawAmRaw = o.moneyline?.draw?.close?.odds ?? o.moneyline?.draw?.open?.odds ?? o.drawOdds?.moneyLine;
        const awayAmRaw = o.moneyline?.away?.close?.odds ?? o.moneyline?.away?.open?.odds ?? o.awayTeamOdds?.moneyLine;

        const homeDec = parseAmericanToDecimal(homeAmRaw);
        const drawDec = parseAmericanToDecimal(drawAmRaw);
        const awayDec = parseAmericanToDecimal(awayAmRaw);
        if (!homeDec || !drawDec || !awayDec) return null;

        const overUnder = Number.isFinite(Number(o.overUnder)) ? Number(o.overUnder) : null;
        const overDec = parseAmericanToDecimal(o.total?.over?.close?.odds ?? o.total?.over?.open?.odds);
        const underDec = parseAmericanToDecimal(o.total?.under?.close?.odds ?? o.total?.under?.open?.odds);

        const fmtAm = (v) => {
            if (v === undefined || v === null || v === '') return '';
            const s = String(v).trim();
            if (/^[+-]/.test(s) || /^ev/i.test(s)) return s;
            const n = Number(s);
            return Number.isFinite(n) ? (n > 0 ? `+${n}` : `${n}`) : s;
        };

        const out = {
            provider: o.provider?.displayName || o.provider?.name || 'ESPN',
            homeDec,
            drawDec,
            awayDec,
            homeAm: fmtAm(homeAmRaw),
            drawAm: fmtAm(drawAmRaw),
            awayAm: fmtAm(awayAmRaw),
            updatedAt: new Date().toISOString()
        };
        if (overUnder !== null && overDec && underDec) {
            out.overUnder = overUnder;
            out.overDec = overDec;
            out.underDec = underDec;
        }
        return out;
    }

    /* =========================================================================
     * 2. VERIFIED 2026-27 TEAM ROSTERS, ALIASES & FULL-SEASON FIXTURE SEEDS (v76)
     * ========================================================================= */
    const normalizeClubName = (raw) => String(raw || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/['’.\-/&]/g, ' ')
        .replace(/\b(fc|cf|sc|sk|fk|nk|ac|as|rc|rcd|ca|ud|sv|tsg|vfb|rsc|sl|afc|scu|fsv|ssc|ogc|osc|us|ss|sd|cd|de|la|el|the|club|calcio|sporting|clube|futebol|1|04|05|07|1907)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const EXTRA_NAME_ALIASES = {
        'LALIGA:DEP': ['deportivo', 'deportivo la coruna'], 'LALIGA:ALA': ['alaves', 'deportivo alaves'],
        'UCL:COM': ['como'], 'UCL:BOD': ['bodo', 'glimt', 'bodo glimt'], 'UCL:VIK': ['viking'],
        'UCL:SHK': ['shakhtar', 'donetsk'], 'UCL:BRU': ['brugge', 'club brugge'], 'UCL:SCP': ['sporting cp', 'sporting lisbon'],
        'UCL:GAL': ['galatasaray'], 'UCL:FEN': ['fenerbahce'], 'UCL:SLA': ['slavia prague', 'slavia praha'],
        'UCL:SLO': ['slovan bratislava', 'slovan'], 'UCL:SAB': ['sabah'], 'UCL:AEK': ['aek athens', 'aek'],
        'UCL:LAS': ['lask'], 'UCL:LEN': ['lens', 'rc lens'], 'UCL:LIL': ['lille', 'losc'],
        'UCL:RBL': ['rb leipzig', 'leipzig'], 'UCL:ATM': ['atletico madrid', 'atletico'], 'UCL:INT': ['inter milan', 'internazionale', 'inter'],
        'UEL:BEN': ['benfica', 'sl benfica'], 'UEL:FER': ['ferencvaros', 'ferencvarosi'],
        'UEL:USG': ['saint gilloise', 'st gilloise', 'union sg', 'royale union'], 'UEL:OLY': ['olympiacos', 'olympiakos'],
        'UEL:LEV': ['bayer leverkusen', 'leverkusen', 'bayer 04'], 'UEL:BES': ['besiktas'],
        'UEL:DIN': ['dinamo zagreb', 'gnk dinamo'], 'UEL:LVS': ['levski sofia', 'levski'],
        'UEL:NEC': ['nec nijmegen', 'nijmegen', 'nec'], 'UEL:LYO': ['olympique lyonnais', 'lyon'],
        'UEL:AZ': ['az alkmaar', 'alkmaar'], 'UEL:AND': ['anderlecht'], 'UEL:OFI': ['ofi crete', 'ofi heraklion', 'ofi'],
        'UEL:REN': ['stade rennais', 'rennes'], 'UEL:OMO': ['omonia nicosia', 'omonia', 'omonoia'],
        'UEL:TOR': ['torreense', 'scu torreense'], 'UEL:RSO': ['real sociedad', 'sociedad'],
        'UEL:SPA': ['sparta prague', 'sparta praha'], 'UEL:TSG': ['hoffenheim'], 'UEL:STU': ['sturm graz', 'sturm'],
        'UEL:CLJ': ['celje', 'nk celje'], 'UEL:RBS': ['red bull salzburg', 'rb salzburg', 'salzburg'],
        'UEL:CLV': ['celta vigo', 'celta de vigo', 'celta'], 'UEL:MIL': ['ac milan', 'milan'],
        'UEL:LIL': ['lillestrom'],
        'UEL:LEC': ['lech poznan', 'poznan'], 'UEL:ARA': ['ararat armenia', 'ararat'],
        'SERIEA:INT': ['inter milan', 'internazionale', 'inter'], 'SERIEA:MIL': ['ac milan', 'milan'],
        'SERIEA:ROM': ['as roma', 'roma'], 'SERIEA:COM': ['como', 'como 1907']
    };

    const SAFE_ABBR_ALIASES = {
        OM: 'MAR', OL: 'LYO', SLB: 'BEN', B04: 'LEV', BJK: 'BES', PLZ: 'VIK',
        SRFC: 'REN', RUSG: 'USG', BVB: 'DOR', FCB: 'BAY', MNC: 'MCI', MANC: 'MCI',
        MAN: 'MUN', MANU: 'MUN', NOT: 'NFO', NOTT: 'NFO', THS: 'TOT', SPUR: 'TOT', RSOC: 'RSO',
        SOC: 'RSO', FCU: 'UNB', RBSB: 'RBS', SALZ: 'RBS', STG: 'STU', SOFI: 'LVS',
        LEVS: 'LVS', FERE: 'FER', DINA: 'DIN', OMON: 'OMO', TORR: 'TOR', JAGI: 'JAG',
        HAPO: 'HBS', LECH: 'LEC', ARAR: 'ARA', LILL: 'LIL', BODO: 'BOD', SHAK: 'SHK',
        BRUG: 'BRU', FEYE: 'FEY', GALA: 'GAL', FENE: 'FEN', SLAV: 'SLA', SLOV: 'SLO', SABA: 'SAB'
    };

    const G = (slug) => `https://ssl.gstatic.com/onebox/media/sports/logos/${slug}_500x500.png`;
    const mkClub = (espnId, name, short, color, xg, xga, played, gf, ga, pts, rank, formStr, uefaPow, customLogo = null) => ({
        espnId, name, short, color,
        uefaPowerRating: uefaPow,
        logo: customLogo || `https://a.espncdn.com/i/teamlogos/soccer/500/${espnId}.png`,
        fallbackLogo: makeSvgCrest(short, color),
        xg, xga, baseXg: xg, baseXga: xga,
        shots: Math.max(8, Math.round(xg * 8.2)),
        sot: Math.max(3, Math.round(xg * 3.1)),
        bigChances: Math.max(1, Math.round(xg * 1.5)),
        poss: Math.min(68, Math.max(40, Math.round(47 + (xg - xga) * 9))),
        played, gf, ga, gd: gf - ga, pts, espnRank: rank, form: formStr.split('')
    });

    const mkNat = (espnId, name, short, grp, gOrder, gRank, color, xg, xga, played, gf, ga, pts, formStr, uefaPow) => ({
        espnId, name, short, group: grp, groupOrder: gOrder, groupRank: gRank, color,
        uefaPowerRating: uefaPow,
        logo: `https://a.espncdn.com/i/teamlogos/countries/500/${short.toLowerCase()}.png`,
        fallbackLogo: makeSvgCrest(short, color),
        xg, xga, baseXg: xg, baseXga: xga,
        shots: Math.max(6, Math.round(xg * 8)), sot: Math.max(2, Math.round(xg * 3)),
        bigChances: Math.max(1, Math.round(xg * 1.5)),
        poss: Math.min(66, Math.max(38, Math.round(48 + (xg - xga) * 8))),
        played, gf, ga, gd: gf - ga, pts, espnRank: (gOrder - 1) * 4 + gRank, form: formStr.split('')
    });

    const seedTeams = {
        PL: {
            ARS: mkClub(359, "Arsenal", "ARS", "#EF0107", 2.02, 0.78, 18, 31, 16, 41, 1, 'WWDDD', 91.5),
            MCI: mkClub(382, "Manchester City", "MCI", "#6CABDD", 2.15, 0.92, 18, 34, 22, 35, 2, 'LLDDW', 92.4),
            LIV: mkClub(364, "Liverpool", "LIV", "#C8102E", 1.88, 0.98, 17, 24, 17, 30, 5, 'LWWDW', 91.2),
            BHA: mkClub(331, "Brighton & Hove Albion", "BHA", "#0057B8", 1.94, 0.95, 18, 37, 12, 34, 3, 'WWLLD', 75.4),
            BOU: mkClub(349, "Bournemouth", "BOU", "#DA291C", 1.56, 1.24, 18, 24, 23, 26, 10, 'WWWWD', 71.2, G('optimized/IcOt-hrK04B-RlRwI3R0yA')),
            BRE: mkClub(337, "Brentford", "BRE", "#E30613", 1.72, 1.08, 18, 32, 18, 29, 6, 'WLWWD', 70.8),
            LEE: mkClub(357, "Leeds United", "LEE", "#1D428A", 1.42, 1.08, 18, 27, 14, 30, 4, 'LWWWL', 65.8),
            CHE: mkClub(363, "Chelsea", "CHE", "#034694", 1.82, 1.24, 18, 37, 30, 29, 7, 'WLLLW', 82.8),
            NEW: mkClub(361, "Newcastle United", "NEW", "#241F20", 1.52, 1.38, 18, 28, 25, 26, 9, 'LDDWW', 78.6),
            HUL: mkClub(306, "Hull City", "HUL", "#F5A12D", 1.32, 1.18, 18, 23, 22, 25, 11, 'DLWWD', 58.2, G('optimized/riiyZbb1JHuFQgZ3831jUQ')),
            TOT: mkClub(367, "Tottenham Hotspur", "TOT", "#132257", 1.68, 1.18, 18, 19, 18, 24, 12, 'WWLWW', 80.5),
            AVL: mkClub(362, "Aston Villa", "AVL", "#670E36", 1.45, 1.32, 17, 31, 23, 28, 8, 'DDDDW', 83.2),
            EVE: mkClub(368, "Everton", "EVE", "#003399", 1.24, 1.24, 18, 18, 25, 19, 14, 'WWLDL', 68.5),
            COV: mkClub(388, "Coventry City", "COV", "#0593D0", 1.28, 1.52, 18, 19, 40, 16, 17, 'WLWLW', 57.8, G('optimized/KHpmY4tIwqiutl8Cfl0MAw')),
            NFO: mkClub(393, "Nottingham Forest", "NFO", "#DD0000", 1.18, 1.38, 18, 19, 25, 19, 13, 'LWLWD', 69.0),
            IPS: mkClub(373, "Ipswich Town", "IPS", "#3A64A3", 1.34, 1.56, 18, 18, 39, 13, 20, 'DLLDL', 62.5),
            FUL: mkClub(370, "Fulham", "FUL", "#111827", 1.32, 1.28, 18, 16, 29, 13, 18, 'WDDDL', 70.2),
            SUN: mkClub(366, "Sunderland", "SUN", "#EB172B", 1.05, 1.62, 18, 16, 27, 17, 16, 'LWDLL', 63.0, G('optimized/CQFeTfHrtxqgr3VKWtTwfA')),
            MUN: mkClub(360, "Manchester United", "MUN", "#DA291C", 1.35, 1.58, 18, 25, 35, 17, 15, 'LDLLL', 79.8),
            CRY: mkClub(384, "Crystal Palace", "CRY", "#1B458F", 1.18, 1.72, 18, 23, 41, 13, 19, 'LLLLL', 70.4, G('optimized/8piQOzndGmApKYTcvyN9vA'))
        },
        LALIGA: {
            BAR: mkClub(83, "FC Barcelona", "BAR", "#A50044", 2.48, 0.96, 18, 71, 18, 51, 1, 'WWWWW', 91.4),
            RMA: mkClub(86, "Real Madrid", "RMA", "#FEBE10", 2.24, 0.88, 18, 47, 14, 43, 2, 'WWWLW', 93.8),
            ATM: mkClub(1068, "Atlético Madrid", "ATM", "#CB3524", 1.82, 0.82, 18, 39, 22, 38, 3, 'WLWWL', 86.5),
            BET: mkClub(244, "Real Betis", "BET", "#0BB363", 1.56, 1.15, 17, 29, 25, 31, 4, 'DWWDL', 77.4),
            SEV: mkClub(243, "Sevilla FC", "SEV", "#D41920", 1.36, 1.38, 17, 32, 23, 29, 5, 'WLDDW', 72.5),
            RSO: mkClub(89, "Real Sociedad", "RSO", "#0067B1", 1.58, 1.38, 18, 28, 37, 25, 8, 'LWLLL', 75.2, G('optimized/w8tb1aeBfVZIj9tZXf7eZg')),
            RAC: mkClub(87, "Racing Santander", "RAC", "#009640", 1.38, 1.82, 17, 25, 40, 21, 12, 'WLWWW', 56.2),
            ATH: mkClub(93, "Athletic Club", "ATH", "#EE2523", 1.44, 1.04, 17, 28, 18, 27, 6, 'WWDLW', 74.6),
            ALA: mkClub(90, "Deportivo Alavés", "ALA", "#0057A3", 1.32, 1.34, 17, 20, 27, 19, 13, 'DLDWW', 63.0),
            VIL: mkClub(102, "Villarreal CF", "VIL", "#FFE667", 1.54, 1.32, 17, 29, 21, 27, 7, 'WLWLW', 75.8),
            ESP: mkClub(88, "RCD Espanyol", "ESP", "#007FC8", 1.18, 1.16, 17, 19, 17, 21, 10, 'LWDWD', 61.8),
            OSA: mkClub(97, "CA Osasuna", "OSA", "#D91A2A", 1.15, 1.48, 17, 17, 32, 19, 14, 'LLDWD', 65.5),
            DEP: mkClub(90, "Deportivo La Coruña", "DEP", "#0055A4", 1.26, 1.28, 17, 20, 27, 19, 13, 'LWDLL', 59.0, G('24AIbS9gqrkm2oS_PKqKEw')),
            RAY: mkClub(101, "Rayo Vallecano", "RAY", "#E53027", 1.24, 1.52, 17, 21, 32, 21, 11, 'LWLLW', 64.2),
            CEL: mkClub(85, "Celta Vigo", "CEL", "#8AC3EE", 1.16, 1.08, 17, 14, 21, 14, 17, 'DLDLL', 67.8, G('optimized/wpdhixHP_sloegfP0UlwAw')),
            VAL: mkClub(94, "Valencia CF", "VAL", "#FF6600", 1.02, 1.44, 17, 15, 25, 17, 15, 'LWLWD', 66.8),
            GET: mkClub(2922, "Getafe CF", "GET", "#005999", 0.94, 1.42, 17, 9, 26, 16, 16, 'LWLLD', 63.8),
            LEV: mkClub(1538, "Levante UD", "LEV", "#0055A4", 1.28, 1.52, 17, 22, 31, 13, 18, 'LLDDL', 59.4),
            ELC: mkClub(3751, "Elche CF", "ELC", "#00843D", 1.18, 1.46, 17, 17, 28, 12, 19, 'WLLDL', 58.6),
            MAL: mkClub(99, "Málaga CF", "MAL", "#009EE2", 0.96, 1.62, 17, 15, 43, 5, 20, 'DLLLL', 55.8, G('optimized/cPQnNrl3qcM5x70V14TuYA'))
        },
        SERIEA: {
            LAZ: mkClub(112, "Lazio", "LAZ", "#87D8F7", 1.98, 0.88, 16, 40, 15, 42, 1, 'WWDWW', 79.4, G('optimized/VCmS5WyitnqY3ECAr0UYGw')),
            ROM: mkClub(104, "AS Roma", "ROM", "#8E1F2F", 2.28, 0.92, 16, 41, 17, 33, 4, 'WWWWW', 81.4, G('optimized/BQdP4jUBFJfG7U_JBsFIMg')),
            INT: mkClub(110, "Inter Milan", "INT", "#010E80", 2.24, 1.04, 16, 48, 25, 37, 2, 'WLWDW', 89.2, G('optimized/l2-icwsMhIvsbRw8AwC1yg')),
            MIL: mkClub(103, "AC Milan", "MIL", "#FB090B", 1.96, 1.02, 16, 32, 16, 35, 3, 'LWWWW', 82.6, G('optimized/0E1JciuKLW0EbG48I5cFRQ')),
            COM: mkClub(2572, "Como 1907", "COM", "#0055A4", 1.72, 0.90, 16, 26, 14, 33, 5, 'WWLWW', 70.2, G('13phr148I8nZgDiw1df0dQ')),
            FRO: mkClub(4057, "Frosinone", "FRO", "#FACC15", 1.74, 1.38, 16, 37, 32, 27, 7, 'WWLLW', 60.5, G('optimized/_J6w-PL2RjW-fRR-D7Dl-w')),
            JUV: mkClub(111, "Juventus", "JUV", "#111827", 1.62, 1.08, 16, 27, 17, 27, 6, 'LWDWL', 84.5, G('optimized/Y5vu3UZBApWMe4i66MimpA')),
            NAP: mkClub(114, "Napoli", "NAP", "#12A0D7", 1.66, 1.04, 16, 22, 18, 21, 10, 'WLDWD', 80.8, G('optimized/ueX_32AIja-hLmJSHpUuFg')),
            BOL: mkClub(107, "Bologna", "BOL", "#1A2F48", 1.44, 1.12, 16, 22, 18, 25, 8, 'WWWDD', 73.2, G('optimized/WnKdNmw06v2lz7HjhqPRPw')),
            ATA: mkClub(105, "Atalanta", "ATA", "#1E71B8", 1.76, 1.48, 16, 30, 29, 23, 9, 'DLWDW', 81.8, G('aRlyKnUTdE3GoCZaofdwvg')),
            GEN: mkClub(3263, "Genoa", "GEN", "#AD1919", 1.18, 1.38, 16, 15, 27, 17, 14, 'WWLWL', 63.5, G('optimized/85QkdgIOpAt-_EuQ9mKTPg')),
            CAG: mkClub(2925, "Cagliari", "CAG", "#002350", 1.08, 1.32, 16, 11, 22, 17, 13, 'LLWLL', 62.2, G('optimized/e9XfySyGdfyJ4UzEkYwENw')),
            TOR: mkClub(239, "Torino", "TOR", "#8A1E03", 1.28, 1.42, 16, 22, 25, 19, 11, 'LLDLL', 66.8, G('optimized/ovE3HSEx4GWXkW8GU7KVhA')),
            MON: mkClub(4007, "Monza", "MON", "#E30613", 1.36, 1.76, 16, 26, 31, 19, 12, 'LLLWL', 60.8, G('optimized/g2S0HUWrWZX9hwKC87W11Q')),
            LEC: mkClub(113, "Lecce", "LEC", "#E30613", 1.14, 1.68, 16, 15, 33, 13, 16, 'LLDLL', 61.0, G('optimized/tIaC5FB7Gm8CIULc77qMjg')),
            FIO: mkClub(109, "Fiorentina", "FIO", "#482E92", 1.42, 1.68, 16, 21, 34, 12, 17, 'DWDLL', 74.5, G('optimized/h-HS2cEVCwMJZFSlwYeWmA')),
            UDI: mkClub(118, "Udinese", "UDI", "#111827", 1.22, 1.62, 16, 18, 33, 12, 18, 'DLLDW', 64.5, G('optimized/92Aw_iasBENKmzvdpbTpHQ')),
            SAS: mkClub(3997, "Sassuolo", "SAS", "#00A752", 1.32, 1.84, 16, 22, 34, 15, 15, 'LLLLD', 62.0, G('optimized/GoeTFIVAZLA5JWk0-A6B0A')),
            PAR: mkClub(115, "Parma", "PAR", "#1D428A", 1.04, 1.64, 16, 12, 30, 11, 20, 'DWLLL', 62.8, G('optimized/Pr7ZXZlx34eEXdUMTkLvkw')),
            VEN: mkClub(17530, "Venezia", "VEN", "#006A4E", 0.96, 1.66, 16, 11, 28, 11, 19, 'LLWLD', 59.2, G('optimized/S5qwh0Wd4RMAX-XRKTNgmA'))
        },
        BUNDESLIGA: {
            DOR: mkClub(124, "Borussia Dortmund", "DOR", "#FDE100", 1.92, 0.88, 14, 23, 13, 30, 3, 'WDWWL', 86.2),
            BAY: mkClub(132, "Bayern Munich", "BAY", "#DC052D", 2.48, 0.92, 14, 34, 13, 29, 4, 'WDWDD', 92.6),
            SCF: mkClub(126, "SC Freiburg", "SCF", "#111827", 1.85, 1.05, 14, 30, 15, 30, 2, 'LWWWD', 72.8),
            RBL: mkClub(11420, "RB Leipzig", "RBL", "#DD0741", 2.15, 1.24, 14, 38, 23, 25, 5, 'WWWWD', 80.4),
            LEV: mkClub(131, "Bayer Leverkusen", "LEV", "#E32221", 2.02, 1.48, 14, 36, 20, 31, 1, 'LLWWW', 86.8),
            SVW: mkClub(137, "Werder Bremen", "SVW", "#1D9053", 1.62, 1.42, 14, 25, 25, 19, 10, 'WWLWD', 67.8),
            SGE: mkClub(125, "Eintracht Frankfurt", "SGE", "#E1000F", 1.60, 1.72, 14, 23, 29, 20, 8, 'LWDWD', 76.8),
            FCA: mkClub(3841, "FC Augsburg", "FCA", "#BA3733", 1.62, 1.75, 14, 34, 27, 21, 6, 'DLLWW', 64.5),
            STU: mkClub(134, "VfB Stuttgart", "STU", "#E32219", 1.68, 1.46, 14, 22, 25, 17, 13, 'LWWDD', 73.5),
            KOL: mkClub(122, "1. FC Köln", "KOL", "#ED1C24", 1.38, 1.44, 14, 22, 20, 17, 11, 'DDLDW', 62.8),
            PAD: mkClub(3307, "SC Paderborn 07", "PAD", "#005CA9", 1.15, 1.28, 14, 19, 24, 13, 15, 'WDDLW', 56.5, G('3l_PPHbYMzjYiLFICHzI0g')),
            M05: mkClub(2950, "1. FSV Mainz 05", "M05", "#C3141E", 1.54, 1.68, 14, 27, 30, 17, 12, 'LLLLW', 66.5),
            ELV: mkClub(10388, "SV Elversberg", "ELV", "#0066B3", 1.58, 1.64, 14, 27, 28, 20, 7, 'LWLLL', 56.0, G('optimized/23mYCieJHbCn0bq8zzLk0Q')),
            HSV: mkClub(127, "Hamburger SV", "HSV", "#005CA9", 1.32, 1.78, 14, 14, 29, 17, 14, 'LLWLD', 61.2),
            TSG: mkClub(7911, "TSG Hoffenheim", "TSG", "#005B9C", 1.56, 1.58, 14, 25, 25, 19, 9, 'WLWLL', 67.4, G('optimized/zlO6wgTW2QB30eOypHGxDg')),
            S04: mkClub(133, "FC Schalke 04", "S04", "#004D9D", 0.98, 1.36, 14, 11, 22, 13, 16, 'DLLDL', 59.0),
            UNB: mkClub(598, "1. FC Union Berlin", "UNB", "#EB1923", 1.08, 1.82, 14, 12, 37, 7, 17, 'DDLLL', 66.0),
            BMG: mkClub(268, "Borussia Mönchengladbach", "BMG", "#111827", 1.24, 2.02, 14, 19, 36, 6, 18, 'WDLLD', 65.2)
        },
        UCL: {
            RMA: mkClub(86, "Real Madrid", "RMA", "#FEBE10", 2.34, 0.96, 6, 22, 10, 18, 1, 'WWWWW', 93.8),
            PSG: mkClub(160, "Paris Saint-Germain", "PSG", "#004170", 2.38, 0.88, 6, 23, 8, 14, 3, 'WWWWD', 89.6),
            COM: mkClub(2572, "Como 1907", "COM", "#0055A4", 2.18, 1.02, 6, 20, 6, 13, 4, 'WLWWW', 70.2, G('13phr148I8nZgDiw1df0dQ')),
            BAR: mkClub(83, "FC Barcelona", "BAR", "#A50044", 2.36, 1.04, 6, 20, 8, 15, 2, 'WWLWW', 91.4),
            LIV: mkClub(364, "Liverpool", "LIV", "#C8102E", 2.18, 1.18, 6, 18, 12, 12, 7, 'WWWLW', 91.2),
            BET: mkClub(244, "Real Betis", "BET", "#0BB363", 1.72, 1.12, 6, 10, 6, 13, 5, 'WWWLW', 77.4),
            ARS: mkClub(359, "Arsenal", "ARS", "#EF0107", 2.04, 0.80, 6, 11, 8, 11, 9, 'WWDWD', 91.5),
            MCI: mkClub(382, "Manchester City", "MCI", "#6CABDD", 2.26, 0.98, 6, 15, 11, 10, 11, 'WLWWD', 92.4),
            SCP: mkClub(2250, "Sporting CP", "SCP", "#008057", 1.74, 1.02, 6, 10, 6, 11, 8, 'WWLWD', 79.4),
            DOR: mkClub(124, "Borussia Dortmund", "DOR", "#FDE100", 1.84, 1.06, 6, 10, 7, 13, 6, 'WLWWD', 86.2),
            AVL: mkClub(362, "Aston Villa", "AVL", "#670E36", 1.82, 1.16, 6, 13, 8, 10, 10, 'WWWLL', 83.2),
            INT: mkClub(110, "Inter Milan", "INT", "#010E80", 1.88, 1.02, 6, 11, 8, 9, 13, 'LLWWW', 89.2),
            BRU: mkClub(570, "Club Brugge", "BRU", "#0066B2", 1.76, 1.24, 6, 12, 12, 9, 15, 'LWWWL', 74.8, G('optimized/5FQBXpID1LAQJb0BOnmTpw')),
            GAL: mkClub(432, "Galatasaray", "GAL", "#A90432", 1.66, 1.28, 6, 12, 12, 10, 12, 'LLWWW', 71.8, G('optimized/XjWqAG8vQD_B6ffzIOan6g')),
            BAY: mkClub(132, "Bayern Munich", "BAY", "#DC052D", 2.34, 0.94, 6, 16, 12, 8, 18, 'WDDWL', 92.6),
            FEN: mkClub(436, "Fenerbahçe", "FEN", "#002D72", 1.44, 1.58, 6, 9, 13, 9, 17, 'DLDWW', 71.5, G('optimized/am1hqNcHXX7QHNzqOjT6qw')),
            STU: mkClub(134, "VfB Stuttgart", "STU", "#E32219", 1.64, 1.14, 6, 7, 7, 7, 23, 'WWDLL', 73.5),
            ATM: mkClub(1068, "Atlético Madrid", "ATM", "#CB3524", 1.62, 1.06, 6, 7, 6, 8, 19, 'LWDLW', 86.5),
            MUN: mkClub(360, "Manchester United", "MUN", "#DA291C", 1.62, 1.38, 6, 11, 11, 8, 20, 'WLLWD', 79.8),
            BOD: mkClub(2980, "Bodø/Glimt", "BOD", "#FFD100", 1.38, 1.38, 6, 5, 13, 7, 28, 'LWLDW', 65.8, G('optimized/LP_MW8fDEgJarq60qjdyvA')),
            LAS: mkClub(4411, "LASK", "LAS", "#111827", 1.48, 1.36, 6, 12, 12, 7, 22, 'LLWWL', 59.8, G('optimized/qq1stza-ORAmIqpXD-IaUA')),
            POR: mkClub(437, "FC Porto", "POR", "#00428C", 1.58, 1.18, 6, 9, 8, 9, 14, 'LLLWW', 78.8),
            RBL: mkClub(11420, "RB Leipzig", "RBL", "#DD0741", 1.72, 1.54, 6, 9, 13, 7, 26, 'LWLLW', 80.4),
            VIL: mkClub(102, "Villarreal CF", "VIL", "#FFE667", 1.64, 1.68, 6, 13, 16, 9, 16, 'LWLLW', 75.8),
            ROM: mkClub(104, "AS Roma", "ROM", "#8E1F2F", 1.78, 1.26, 6, 12, 10, 6, 29, 'DLWLD', 81.4),
            SHK: mkClub(493, "Shakhtar Donetsk", "SHK", "#FF6600", 1.36, 1.12, 6, 7, 5, 7, 21, 'DWLLL', 67.2, G('optimized/3rx1dndeeE1gb97w6et-GA')),
            VIK: mkClub(510, "Viking FK", "VIK", "#1E3A8A", 1.54, 1.52, 6, 12, 14, 7, 24, 'LDLWL', 55.4, G('optimized/1z47bdpzXrZK9K4wu-8MVw')),
            NAP: mkClub(114, "Napoli", "NAP", "#12A0D7", 1.64, 1.56, 6, 10, 14, 7, 25, 'LLWLD', 80.8, G('optimized/ueX_32AIja-hLmJSHpUuFg')),
            LIL: mkClub(166, "Lille OSC", "LIL", "#E01E13", 1.36, 1.56, 6, 7, 11, 7, 27, 'LLLDW', 74.8, G('optimized/D2AQe8qoyPIP4K8MzLvwuA')),
            PSV: mkClub(148, "PSV Eindhoven", "PSV", "#ED1C24", 1.42, 1.44, 6, 5, 10, 5, 31, 'DLWLL', 76.2),
            AEK: mkClub(887, "AEK Athens", "AEK", "#FDB913", 1.26, 1.54, 6, 8, 15, 4, 33, 'WLLLL', 61.2, G('optimized/AsO4CJclxhZUbsowELZRTw')),
            FEY: mkClub(142, "Feyenoord", "FEY", "#EE1C25", 1.32, 1.58, 6, 6, 15, 3, 34, 'LWLLL', 74.5),
            SAB: mkClub(21922, "Sabah FK", "SAB", "#1D4ED8", 1.18, 1.64, 6, 7, 18, 3, 35, 'LWLLL', 44.5, G('optimized/v6mEQSNxXxroXdqhpR3rdQ')),
            LEN: mkClub(175, "RC Lens", "LEN", "#E30613", 1.24, 1.88, 6, 9, 19, 6, 30, 'WLLLL', 68.5, G('optimized/TUvwItKazVFpgThEhhlN1Q')),
            SLA: mkClub(494, "Slavia Prague", "SLA", "#D91A2A", 1.34, 1.52, 6, 10, 13, 4, 32, 'LLDLL', 65.4, G('optimized/gfoznySB_HVFREKTmomtlg')),
            SLO: mkClub(521, "Slovan Bratislava", "SLO", "#0072CE", 0.92, 2.04, 6, 1, 22, 0, 36, 'LLLLL', 56.8, G('optimized/At_RY6yVgrmSW0hTKQ6X6Q'))
        },
        UEL: {
            BOU: mkClub(349, "AFC Bournemouth", "BOU", "#DA291C", 1.98, 0.88, 6, 15, 6, 15, 4, 'WWWWW', 71.2, G('optimized/IcOt-hrK04B-RlRwI3R0yA')),
            JUV: mkClub(111, "Juventus", "JUV", "#111827", 2.04, 0.96, 6, 20, 6, 16, 1, 'WWDWW', 84.5, G('optimized/Y5vu3UZBApWMe4i66MimpA')),
            FER: mkClub(622, "Ferencváros", "FER", "#1B7E3C", 1.92, 0.94, 6, 12, 5, 13, 5, 'WWWWD', 63.8, G('optimized/LrmKpl-VKgGyE5F3HK7Quw')),
            LEV: mkClub(131, "Bayer Leverkusen", "LEV", "#E32221", 2.06, 0.92, 6, 14, 1, 15, 2, 'WWWLW', 86.8, G('optimized/0zIcXiwD_JGY482DFC28Lw')),
            BEN: mkClub(1929, "SL Benfica", "BEN", "#E30613", 2.22, 0.86, 6, 19, 8, 15, 3, 'WWWWL', 81.2, G('optimized/nFwABZ-4n_A3BGXT9A7Adg')),
            USG: mkClub(5807, "Union Saint-Gilloise", "USG", "#FACC15", 1.88, 0.84, 6, 14, 6, 12, 7, 'WDWWD', 68.5, G('optimized/6X2ZgFpkGODBF70ZiTGKrw')),
            BES: mkClub(1895, "Beşiktaş", "BES", "#111827", 1.84, 1.32, 6, 13, 13, 10, 11, 'WWDLW', 64.2),
            NEC: mkClub(147, "NEC Nijmegen", "NEC", "#D5001C", 1.62, 1.48, 6, 14, 12, 13, 6, 'LDWWW', 58.4, G('optimized/z6E6BNnp8PjBXtfAiZ6yNg')),
            OLY: mkClub(435, "Olympiacos", "OLY", "#D71920", 1.68, 0.82, 6, 7, 6, 11, 9, 'WWWDL', 70.8, G('optimized/FqnQ9nu7UDiSgnXKohdIgg')),
            AZ: mkClub(140, "AZ Alkmaar", "AZ", "#DB0029", 1.68, 1.12, 6, 12, 6, 12, 8, 'LWWLW', 72.2, G('optimized/Lhhh1mbsrqH2K1AfXFazrQ')),
            AND: mkClub(441, "RSC Anderlecht", "AND", "#50287D", 1.62, 1.06, 6, 10, 8, 9, 15, 'LLWWW', 66.2, G('optimized/nS8-epK4BE-qZHtK5M9Ejg')),
            CRY: mkClub(384, "Crystal Palace", "CRY", "#1B458F", 1.74, 1.22, 6, 13, 9, 9, 13, 'WLDDW', 70.4, G('optimized/8piQOzndGmApKYTcvyN9vA')),
            SUN: mkClub(366, "Sunderland", "SUN", "#EB172B", 1.44, 1.24, 6, 5, 8, 8, 22, 'WWDLD', 63.0, G('optimized/CQFeTfHrtxqgr3VKWtTwfA')),
            LYO: mkClub(167, "Olympique Lyonnais", "LYO", "#003399", 1.72, 1.26, 6, 8, 9, 9, 18, 'WWLDD', 76.8),
            TSG: mkClub(7911, "TSG Hoffenheim", "TSG", "#005B9C", 1.62, 1.28, 6, 13, 8, 10, 10, 'LLWDW', 67.4, G('optimized/zlO6wgTW2QB30eOypHGxDg')),
            LVS: mkClub(490, "Levski Sofia", "LVS", "#004B9B", 1.42, 1.08, 6, 7, 7, 8, 21, 'LDWWL', 47.5, G('optimized/N-qUcR8Qj7BHaPZFfFCKtA')),
            DIN: mkClub(597, "Dinamo Zagreb", "DIN", "#0055A4", 1.54, 1.16, 6, 6, 8, 7, 23, 'DWLWL', 63.5, G('optimized/izGdPix_nDr8lff08dKicA')),
            RBS: mkClub(2790, "Red Bull Salzburg", "RBS", "#DD0741", 1.44, 1.48, 6, 6, 8, 10, 12, 'WLDLW', 65.4, G('optimized/vQhr4NoE_4Yg1IhUZvbRNw')),
            VIK: mkClub(11706, "Viktoria Plzeň", "VIK", "#C8102E", 1.36, 1.42, 6, 10, 9, 9, 16, 'LLLWW', 63.4, G('optimized/dnvPJ6VYR1VLNuX5PbJs6A')),
            MIL: mkClub(103, "AC Milan", "MIL", "#FB090B", 1.68, 1.34, 6, 11, 9, 9, 14, 'LWLLW', 82.6),
            OFI: mkClub(1010, "OFI Crete", "OFI", "#111827", 1.46, 1.18, 6, 7, 13, 6, 28, 'WLLWL', 52.8, G('optimized/ezuzu6wyOo9NJQs3rET2XA')),
            REN: mkClub(169, "Stade Rennais", "REN", "#E30613", 1.56, 1.04, 6, 7, 7, 9, 17, 'DWDDL', 71.5, G('optimized/guI8eg4hoTyIp6rO1opjxA')),
            TOR: mkClub(21615, "SCU Torreense", "TOR", "#1D4ED8", 1.52, 1.46, 6, 10, 14, 6, 25, 'WLLWL', 51.5, G('optimized/o7J4HSqLU_3kP8BoUKsZkg')),
            MAR: mkClub(176, "Olympique Marseille", "OM", "#009EE0", 1.52, 1.36, 6, 4, 7, 7, 24, 'LLLWW', 76.4, G('optimized/WnFwNAD9wIdfewRHSq79WQ')),
            CEL: mkClub(256, "Celtic FC", "CEL", "#008037", 1.58, 1.62, 6, 11, 14, 9, 19, 'LLLWW', 65.8, G('optimized/2d1R7XIFALAHj2A9ECBJeA')),
            OMO: mkClub(617, "Omonia Nicosia", "OMO", "#00843D", 1.48, 1.34, 6, 9, 14, 6, 27, 'WWLLL', 54.2, G('optimized/_2KHYX9Tp4eId6vblz7-lg')),
            RSO: mkClub(89, "Real Sociedad", "RSO", "#0067B1", 1.82, 1.08, 6, 13, 8, 8, 20, 'LDWDL', 75.2, G('optimized/w8tb1aeBfVZIj9tZXf7eZg')),
            CLJ: mkClub(3362, "NK Celje", "CLJ", "#0055A4", 1.42, 1.54, 6, 6, 10, 6, 26, 'LLDWD', 51.2, G('optimized/aJC0yT_e1TKoQnRIbC8qYg')),
            SPA: mkClub(433, "Sparta Prague", "SPA", "#9E1B32", 1.58, 1.26, 6, 8, 11, 4, 31, 'WDLLL', 64.8, G('optimized/fVL-ka8BmNfPNZWDYElVLw')),
            JAG: mkClub(11505, "Jagiellonia Białystok", "JAG", "#FACC15", 1.38, 1.44, 6, 7, 10, 5, 29, 'LWLLD', 56.5, G('optimized/AjR_YaBdXnYeNt36YIvMog')),
            STU: mkClub(3746, "SK Sturm Graz", "STU", "#111827", 1.36, 1.38, 6, 4, 10, 4, 33, 'DLWLL', 60.5),
            CLV: mkClub(85, "Celta Vigo", "CLV", "#8AC3EE", 1.46, 1.26, 6, 6, 9, 4, 32, 'LLWLL', 67.8, G('optimized/wpdhixHP_sloegfP0UlwAw')),
            LIL: mkClub(987, "Lillestrøm SK", "LIL", "#FACC15", 1.16, 1.68, 6, 5, 13, 3, 34, 'LDLLD', 50.8, G('optimized/MEtt5nmxvSjxKpUnhpn17w')),
            LEC: mkClub(2990, "Lech Poznań", "LEC", "#0055A4", 1.18, 1.78, 6, 6, 15, 5, 30, 'LLDLD', 57.8, G('optimized/llb7BEhclH9k0ioe8rTU_Q')),
            HBS: mkClub(13083, "Hapoel Be'er Sheva", "HBS", "#D71920", 1.12, 1.58, 6, 3, 15, 1, 35, 'DLLLL', 52.4, G('optimized/q_9HJ9ZnqqLHaw2MaA-Glg')),
            ARA: mkClub(20024, "FC Ararat-Armenia", "ARA", "#E30613", 1.14, 1.88, 6, 6, 19, 0, 36, 'LLLLL', 41.2, G('optimized/V7OOV2ZUfT1hBGq5AGnDsQ'))
        },
        UNL: {
            FRA: mkNat(478,"France","FRA","Group A (League A1)",1,1,"#002395",2.12,0.88,6,10,6,13,'WDWLW',93.2),
            BEL: mkNat(459,"Belgium","BEL","Group A (League A1)",1,2,"#E30613",1.64,1.22,6,12,7,12,'LWLWW',81.8),
            ITA: mkNat(162,"Italy","ITA","Group A (League A1)",1,3,"#0064AA",1.82,0.96,6,12,10,10,'WDWWL',86.2),
            TUR: mkNat(465,"Türkiye","TUR","Group A (League A1)",1,4,"#E30A17",1.48,1.44,6,4,15,0,'LLLLL',74.8),
            GER: mkNat(481,"Germany","GER","Group B (League A2)",2,1,"#111827",2.15,0.94,6,11,3,11,'LWDWW',89.7),
            NED: mkNat(449,"Netherlands","NED","Group B (League A2)",2,2,"#FF6600",2.02,0.98,6,14,10,11,'WDWWL',87.9),
            GRE: mkNat(455,"Greece","GRE","Group B (League A2)",2,3,"#0D5EAF",1.42,1.24,6,6,10,11,'WDDLW',71.3),
            SRB: mkNat(6757,"Serbia","SRB","Group B (League A2)",2,4,"#C6363C",1.34,1.46,6,4,12,0,'LLLLL',70.5),
            ENG: mkNat(448,"England","ENG","Group C (League A3)",3,1,"#002366",1.94,0.92,6,19,6,15,'WWWWW',90.6),
            ESP: mkNat(164,"Spain","ESP","Group C (League A3)",3,2,"#AA151B",2.24,0.78,6,16,8,15,'WWWWL',96.2),
            CRO: mkNat(477,"Croatia","CRO","Group C (League A3)",3,3,"#FF0000",1.56,1.18,6,7,17,6,'LLLLW',81.0),
            CZE: mkNat(450,"Czechia","CZE","Group C (League A3)",3,4,"#11457E",1.36,1.42,6,3,14,0,'LLLLL',69.6),
            POR: mkNat(482,"Portugal","POR","Group D (League A4)",4,1,"#006600",2.14,0.86,6,13,10,15,'WWWLW',88.8),
            NOR: mkNat(464,"Norway","NOR","Group D (League A4)",4,2,"#BA0C2F",1.72,1.18,6,12,11,9,'LLLWW',74.4),
            DEN: mkNat(479,"Denmark","DEN","Group D (League A4)",4,3,"#C60C30",1.66,1.04,6,13,11,9,'WLWWL',78.3),
            WAL: mkNat(578,"Wales","WAL","Group D (League A4)",4,4,"#D30731",1.34,1.38,6,5,11,3,'LWLLL',70.0),
            SUI: mkNat(475,"Switzerland","SUI","Group E (League B1)",5,1,"#D52B1E",1.78,1.02,6,15,1,16,'WWWDW',79.2),
            SVN: mkNat(472,"Slovenia","SVN","Group E (League B1)",5,2,"#005CE6",1.36,1.24,6,8,3,11,'WLWDW',68.7),
            SCO: mkNat(580,"Scotland","SCO","Group E (League B1)",5,3,"#002B7F",1.48,1.16,6,5,10,7,'LWLWL',71.3),
            MKD: mkNat(463,"North Macedonia","MKD","Group E (League B1)",5,4,"#D20000",1.18,1.48,6,1,15,0,'LLLLL',56.9),
            NIR: mkNat(586,"Northern Ireland","NIR","Group F (League B2)",6,1,"#007A3D",1.24,1.36,6,6,1,12,'DWDWD',58.2),
            HUN: mkNat(480,"Hungary","HUN","Group F (League B2)",6,2,"#436F4D",1.54,1.12,6,6,3,11,'DWWWD',72.2),
            UKR: mkNat(457,"Ukraine","UKR","Group F (League B2)",6,3,"#005BBB",1.66,1.08,6,3,6,7,'DLLLW',74.8),
            GEO: mkNat(584,"Georgia","GEO","Group F (League B2)",6,4,"#FF0000",1.44,1.28,6,0,5,2,'DLDLL',65.2),
            AUT: mkNat(474,"Austria","AUT","Group G (League B3)",7,1,"#ED2939",1.86,0.98,6,11,6,12,'WDDWD',78.3),
            IRL: mkNat(476,"Republic of Ireland","IRL","Group G (League B3)",7,2,"#169B62",1.38,1.18,6,9,5,8,'WDDLW',63.5),
            KOS: mkNat(18272,"Kosovo","KOS","Group G (League B3)",7,3,"#244AA5",1.34,1.32,6,3,7,6,'LDDDL',53.9),
            ISR: mkNat(461,"Israel","ISR","Group G (League B3)",7,4,"#0038B8",1.26,1.54,6,3,8,4,'LDDDD',59.6),
            SWE: mkNat(466,"Sweden","SWE","Group H (League B4)",8,1,"#006AA7",1.88,1.04,6,11,6,14,'WDWWD',73.1),
            BIH: mkNat(452,"Bosnia & Herzegovina","BIH","Group H (League B4)",8,2,"#002395",1.24,1.52,6,10,7,11,'WDWLW',57.4),
            POL: mkNat(471,"Poland","POL","Group H (League B4)",8,3,"#DC143C",1.62,1.18,6,9,7,5,'LWLLD',70.9),
            ROU: mkNat(473,"Romania","ROU","Group H (League B4)",8,4,"#002B7F",1.44,1.24,6,6,16,3,'LLLWL',67.0),
            ALB: mkNat(585,"Albania","ALB","Group I (League C1)",9,1,"#E41E20",1.52,0.96,6,12,3,15,'WLWWW',62.2),
            BLR: mkNat(583,"Belarus","BLR","Group I (League C1)",9,2,"#D22730",1.14,1.28,6,7,4,10,'DWWWL',48.6),
            FIN: mkNat(458,"Finland","FIN","Group I (League C1)",9,3,"#003580",1.38,1.12,6,16,6,10,'DWLLW',60.9),
            SMR: mkNat(588,"San Marino","SMR","Group I (League C1)",9,4,"#5EB6E4",0.72,2.02,6,3,25,0,'LLLLL',18.1),
            MNE: mkNat(6775,"Montenegro","MNE","Group J (League C2)",10,1,"#C40308",1.46,1.06,6,13,6,16,'WWDWW',57.4),
            CYP: mkNat(445,"Cyprus","CYP","Group J (League C2)",10,2,"#D57800",1.18,1.36,6,7,8,8,'DWWDL',42.5),
            ARM: mkNat(579,"Armenia","ARM","Group J (League C2)",10,3,"#D90012",1.38,1.18,6,5,6,6,'LLDDD',50.4),
            LVA: mkNat(456,"Latvia","LVA","Group J (League C2)",10,4,"#9E3039",1.06,1.52,6,3,8,2,'DLLLD',39.5),
            SVK: mkNat(468,"Slovakia","SVK","Group K (League C3)",11,1,"#0B4EA2",1.62,0.94,6,13,6,12,'WDWDD',68.7),
            FRO: mkNat(447,"Faroe Islands","FRO","Group K (League C3)",11,2,"#0065BD",0.98,1.56,6,8,7,8,'DDDDW',38.6),
            MDA: mkNat(483,"Moldova","MDA","Group K (League C3)",11,3,"#0046AE",1.14,1.32,6,5,10,7,'DWLWL',40.8),
            KAZ: mkNat(2619,"Kazakhstan","KAZ","Group K (League C3)",11,4,"#00AFCA",1.26,1.24,6,8,11,3,'LLDLD',47.8),
            ISL: mkNat(470,"Iceland","ISL","Group L (League C4)",12,1,"#02529C",1.56,1.08,6,15,1,14,'WWDWW',60.4),
            EST: mkNat(444,"Estonia","EST","Group L (League C4)",12,2,"#0072CE",1.04,1.54,6,5,2,12,'DWDWW',41.6),
            BUL: mkNat(462,"Bulgaria","BUL","Group L (League C4)",12,3,"#00966E",1.32,1.14,6,4,12,4,'DLWLL',54.7),
            LUX: mkNat(582,"Luxembourg","LUX","Group L (League C4)",12,4,"#00A1DE",1.22,1.28,6,2,11,3,'LLLLL',52.1),
            MLT: mkNat(453,"Malta","MLT","Group M (League D1)",13,1,"#CF142B",1.22,1.04,4,5,3,8,'WDWD',32.9),
            AND: mkNat(587,"Andorra","AND","Group M (League D1)",13,2,"#10069F",0.84,1.48,4,3,3,4,'LDLW',27.7),
            GIB: mkNat(16721,"Gibraltar","GIB","Group M (League D1)",13,3,"#DA000C",1.02,1.26,4,2,4,3,'DDLD',25.0),
            AZE: mkNat(581,"Azerbaijan","AZE","Group N (League D2)",14,1,"#00B5E2",1.34,0.98,4,3,1,8,'DDWW',46.4),
            LTU: mkNat(460,"Lithuania","LTU","Group N (League D2)",14,2,"#006A44",1.12,1.18,4,5,3,7,'WDLW',38.1),
            LIE: mkNat(589,"Liechtenstein","LIE","Group N (League D2)",14,3,"#002B7F",0.82,1.58,4,1,5,1,'LDLL',21.5)
        }
    };

    const mkFix = (round, homeCode, awayCode, utcIso, status = 'UPCOMING', hScore = undefined, aScore = undefined, isLive = false) => {
        const o = { round, homeCode, awayCode, utcIso, status, isLive };
        if (hScore !== undefined && aScore !== undefined) { o.hScore = hScore; o.aScore = aScore; }
        return o;
    };

    const parseCompactRounds = (packed) => {
        const out = [];
        packed.forEach(([round, defaultDate, listStr, defaultTime]) => {
            listStr.split('|').forEach((item, idx) => {
                const parts = item.trim().split(' ');
                const [h, a] = parts[0].split('-');
                const sc = parts[1];
                const time = parts[2] || defaultTime || (idx < 9 ? '17:45' : '20:00');
                const dt = parts[3] || defaultDate;
                if (sc && sc.includes(':')) {
                    const [hs, as] = sc.split(':').map(Number);
                    out.push(mkFix(round, h, a, `${dt}T${time}:00Z`, 'FT', hs, as));
                } else if (sc === 'RESCHED' || sc === 'PPD' || sc === 'SUSP') {
                    const fx = mkFix(round, h, a, `${dt}T${time}:00Z`, sc);
                    fx.statusNote = (round === 'MD8' && h === 'RAY' && a === 'ATH') ? 'Suspended 0-0 • Rescheduled' : 'Rescheduled Fixture';
                    out.push(fx);
                } else {
                    const fx = mkFix(round, h, a, `${dt}T${time}:00Z`, 'UPCOMING');
                    if (round === 'MD23' && ((h === 'RSO' && a === 'RMA') || (h === 'BAR' && a === 'ATM'))) {
                        fx.statusNote = 'Moved forward • Supercopa de España';
                    }
                    out.push(fx);
                }
            });
        });
        return out;
    };

    const buildRemainingRounds = (teamCodes, existingFixtures, roundPrefix, totalRounds, startIso) => {
        const fixtures = [...existingFixtures];
        const existingRounds = new Set(existingFixtures.map(f => f.round));
        const n = teamCodes.length;
        const half = n / 2;
        const rot = teamCodes.slice(1);
        const fixed = teamCodes[0];
        const firstHalf = [];
        for (let r = 0; r < n - 1; r++) {
            const pairs = [r % 2 === 0 ? [fixed, rot[0]] : [rot[0], fixed]];
            for (let i = 1; i < half; i++) pairs.push((r + i) % 2 === 0 ? [rot[i], rot[n - 1 - i]] : [rot[n - 1 - i], rot[i]]);
            firstHalf.push(pairs);
            rot.push(rot.shift());
        }
        const full = [...firstHalf, ...firstHalf.map(r => r.map(([h, a]) => [a, h]))];
        const baseMs = new Date(`${startIso}T15:00:00Z`).getTime();
        for (let rNum = 1; rNum <= totalRounds; rNum++) {
            const rCode = `${roundPrefix}${rNum}`;
            if (existingRounds.has(rCode)) continue;
            const mirror = rNum - (n - 1);
            const mList = mirror >= 1 ? fixtures.filter(f => f.round === `${roundPrefix}${mirror}`) : [];
            const pairs = mList.length === half ? mList.map(m => [m.awayCode, m.homeCode]) : full[(rNum - 1) % full.length];
            const d = new Date(baseMs + (rNum - 1) * 7 * 86400000);
            const iso = d.toISOString().slice(0, 10);
            pairs.forEach(([h, a], idx) => {
                const t = idx === 0 ? '12:30:00Z' : idx >= 6 ? '16:30:00Z' : '15:00:00Z';
                fixtures.push(mkFix(rCode, h, a, `${iso}T${t}`, 'UPCOMING'));
            });
        }
        return fixtures.sort((a, b) => (parseInt(a.round.replace(/\D/g, ''), 10) || 0) - (parseInt(b.round.replace(/\D/g, ''), 10) || 0));
    };

    const plCore = parseCompactRounds([
        ['MW1','2026-08-22','ARS-COV 3:0 19:00 2026-08-21|HUL-MUN 2:0 11:30|EVE-CRY 2:0 14:00|IPS-SUN 2:1 14:00|NFO-LEE 0:1 14:00|BRE-TOT 3:0 16:30|BHA-AVL 4:0 13:00 2026-08-23|MCI-BOU 2:1 15:30 2026-08-23|NEW-LIV 2:2 15:30 2026-08-23|FUL-CHE 2:3 19:00 2026-08-24'],
        ['MW2','2026-08-29','CRY-MCI 1:4 19:00 2026-08-28|LIV-NFO 2:2 11:30|BOU-EVE 1:1 14:00|COV-HUL 0:1 14:00|TOT-NEW 0:2 14:00|LEE-BRE 1:1 14:00|SUN-FUL 1:0 16:30|CHE-BHA 4:3 13:00 2026-08-30|MUN-IPS 5:2 15:30 2026-08-30|AVL-ARS 0:1 19:00 2026-08-31'],
        ['MW3','2026-09-05','IPS-LIV 0:2 19:00 2026-09-04|NEW-BOU 2:2 11:30|BRE-SUN 1:1 14:00|BHA-LEE 1:1 14:00|FUL-CRY 2:3 14:00|MCI-COV 1:0 14:00|NFO-TOT 0:0 16:30|HUL-AVL 0:0 13:00 2026-09-06|EVE-MUN 2:2 13:00 2026-09-06|ARS-CHE 2:1 15:30 2026-09-06'],
        ['MW4','2026-09-12','AVL-NFO 1:2 11:30|BOU-BRE 2:2 14:00|CHE-HUL 2:2 14:00|CRY-IPS 2:3 14:00|LIV-FUL 0:0 14:00|TOT-EVE 0:0 14:00|SUN-ARS 0:2 16:30|COV-BHA 0:5 13:00 2026-09-13|MUN-MCI 0:1 15:30 2026-09-13|LEE-NEW 4:1 19:00 2026-09-14'],
        ['MW5','2026-09-19','BRE-CHE 3:0 19:00 2026-09-18|TOT-AVL 2:3 11:30|BHA-ARS 3:0 14:00|EVE-IPS 1:0 14:00|NEW-HUL 2:1 14:00|NFO-COV 0:1 14:00|BOU-LIV 0:1 16:30|LEE-CRY 0:0 13:00 2026-09-20|MCI-SUN 5:3 13:00 2026-09-20|FUL-MUN 1:1 15:30 2026-09-20'],
        ['MW6','2026-10-10','ARS-LEE 2:1 11:30|AVL-BRE 2:2 14:00|CHE-BOU 5:1 14:00|IPS-FUL 2:1 14:00|SUN-BHA 0:2 14:00|MUN-TOT 1:1 16:30|CRY-NFO 3:1 13:00 2026-10-11|HUL-EVE 2:2 13:00 2026-10-11|LIV-MCI 0:3 15:30 2026-10-11|COV-NEW 4:1 19:00 2026-10-12'],
        ['MW7','2026-10-17','EVE-CHE 0:2 11:30|BRE-LIV 1:2 14:00|FUL-HUL 1:0 14:00|MCI-IPS 3:2 14:00|NEW-AVL 0:1 14:00|BOU-SUN 2:0 16:30|BHA-CRY 5:0 13:00 2026-10-18|LEE-MUN 1:1 13:00 2026-10-18|NFO-ARS 0:1 15:30 2026-10-18|TOT-COV 3:1 19:00 2026-10-19'],
        ['MW8','2026-10-24','IPS-NFO 1:1 19:00 2026-10-23|AVL-MCI 2:1 11:30|ARS-EVE 2:0 14:00|COV-FUL 0:1 14:00|CHE-TOT 0:2 14:00|CRY-NEW 0:2 14:00|HUL-BRE 1:1 16:30|LIV-BHA 2:0 14:00 2026-10-25|MUN-BOU 0:3 14:00 2026-10-25|SUN-LEE 0:0 16:30 2026-10-25'],
        ['MW9','2026-10-31','CHE-MUN 2:0 12:30|BOU-LEE 2:0 15:00|BRE-NFO 2:0 15:00|COV-SUN 3:1 15:00|HUL-IPS 2:2 15:00|MCI-BHA 0:1 15:00|TOT-CRY 2:0 17:30|AVL-FUL 1:1 14:00 2026-11-01|LIV-ARS 0:1 16:30 2026-11-01|NEW-EVE 0:1 20:00 2026-11-02'],
        ['MW10','2026-11-07','EVE-COV 3:1 20:00 2026-11-06|LEE-TOT 1:0 12:30|ARS-HUL 1:0 15:00|FUL-NEW 1:1 15:00|NFO-MCI 3:1 17:30|BHA-BRE 2:0 14:00 2026-11-08|CRY-LIV 1:3 14:00 2026-11-08|IPS-BOU 1:2 14:00 2026-11-08|SUN-CHE 1:0 14:00 2026-11-08|MUN-AVL 4:4 16:30 2026-11-08'],
        ['MW11','2026-11-21','MCI-FUL 1:1 12:30|TOT-IPS 2:0 15:00|COV-CRY 3:2 15:00|AVL-SUN 0:0 15:00|BOU-NFO 2:0 15:00|CHE-LEE 1:4 15:00|NEW-ARS 2:2 17:30|HUL-BHA 2:0 14:00 2026-11-22|LIV-MUN 4:0 16:30 2026-11-22|BRE-EVE 4:0 20:00 2026-11-23'],
        ['MW12','2026-11-28','NFO-CHE 3:2 20:00 2026-11-27|LEE-COV 3:0 15:00|MUN-BRE 0:4 15:00|IPS-AVL 2:2 17:30|EVE-LIV 1:1 12:00 2026-11-29|BHA-NEW 0:1 14:05 2026-11-29|CRY-HUL 2:3 14:05 2026-11-29|SUN-TOT 0:2 14:05 2026-11-29|FUL-BOU 1:2 14:05 2026-11-29|ARS-MCI 2:2 16:30 2026-11-29'],
        ['MW13','2026-12-02','COV-IPS 2:0 20:00 2026-12-01|CHE-CRY 2:1 19:30|HUL-NFO 1:1 19:30|LIV-SUN 2:1 19:30|MCI-LEE 2:0 19:30|AVL-EVE 2:1 20:15|BOU-BHA 0:0 20:15|BRE-ARS 1:1 20:15|NEW-MUN 2:1 20:15|TOT-FUL 1:1 20:00 2026-12-03'],
        ['MW14','2026-12-05','CHE-LIV 3:0 12:30|AVL-CRY 3:3 15:00|BOU-HUL 0:2 15:00|LEE-IPS 2:1 15:00|MUN-COV 3:1 16:35|NFO-BHA 0:0 17:30|BRE-MCI 1:1 20:00|EVE-FUL 2:2 14:00 2026-12-06|NEW-SUN 0:1 14:00 2026-12-06|TOT-ARS 1:1 16:30 2026-12-06'],
        ['MW15','2026-12-13','FUL-BRE 0:2 15:00 2026-12-12|IPS-NEW 0:3 15:00 2026-12-12|LIV-LEE 0:0 15:00 2026-12-12|MCI-CHE 3:3 17:30 2026-12-12|ARS-BOU 4:1 14:00|BHA-EVE 2:1 14:00|SUN-NFO 2:2 14:00|COV-AVL 0:6 16:30|CRY-MUN 2:1 19:00|HUL-TOT 2:0 20:00 2026-12-14'],
        ['MW16','2026-12-19','BRE-NEW 1:4 12:30|BOU-COV 1:1 15:00|LEE-FUL 3:0 15:00|MCI-HUL 2:1 15:00|LIV-TOT 2:1 17:30|BHA-IPS 4:0 14:00 2026-12-20|NFO-EVE 2:1 14:00 2026-12-20|SUN-CRY 2:2 14:00 2026-12-20|ARS-MUN 3:2 16:30 2026-12-20|CHE-AVL 0:2 20:00 2026-12-21'],
        ['MW17','2026-12-26','AVL-LEE 2:0 12:30|EVE-SUN 0:2 15:00|FUL-BHA 0:4 15:00|IPS-BRE 0:0 15:00|TOT-BOU 1:0 15:00|HUL-LIV 1:1 17:30|NEW-MCI 1:2 20:00|COV-CHE 1:3 14:00 2026-12-27|MUN-NFO 2:0 16:30 2026-12-27|CRY-ARS 1:1 19:00 2026-12-27'],
        ['MW18','2026-12-30','HUL-LEE 0:5 19:30 2026-12-29|TOT-BHA 1:1 19:30 2026-12-29|EVE-MCI 0:0 20:15 2026-12-29|COV-BRE 1:3 19:30|CRY-BOU 0:2 19:30|FUL-ARS 1:2 19:30|MUN-SUN 2:0 19:30|NEW-NFO 2:2 19:30|AVL-LIV - 20:15|IPS-CHE 0:4 20:15'],
        ['MW19','2027-01-02','LEE-EVE - 20:00 2027-01-01|BHA-MUN - 12:30|ARS-IPS - 15:00|BRE-CRY - 15:00|LIV-COV - 15:00|NFO-FUL - 15:00|SUN-HUL - 15:00|BOU-AVL - 17:30|CHE-NEW - 14:00 2027-01-03|MCI-TOT - 16:30 2027-01-03'],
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
    ]);

    const llCore = parseCompactRounds([
        ['MD1','2026-08-16','ALA-GET 3:0 17:30 2026-08-15|SEV-RAY 2:1 19:30 2026-08-15|RAC-VIL 2:2 15:00|ESP-LEV 3:0 17:00|DEP-ELC 1:1 19:00 2026-08-17|ATM-MAL 2:0 19:00 2026-08-19|VAL-BET 0:1 19:00 2026-08-25|RMA-RSO 4:1 19:00 2026-08-26|CEL-OSA 1:2 18:30 2026-08-27|BAR-ATH 2:0 19:00 2026-08-27'],
        ['MD2','2026-08-23','RAY-ALA 1:1 19:00 2026-08-20|BET-RSO 1:0 19:00 2026-08-21|ATH-SEV 1:3 15:00 2026-08-22|VAL-CEL 0:0 17:30 2026-08-22|ESP-RMA 1:2 19:30 2026-08-22|ATM-VIL 2:2 15:00|GET-RAC 1:0 17:30|ELC-BAR 0:5 19:30|OSA-LEV 0:0 17:30 2026-08-24|MAL-DEP 1:1 19:30 2026-08-24'],
        ['MD3','2026-08-30','RAC-ELC 3:2 17:00 2026-08-28|ALA-VIL 1:0 19:30 2026-08-28|LEV-BET 5:2 15:00 2026-08-29|RSO-ESP 2:1 17:00 2026-08-29|SEV-ATM 1:3 19:30 2026-08-29|RMA-MAL 4:0 15:00|DEP-VAL 3:1 17:30|CEL-ATH 0:2 19:30|OSA-GET 1:0 17:30 2026-08-31|BAR-RAY 5:2 19:30 2026-08-31'],
        ['MD4','2026-09-06','BET-RMA 1:0 19:00 2026-09-04|ATH-ATM 3:0 14:15 2026-09-05|RAY-RAC 3:2 16:30 2026-09-05|VIL-DEP 2:3 19:00 2026-09-05|VAL-BAR 0:5 14:15|ALA-OSA 5:2 16:30|MAL-LEV 0:0 16:30|ESP-SEV 1:1 19:00|GET-CEL 1:1 17:00 2026-09-07|ELC-RSO 2:3 19:00 2026-09-07'],
        ['MD5','2026-09-13','SEV-VAL 1:0 19:00 2026-09-11|RAC-ALA 2:1 12:00 2026-09-12|OSA-ESP 0:2 14:15 2026-09-12|ATH-ELC 1:1 16:30 2026-09-12|RMA-RAY 4:1 19:00 2026-09-12|CEL-MAL 1:1 12:00|LEV-BAR 2:4 14:15|GET-DEP 1:1 16:30|RSO-ATM 0:3 19:00|VIL-BET 1:2 19:00 2026-09-14'],
        ['MD6','2026-09-16','RSO-CEL 0:0 19:00 2026-09-03|RAY-ESP 2:1 17:00 2026-09-15|ALA-VAL 0:1 17:00 2026-09-15|ELC-RMA 2:3 19:00 2026-09-15|ATM-OSA 4:0 17:00|DEP-SEV 0:1 17:00|BAR-RAC 7:2 19:30|BET-GET 1:0 15:00 2026-09-17|MAL-VIL 1:3 19:30 2026-09-17|LEV-ATH 3:1 18:00 2026-10-21'],
        ['MD7','2026-09-20','ESP-ELC 1:3 19:00 2026-09-18|OSA-RAY 1:1 12:00 2026-09-19|ATH-ALA 0:0 14:15 2026-09-19|CEL-RAC 5:0 16:30 2026-09-19|SEV-BAR 1:3 19:00 2026-09-19|GET-MAL 1:0 12:00|ATM-RMA 2:1 14:15|DEP-BET 1:1 16:30|VIL-LEV 3:1 16:30|VAL-RSO 2:3 19:00'],
        ['MD8','2026-10-11','MAL-ESP 1:1 19:00 2026-10-09|ALA-ATM 1:2 14:15 2026-10-10|BAR-GET 3:0 16:30 2026-10-10|RMA-VIL 1:0 19:00 2026-10-10|ELC-CEL 0:0 12:00|RSO-DEP 3:2 14:15|BET-OSA 5:2 16:30|RAC-VAL 2:2 19:00|LEV-SEV 3:3 19:00 2026-10-12|RAY-ATH 0:5 19:00 2026-12-09'],
        ['MD9','2026-10-18','DEP-LEV 1:1 19:00 2026-10-16|ESP-ATM 0:1 12:00 2026-10-17|VIL-ELC 0:0 14:15 2026-10-17|BET-BAR 2:5 16:30 2026-10-17|VAL-ATH 0:0 19:00 2026-10-17|OSA-RAC 2:0 12:00|CEL-ALA 2:1 14:15|MAL-RSO 2:5 16:30|RMA-SEV 4:1 19:00|GET-RAY 1:1 19:00 2026-10-19'],
        ['MD10','2026-10-25','ALA-MAL 1:1 19:00 2026-10-23|RAY-ELC 0:3 12:00 2026-10-24|RAC-ESP 2:1 14:15 2026-10-24|VAL-VIL 1:2 16:30 2026-10-24|ATM-DEP 1:0 19:00 2026-10-24|ATH-GET 4:0 13:00|CEL-BET 0:0 15:15|RSO-LEV 2:1 17:30|BAR-RMA 1:2 20:00|SEV-OSA 2:0 20:00 2026-10-26'],
        ['MD11','2026-11-01','VIL-ESP 0:1 20:00 2026-10-30|LEV-ATM 0:2 13:00 2026-10-31|RAY-CEL 3:0 15:15 2026-10-31|BET-MAL 2:1 17:30 2026-10-31|BAR-ALA 6:1 20:00 2026-10-31|GET-SEV 3:1 13:00|RAC-RMA 0:3 15:15|ELC-VAL 0:1 17:30|ATH-RSO 2:1 20:00|DEP-OSA 2:1 20:00 2026-11-02'],
        ['MD12','2026-11-08','SEV-ALA 0:0 20:00 2026-11-06|MAL-RAC 1:2 13:00 2026-11-07|ESP-DEP 0:0 15:15 2026-11-07|OSA-ATH 1:1 17:30 2026-11-07|VAL-RMA 0:3 20:00 2026-11-07|ELC-BET 0:2 13:00|RSO-RAY 1:0 15:15|CEL-LEV 0:0 17:30|VIL-GET 2:0 17:30|ATM-BAR 1:2 20:00'],
        ['MD13','2026-11-21','ATH-ESP 0:1 20:00 2026-11-20|ALA-DEP 3:1 13:00|RAY-VAL 0:1 15:15|SEV-BET 1:1 17:30|RMA-CEL 2:1 20:00|BAR-VIL 3:2 13:00 2026-11-22|RAC-RSO 3:2 15:15 2026-11-22|OSA-MAL 1:0 17:30 2026-11-22|GET-ATM 0:3 20:00 2026-11-22|LEV-ELC 1:1 20:00 2026-11-23'],
        ['MD14','2026-11-28','LEV-RAC 1:3 20:00 2026-11-27|BET-RAY 0:1 13:00|MAL-ATH 3:4 15:15|ELC-ATM 2:3 17:30|RMA-ALA 1:2 20:00|VAL-OSA 1:1 13:00 2026-11-29|DEP-BAR 1:5 15:15 2026-11-29|CEL-VIL 1:2 17:30 2026-11-29|RSO-SEV 2:4 20:00 2026-11-29|ESP-GET 0:0 20:00 2026-11-30'],
        ['MD15','2026-12-05','ALA-ESP 2:2 20:00 2026-12-04|RAC-DEP 1:2 13:00|RAY-LEV 2:1 15:15|VIL-RSO 3:1 17:30|BAR-CEL 4:1 20:00|OSA-ELC 2:0 13:00 2026-12-06|ATH-RMA 1:1 15:15 2026-12-06|GET-VAL 0:3 17:30 2026-12-06|ATM-BET 5:6 20:00 2026-12-06|SEV-MAL 6:1 20:00 2026-12-07'],
        ['MD16','2026-12-12','ELC-SEV 0:0 20:00 2026-12-11|LEV-ALA 3:3 13:00|VIL-RAY 2:0 15:15|MAL-BAR 0:6 17:30|BET-RAC 1:1 20:00|ATM-VAL 2:2 13:00 2026-12-13|DEP-ATH 1:1 15:15 2026-12-13|RSO-GET 2:0 17:30 2026-12-13|RMA-OSA 5:0 20:00 2026-12-13|ESP-CEL 1:1 20:00 2026-12-14'],
        ['MD17','2026-12-20','SEV-RAC 4:0 13:00 2026-12-19|VAL-ESP 0:2 15:15 2026-12-19|OSA-VIL 1:3 17:30 2026-12-19|BAR-RSO 3:0 20:00 2026-12-19|RAY-MAL 3:2 13:00|CEL-ATM 0:2 15:15|ALA-ELC 2:0 17:30|GET-LEV 1:0 17:30|DEP-RMA 0:3 20:00|ATH-BET 2:1 20:00 2026-12-21'],
        ['MD18','2027-01-03','RAY-ATM - 13:00 2027-01-02|LEV-VAL - 15:15 2027-01-02|RSO-OSA - 17:30 2027-01-02|ESP-BAR - 20:00 2027-01-02|VIL-SEV - 13:00|RMA-GET - 15:15|CEL-DEP - 16:00|MAL-ELC - 17:30|RAC-ATH - 17:30|BET-ALA - 20:00 2027-01-04'],
        ['MD19','2027-01-10','ELC-GET - 20:00 2027-01-08|ALA-RSO - 16:00|ATH-VIL - 16:00|ATM-RAC - 16:00|DEP-RAY - 16:00|ESP-BET - 16:00|OSA-BAR - 16:00|RMA-LEV - 16:00|SEV-CEL - 16:00|VAL-MAL - 16:00'],
        ['MD20','2027-01-17','ATM-RSO|BET-DEP|CEL-VAL|BAR-ELC|GET-ATH|LEV-ESP|MAL-RMA|RAC-OSA|RAY-SEV|VIL-ALA','16:00'],
        ['MD21','2027-01-24','ALA-BAR|ATH-LEV|DEP-ATM|ELC-RAY|ESP-VIL|GET-OSA|RAC-CEL|RMA-BET|RSO-MAL|VAL-SEV','16:00'],
        ['MD22','2027-01-31','ATM-ESP|BET-ELC|CEL-GET|BAR-VAL|LEV-RSO|MAL-ALA|OSA-DEP|RAY-RMA|SEV-ATH|VIL-RAC','16:00'],
        ['MD23','2027-02-07','RSO-RMA 0:4 18:00 2026-12-02|BAR-ATM 2:1 20:30 2026-12-02|ALA-CEL|ATH-OSA|BET-SEV|DEP-MAL|ELC-LEV|ESP-RAY|GET-VIL|VAL-RAC','16:00'],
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
    ]);

    const saCore = parseCompactRounds([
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
        ['SA14','2026-12-06','BOL-ROM 1:0 19:45 2026-12-04|MON-COM 2:0 14:00 2026-12-05|FRO-INT 4:4 17:00 2026-12-05|NAP-LEC 0:1 19:45 2026-12-05|GEN-TOR 2:2 11:30|LAZ-ATA 2:2 14:00|JUV-UDI 4:0 17:00|MIL-PAR 1:0 19:45|VEN-SAS 2:1 17:30 2026-12-07|FIO-CAG 3:1 19:45 2026-12-07'],
        ['SA15','2026-12-13','UDI-FRO 2:3 19:45 2026-12-11|CAG-VEN 0:0 14:00 2026-12-12|LEC-SAS 0:1 17:00 2026-12-12|COM-BOL 2:1 19:45 2026-12-12|LAZ-ROM 2:1 11:30|INT-TOR 3:3 14:00|PAR-FIO 1:0 17:00|NAP-MIL 1:1 19:45|ATA-GEN 3:0 17:30 2026-12-14|JUV-MON 1:2 19:45 2026-12-14'],
        ['SA16','2026-12-20','FRO-LAZ 2:6 17:30 2026-12-18|LEC-INT 1:5 19:45 2026-12-18|SAS-PAR 4:1 14:00 2026-12-19|MIL-COM 1:1 17:00 2026-12-19|ROM-JUV 0:3 19:45 2026-12-19|FIO-BOL 1:3 11:30|TOR-CAG 1:0 14:00|VEN-MON 1:2 14:00|GEN-UDI 0:2 17:00|ATA-NAP 2:2 19:45'],
        ['SA17','2027-01-02','CAG-GEN - 11:30|FIO-LAZ - 14:00|TOR-VEN - 14:00|ROM-FRO - 17:00|MON-MIL - 19:45|INT-SAS - 11:30 2027-01-03|COM-LEC - 14:00 2027-01-03|UDI-ATA - 14:00 2027-01-03|PAR-NAP - 17:00 2027-01-03|BOL-JUV - 19:45 2027-01-03'],
        ['SA18','2027-01-06','GEN-MON - 17:30 2027-01-05|VEN-ROM - 17:30 2027-01-05|MIL-FIO - 19:45 2027-01-05|JUV-TOR - 11:30|FRO-BOL - 14:00|LEC-PAR - 14:00|ATA-COM - 17:00|LAZ-INT - 19:45|SAS-UDI - 17:30 2027-01-07|NAP-CAG - 19:45 2027-01-07'],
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
    ]);

    const blCore = parseCompactRounds([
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
        ['BL11','2026-11-28','SVW-BMG 3:3 19:30 2026-11-27|PAD-S04 8:1 14:30|KOL-ELV 5:0 14:30|HSV-BAY 0:0 14:30|M05-UNB 2:1 14:30|STU-SGE 2:2 17:30|SCF-RBL 2:2 14:30 2026-11-29|TSG-FCA 0:4 16:30 2026-11-29|DOR-LEV 1:2 18:30 2026-11-29'],
        ['BL12','2026-12-05','BAY-PAD 1:0 19:30 2026-12-04|FCA-KOL 2:0 14:30|LEV-BMG 3:1 14:30|RBL-M05 1:3 14:30|SCF-TSG 1:1 14:30|UNB-HSV 1:2 14:30|SGE-SVW 2:1 17:30|S04-DOR 0:1 14:30 2026-12-06|ELV-STU 5:2 16:30 2026-12-06'],
        ['BL13','2026-12-12','HSV-S04 1:3 19:30 2026-12-11|DOR-FCA 4:2 14:30|KOL-RBL 4:1 14:30|PAD-ELV 1:4 14:30|STU-UNB 2:1 14:30|BMG-SGE 2:2 17:30|M05-SCF 1:4 14:30 2026-12-13|TSG-BAY 3:1 16:30 2026-12-13|SVW-LEV 0:3 18:30 2026-12-13'],
        ['BL14','2026-12-19','BAY-SVW 2:0 19:30 2026-12-18|ELV-HSV 1:1 14:30|FCA-PAD 3:2 14:30|LEV-SGE 4:1 14:30|M05-KOL 2:2 14:30|RBL-DOR 2:0 17:30|SCF-STU 2:1 14:30 2026-12-20|UNB-TSG 1:5 16:30 2026-12-20|S04-BMG 2:1 18:30 2026-12-20'],
        ['BL15','2027-01-09','DOR-M05 - 19:30 2027-01-08|KOL-SCF - 14:30|PAD-RBL - 14:30|SGE-S04 - 14:30|STU-FCA - 14:30|TSG-ELV - 14:30|BMG-BAY - 17:30|SVW-UNB - 14:30 2027-01-10|HSV-LEV - 16:30 2027-01-10'],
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
    ]);

    const uclFixtures = parseCompactRounds([
        ['UCL1','2026-09-09','AEK-LAS 1:0 16:45 2026-09-08|BRU-AVL 2:3 19:00 2026-09-08|POR-MCI 0:2 19:00 2026-09-08|RMA-INT 2:1 19:00 2026-09-08|DOR-VIL 3:2 19:00 2026-09-08|LIL-BET 2:3 19:00 2026-09-08|STU-VIK 3:1 16:45|SCP-GAL 3:1 16:45|BAR-FEY 5:1 19:00|NAP-ARS 0:1 19:00|LIV-ATM 2:1 19:00|PSG-SLO 6:1 19:00|FEN-ROM 1:1 16:45 2026-09-10|PSV-SHK 1:1 16:45 2026-09-10|BAY-BOD 5:0 19:00 2026-09-10|SLA-LEN 2:3 19:00 2026-09-10|COM-RBL 4:1 19:00 2026-09-10|MUN-SAB 4:0 19:00 2026-09-10'],
        ['UCL2','2026-10-13','LEN-SCP 0:2 16:45|SAB-SLA 2:0 16:45|ARS-LIL 3:0 19:00|ATM-MUN 2:0 19:00|INT-BRU 3:4 19:00|GAL-BAR 1:4 19:00|RBL-PSV 1:0 19:00|VIK-BAY 3:3 19:00|VIL-NAP 3:1 19:00|LAS-LIV 3:6 16:45 2026-10-14|FEY-COM 3:2 16:45 2026-10-14|SHK-AEK 3:1 19:00 2026-10-14|BET-POR 3:2 19:00 2026-10-14|ROM-RMA 3:4 19:00 2026-10-14|SLO-STU 0:3 19:00 2026-10-14|AVL-FEN 6:0 19:00 2026-10-14|MCI-PSG 2:4 19:00 2026-10-14|BOD-DOR 1:0 19:00 2026-10-14'],
        ['UCL3','2026-10-20','FEN-SLA 2:2 16:45|SAB-DOR 1:2 16:45|ROM-SLO 4:0 19:00|POR-PSV 0:1 19:00|LIV-VIL 4:3 19:00|MCI-AEK 5:1 19:00|PSG-BAR 4:2 19:00|NAP-BOD 4:3 19:00|STU-ATM 1:1 19:00|COM-MUN 4:1 16:45 2026-10-21|LIL-GAL 2:4 16:45 2026-10-21|AVL-VIK 3:1 19:00 2026-10-21|BRU-LEN 3:0 19:00 2026-10-21|BAY-ARS 2:2 19:00 2026-10-21|INT-SHK 1:0 19:00 2026-10-21|RMA-RBL 4:1 19:00 2026-10-21|BET-FEY 1:0 19:00 2026-10-21|SCP-LAS 2:3 19:00 2026-10-21'],
        ['UCL4','2026-11-03','SHK-SCP 0:1 17:45|GAL-STU 2:0 17:45|ATM-BAY 0:2 20:00|BAR-AVL 3:0 20:00|FEY-INT 0:3 20:00|BOD-LIL 0:0 20:00|LAS-SLO 4:0 20:00|MUN-ROM 3:2 20:00|VIL-PSG 0:6 20:00|AEK-RMA 2:3 17:45 2026-11-04|FEN-LIV 3:2 17:45 2026-11-04|DOR-BET 2:1 20:00 2026-11-04|POR-NAP 4:1 20:00 2026-11-04|PSV-BRU 1:2 20:00 2026-11-04|RBL-MCI 2:3 20:00 2026-11-04|LEN-COM 1:9 20:00 2026-11-04|SLA-ARS 1:2 20:00 2026-11-04|VIK-SAB 4:1 20:00 2026-11-04'],
        ['UCL5','2026-11-24','BOD-LAS 1:0 17:45|GAL-AVL 1:0 17:45|ARS-DOR 1:1 20:00|COM-AEK 1:0 20:00|FEY-POR 0:1 20:00|MCI-NAP 2:2 20:00|RBL-LEN 3:1 20:00|RMA-PSV 5:1 20:00|SLO-BET 0:2 20:00|SAB-BAR 1:4 17:45 2026-11-25|SLA-VIL 0:1 17:45 2026-11-25|ATM-VIK 2:0 20:00 2026-11-25|BRU-LIV 0:3 20:00 2026-11-25|INT-STU 2:0 20:00 2026-11-25|SHK-FEN 0:1 20:00 2026-11-25|LIL-BAY 2:1 20:00 2026-11-25|PSG-ROM 2:2 20:00 2026-11-25|SCP-MUN 2:2 20:00 2026-11-25'],
        ['UCL6','2026-12-08','VIK-FEY 3:2 17:45|VIL-SAB 4:2 17:45|AEK-GAL 3:3 20:00|AVL-PSG 1:1 20:00|BAR-MCI 2:1 20:00|BAY-SLA 3:5 20:00|MUN-RBL 1:1 20:00|NAP-BRU 2:1 20:00|ROM-SCP 0:0 20:00|BET-COM 0:0 17:45 2026-12-09|SLO-SHK 0:3 17:45 2026-12-09|ARS-RMA 2:4 20:00 2026-12-09|DOR-INT 2:1 20:00 2026-12-09|LAS-FEN 2:2 20:00 2026-12-09|LEN-BOD 4:0 20:00 2026-12-09|LIV-POR 1:2 20:00 2026-12-09|PSV-ATM 1:1 20:00 2026-12-09|STU-LIL 0:1 20:00 2026-12-09'],
        ['UCL7','2027-01-19','BOD-ATM - 17:45|GAL-FEY - 17:45|AEK-ROM - 20:00|AVL-DOR - 20:00|INT-LIV - 20:00|POR-SLA - 20:00|LIL-SLO - 20:00|RMA-LAS - 20:00|STU-BRU - 20:00|FEN-VIL - 17:45 2027-01-20|SAB-NAP - 17:45 2027-01-20|COM-PSG - 20:00 2027-01-20|MUN-BAY - 20:00 2027-01-20|RBL-SHK - 20:00 2027-01-20|LEN-MCI - 20:00 2027-01-20|BET-ARS - 20:00 2027-01-20|SCP-BAR - 20:00 2027-01-20|VIK-PSV - 20:00 2027-01-20'],
        ['UCL8','2027-01-27','ARS-SAB - 20:00|ROM-LIL - 20:00|ATM-FEN - 20:00|DOR-AEK - 20:00|BRU-BOD - 20:00|BAY-BET - 20:00|BAR-COM - 20:00|SHK-RMA - 20:00|FEY-RBL - 20:00|LAS-POR - 20:00|LIV-LEN - 20:00|MCI-SCP - 20:00|PSG-GAL - 20:00|PSV-STU - 20:00|SLA-AVL - 20:00|NAP-VIK - 20:00|VIL-MUN - 20:00|SLO-INT - 20:00']
    ]);

    const uelFixtures = parseCompactRounds([
        ['UEL1','2026-09-16','ARA-SPA 1:4 16:45|OMO-CLV 1:0 19:00|MIL-BEN 0:2 19:00|LEV-CLJ 2:0 19:00|HBS-DIN 0:0 19:00|OLY-JAG 2:1 19:00|AND-LYO 1:2 19:00|STU-REN 0:0 19:00|SUN-AZ 1:0 19:00|OFI-TSG 2:0 16:45 2026-09-17|LVS-RBS 0:1 16:45 2026-09-17|BES-MAR 4:1 19:00 2026-09-17|CEL-FER 1:3 19:00 2026-09-17|CRY-LEC 4:0 19:00 2026-09-17|VIK-USG 0:3 19:00 2026-09-17|JUV-NEC 5:0 19:00 2026-09-17|LIL-TOR 1:2 19:00 2026-09-17|RSO-BOU 1:2 19:00 2026-09-17'],
        ['UEL2','2026-10-15','SPA-LIL 1:1 16:45|AZ-HBS 2:1 16:45|RBS-MIL 0:4 16:45|LEC-LEV 0:4 16:45|CLJ-OMO 0:3 16:45|LYO-CRY 3:2 16:45|USG-RSO 1:1 16:45|TOR-SUN 1:2 16:45|BOU-STU 3:0 16:45|FER-VIK 2:1 19:00|DIN-AND 1:0 19:00|JAG-ARA 3:1 19:00|NEC-LVS 1:1 19:00|MAR-OLY 0:1 19:00|CLV-JUV 1:2 19:00|BEN-CEL 4:1 19:00|REN-OFI 2:1 19:00|TSG-BES 2:3 19:00'],
        ['UEL3','2026-10-22','ARA-AZ 0:4 16:45|FER-TOR 4:1 16:45|DIN-NEC 2:4 16:45|JUV-REN 2:2 16:45|LEC-SUN 1:1 16:45|OFI-LEV 0:2 16:45|USG-HBS 4:0 16:45|STU-MAR 1:0 16:45|BOU-MIL 3:0 16:45|BES-CRY 2:2 19:00|CEL-CLV 1:2 19:00|VIK-LVS 1:2 19:00|JAG-AND 0:3 19:00|LIL-RSO 0:6 19:00|CLJ-RBS 2:2 19:00|OLY-SPA 1:0 19:00|OMO-BEN 1:4 19:00|TSG-LYO 3:0 19:00'],
        ['UEL4','2026-11-05','REN-OLY 0:0 15:30 2026-11-04|MIL-FER 0:2 17:45|SPA-BOU 1:3 17:45|CRY-TSG 1:1 17:45|LIL-VIK 0:1 17:45|NEC-OMO 3:1 17:45|LVS-JAG 1:0 17:45|RSO-LYO 1:1 17:45|AND-RBS 2:0 17:45|AZ-JUV 1:2 20:00|LEV-MAR 0:1 20:00|CEL-BES 3:2 20:00|HBS-OFI 0:2 20:00|CLV-USG 1:2 20:00|TOR-ARA 3:2 20:00|STU-CLJ 2:3 20:00|BEN-LEC 3:1 20:00|SUN-DIN 0:2 20:00'],
        ['UEL5','2026-11-26','BES-HBS 2:1 17:45|RBS-ARA 2:0 17:45|VIK-BEN 4:0 17:45|DIN-LEV 0:2 17:45|OLY-MIL 2:4 17:45|MAR-LVS 1:0 17:45|USG-LEC 2:2 17:45|CLV-BOU 1:2 17:45|SPA-AZ 2:4 20:00|CRY-RSO 2:1 20:00|FER-CLJ 0:0 20:00|JUV-OMO 4:1 20:00|NEC-REN 3:1 20:00|OFI-AND 1:3 20:00|LYO-LIL 0:0 20:00|TOR-CEL 1:2 20:00|SUN-JAG 1:1 20:00|TSG-STU 3:1 20:00'],
        ['UEL6','2026-12-10','AND-TSG 1:4 17:45|ARA-NEC 2:3 17:45|AZ-STU 1:0 17:45|CLJ-OLY 1:1 17:45|HBS-JUV 1:5 17:45|JAG-CRY 2:2 17:45|MAR-CLV 1:1 17:45|OMO-CEL 2:3 17:45|REN-DIN 2:1 17:45|BEN-OFI 6:1 20:00|BOU-VIK 2:3 20:00|LEC-FER 2:1 20:00|LEV-BES 4:0 20:00|LVS-LIL 3:3 20:00|LYO-USG 2:2 20:00|MIL-SUN 3:0 20:00|RBS-SPA 1:0 20:00|RSO-TOR 3:2 20:00'],
        ['UEL7','2027-01-21','BES-USG - 17:45|ARA-CLJ - 17:45|FER-JUV - 17:45|JAG-LYO - 17:45|LIL-BOU - 17:45|NEC-BEN - 17:45|OLY-TSG - 17:45|RSO-VIK - 17:45|STU-OFI - 17:45|AZ-DIN - 20:00|LEV-RBS - 20:00|CEL-MAR - 20:00|CRY-SPA - 20:00|HBS-CLV - 20:00|LEC-TOR - 20:00|LVS-MIL - 20:00|AND-SUN - 20:00|REN-OMO - 20:00'],
        ['UEL8','2027-01-28','LYO-LEV - 20:00|BEN-AZ - 20:00|JUV-RSO - 20:00|MIL-ARA - 20:00|MAR-AND - 20:00|TSG-FER - 20:00|VIK-JAG - 20:00|USG-CEL - 20:00|CLJ-NEC - 20:00|BOU-HBS - 20:00|SUN-LVS - 20:00|OMO-BES - 20:00|CLV-LIL - 20:00|OFI-LEC - 20:00|RBS-CRY - 20:00|SPA-REN - 20:00|DIN-STU - 20:00|TOR-OLY - 20:00']
    ]);

    const unlFixtures = parseCompactRounds([
        ['UNL1','2026-09-26','AND-MLT 1:2 16:00 2026-09-24|AUT-ISR 3:1 18:45 2026-09-24|KOS-IRL 1:0 18:45 2026-09-24|LIE-LTU 0:2 18:45 2026-09-24|NED-GER 1:1 18:45 2026-09-24|NOR-DEN 3:2 18:45 2026-09-24|POR-WAL 1:0 18:45 2026-09-24|SRB-GRE 1:2 18:45 2026-09-24|ARM-LVA 2:0 16:00 2026-09-25|GEO-NIR 0:1 16:00 2026-09-25|HUN-UKR 0:1 18:45 2026-09-25|ITA-BEL 0:2 18:45 2026-09-25|MNE-CYP 2:1 18:45 2026-09-25|POL-BIH 0:0 18:45 2026-09-25|SWE-ROU 2:1 18:45 2026-09-25|TUR-FRA 0:1 18:45 2026-09-25|SVN-SCO 0:0 13:00|BUL-LUX 1:2 16:00|FRO-KAZ 1:1 16:00|ISL-EST 1:1 16:00|SMR-FIN 0:7 16:00|ALB-BLR 2:0 18:45|CZE-CRO 1:2 18:45|ENG-ESP 2:3 18:45|MKD-SUI 0:3 18:45|SVK-MDA 2:0 18:45'],
        ['UNL2','2026-09-29','LTU-AZE 1:1 13:00 2026-09-27|AUT-KOS 3:1 16:00 2026-09-27|DEN-WAL 2:0 16:00 2026-09-27|GIB-AND 0:0 16:00 2026-09-27|SRB-NED 1:2 16:00 2026-09-27|GER-GRE 0:1 18:45 2026-09-27|ISR-IRL 0:3 18:45 2026-09-27|NOR-POR 1:2 18:45 2026-09-27|ARM-MNE 2:3 16:00 2026-09-28|GEO-UKR 0:0 16:00 2026-09-28|LVA-CYP 0:0 16:00 2026-09-28|BEL-FRA 0:1 18:45 2026-09-28|NIR-HUN 0:0 18:45 2026-09-28|ROU-BIH 2:4 18:45 2026-09-28|SWE-POL 3:1 18:45 2026-09-28|TUR-ITA 1:4 18:45 2026-09-28|FIN-BLR 0:0 16:00|MDA-FRO 1:1 16:00|BUL-EST 0:0 18:45|CZE-ENG 0:2 18:45|ESP-CRO 4:1 18:45|LUX-ISL 0:3 18:45|SCO-SUI 0:3 18:45|SMR-ALB 0:3 18:45|SVK-KAZ 2:1 18:45|SVN-MKD 2:0 18:45'],
        ['UNL3','2026-10-02','AZE-LIE 0:0 16:00 2026-10-01|DEN-POR 2:4 18:45 2026-10-01|GER-SRB 2:0 18:45 2026-10-01|GRE-NED 2:2 18:45 2026-10-01|IRL-AUT 2:2 18:45 2026-10-01|ISR-KOS 0:0 18:45 2026-10-01|MLT-GIB 1:1 18:45 2026-10-01|WAL-NOR 2:1 18:45 2026-10-01|KAZ-MDA 1:2 14:00|CYP-ARM 2:0 16:00|LVA-MNE 1:2 16:00|BEL-TUR 3:0 18:45|BIH-SWE 1:1 18:45|FRA-ITA 1:1 18:45|FRO-SVK 1:1 18:45|HUN-GEO 1:0 18:45|POL-ROU 6:0 18:45|UKR-NIR 0:3 18:45|FIN-ALB 2:1 13:00 2026-10-03|BLR-SMR 4:0 16:00 2026-10-03|CRO-ENG 0:7 16:00 2026-10-03|EST-LUX 1:0 16:00 2026-10-03|ISL-BUL 3:0 16:00 2026-10-03|ESP-CZE 3:1 18:45 2026-10-03|MKD-SCO 0:2 18:45 2026-10-03|SUI-SVN 2:1 18:45 2026-10-03'],
        ['UNL4','2026-10-06','AZE-LTU 1:0 13:00 2026-10-04|KOS-AUT 1:1 16:00 2026-10-04|MLT-AND 1:0 16:00 2026-10-04|GRE-GER 0:0 18:45 2026-10-04|IRL-ISR 1:1 18:45 2026-10-04|NED-SRB 2:1 18:45 2026-10-04|POR-NOR 2:1 18:45 2026-10-04|WAL-DEN 0:1 18:45 2026-10-04|CYP-LVA 2:1 16:00 2026-10-05|BIH-POL 1:0 18:45 2026-10-05|FRA-BEL 4:1 18:45 2026-10-05|ITA-TUR 3:1 18:45 2026-10-05|MNE-ARM 0:0 18:45 2026-10-05|NIR-GEO 0:0 18:45 2026-10-05|ROU-SWE 0:1 18:45 2026-10-05|UKR-HUN 1:2 18:45 2026-10-05|KAZ-FRO 2:2 14:00|ALB-SMR 2:1 18:45|BLR-FIN 1:0 18:45|CRO-ESP 1:2 18:45|ENG-CZE 3:0 18:45|EST-ISL 0:0 18:45|LUX-BUL 0:2 18:45|MDA-SVK 0:4 18:45|SCO-SVN 1:2 18:45|SUI-MKD 3:0 18:45'],
        ['UNL5','2026-11-13','ARM-CYP 1:1 17:00 2026-11-12|TUR-BEL 1:2 17:00 2026-11-12|ALB-FIN 2:0 19:45 2026-11-12|CZE-ESP 0:2 19:45 2026-11-12|ENG-CRO 2:1 19:45 2026-11-12|ITA-FRA 3:1 19:45 2026-11-12|MNE-LVA 2:1 19:45 2026-11-12|SMR-BLR 0:2 19:45 2026-11-12|MDA-KAZ 2:1 17:00|AND-GIB 2:0 19:45|BUL-ISL 0:5 19:45|LIE-AZE 0:1 19:45|LUX-EST 0:1 19:45|NED-GRE 7:0 19:45|SCO-MKD 2:1 19:45|SRB-GER 1:3 19:45|SVK-FRO 2:2 19:45|SVN-SUI 0:0 19:45|KOS-ISR 0:0 14:00 2026-11-14|GEO-HUN 0:2 17:00 2026-11-14|NOR-WAL 3:1 17:00 2026-11-14|AUT-IRL 1:0 19:45 2026-11-14|NIR-UKR 1:0 19:45 2026-11-14|POR-DEN 1:4 19:45 2026-11-14|ROU-POL 2:1 19:45 2026-11-14|SWE-BIH 3:2 19:45 2026-11-14'],
        ['UNL6','2026-11-16','CYP-MNE 1:4 14:00 2026-11-15|LVA-ARM 0:0 14:00 2026-11-15|BLR-ALB 0:2 17:00 2026-11-15|FIN-SMR 7:2 17:00 2026-11-15|BEL-ITA 4:1 19:45 2026-11-15|CRO-CZE 2:1 19:45 2026-11-15|ESP-ENG 2:3 19:45 2026-11-15|FRA-TUR 2:1 19:45 2026-11-15|FRO-MDA 1:0 15:00|KAZ-SVK 2:2 15:00|EST-BUL 2:1 17:00|ISL-LUX 3:0 17:00|LTU-LIE 2:1 17:00|GER-NED 5:0 19:45|GIB-MLT 1:1 19:45|GRE-SRB 1:0 19:45|MKD-SVN 0:3 19:45|SUI-SCO 4:0 19:45|BIH-ROU 2:1 19:45 2026-11-17|DEN-NOR 2:3 19:45 2026-11-17|HUN-NIR 1:1 19:45 2026-11-17|IRL-KOS 3:0 19:45 2026-11-17|ISR-AUT 1:1 19:45 2026-11-17|POL-SWE 1:1 19:45 2026-11-17|UKR-GEO 1:0 19:45 2026-11-17|WAL-POR 2:3 19:45 2026-11-17'],
        ['UNL7','2027-03-25','CYP-MKD - 17:00|BEL-GER - 19:45|BIH-DEN - 19:45|BLR-ISR - 19:45|ESP-FRA - 19:45|HUN-SRB - 19:45|FRO-GEO - 14:00 2027-03-27|EST-ROU - 17:00 2027-03-27|NOR-ENG - 17:00 2027-03-27|IRL-CRO - 19:45 2027-03-27|NED-POR - 19:45 2027-03-27|SVN-WAL - 19:45 2027-03-27'],
        ['UNL8','2027-03-28','MKD-CYP - 13:00|SRB-HUN - 16:00|DEN-BIH - 18:45|FRA-ESP - 18:45|GER-BEL - 18:45|ISR-BLR - 18:45|GEO-FRO - 16:00 2027-03-30|CRO-IRL - 18:45 2027-03-30|ENG-NOR - 18:45 2027-03-30|POR-NED - 18:45 2027-03-30|ROU-EST - 18:45 2027-03-30|WAL-SVN - 18:45 2027-03-30']
    ]);

    const seedFixtures = {
        PL: buildRemainingRounds(Object.keys(seedTeams.PL), plCore, 'MW', 38, '2026-08-22'),
        LALIGA: buildRemainingRounds(Object.keys(seedTeams.LALIGA), llCore, 'MD', 38, '2026-08-16'),
        SERIEA: buildRemainingRounds(Object.keys(seedTeams.SERIEA), saCore, 'SA', 38, '2026-08-23'),
        BUNDESLIGA: buildRemainingRounds(Object.keys(seedTeams.BUNDESLIGA), blCore, 'BL', 34, '2026-08-29'),
        UCL: uclFixtures,
        UEL: uelFixtures,
        UNL: unlFixtures
    };

    // Static DraftKings odds snapshot (Dec 31, 2026) so Fair vs Bookmaker comparison & 👍 value picks work out-of-the-box with 0 API calls.
    // Format: [homeDec, drawDec, awayDec, homeAm, drawAm, awayAm, overUnder?, overDec?, underDec?] — automatically refreshed when Sync Live ESPN runs.
    const SEED_DRAFTKINGS_ODDS = {
        "PL:MW19:LEE-EVE": [1.8,3.65,4.6,"-125","+265","+360",2.5,2.05,1.769],
        "PL:MW19:BHA-MUN": [1.769,4.2,4.1,"-130","+320","+310",3.5,2.25,1.645],
        "PL:MW19:ARS-IPS": [1.2,7.5,13,"-500","+650","+1200",3.5,2.15,1.69],
        "PL:MW19:BRE-CRY": [1.625,4.3,4.9,"-160","+330","+390",3.5,2.4,1.571],
        "PL:MW19:LIV-COV": [1.263,6.5,9.5,"-380","+550","+850",3.5,1.87,1.909],
        "PL:MW19:NFO-FUL": [1.952,3.5,4.1,"-105","+250","+310",2.5,2.05,1.769],
        "PL:MW19:SUN-HUL": [2.05,3.3,3.95,"+105","+230","+295",2.5,2.25,1.667],
        "PL:MW19:BOU-AVL": [2.3,3.7,2.9,"+130","+270","+190",2.5,1.625,2.3],
        "PL:MW19:CHE-NEW": [1.769,4.1,4,"-130","+310","+300",2.5,1.556,2.4],
        "PL:MW19:MCI-TOT": [1.667,4.2,4.4,"-150","+320","+340",2.5,1.556,2.4],
        "LALIGA:MD18:BET-ALA": [1.667,4.1,4.6,"-150","+310","+360",2.5,1.606,2.25],
        "LALIGA:MD18:ESP-BAR": [14,8,1.167,"+1300","+700","-600",3.5,1.741,2.1],
        "LALIGA:MD18:LEV-VAL": [2.6,3.35,2.75,"+160","+235","+175",2.5,1.952,1.87],
        "LALIGA:MD18:MAL-ELC": [2.5,3.55,2.65,"+150","+255","+165",2.5,1.714,2.1],
        "LALIGA:MD18:RAC-ATH": [4.2,4.2,1.714,"+320","+320","-140",3.5,2.1,1.714],
        "LALIGA:MD18:RAY-ATM": [4.8,4,1.69,"+380","+300","-145",2.5,1.714,2.1],
        "LALIGA:MD18:RMA-GET": [1.083,11,21,"-1200","+1000","+2000",3.5,1.8,1.952],
        "LALIGA:MD18:RSO-OSA": [1.645,4.2,4.9,"-155","+320","+390",2.5,1.625,2.3],
        "LALIGA:MD18:VIL-SEV": [1.909,3.8,3.65,"-110","+280","+265",2.5,1.606,2.3],
        "LALIGA:MD19:ELC-GET": [2.4,3.1,3,"+140","+210","+200",2.5,2.25,1.588],
        "SERIEA:SA17:CAG-GEN": [2.65,2.9,2.75,"+165","+190","+175",2.5,2.45,1.541],
        "SERIEA:SA17:TOR-VEN": [2.2,3.15,3.2,"+120","+215","+220",2.5,2,1.8],
        "SERIEA:SA17:FIO-LAZ": [3.25,3.7,2,"+225","+270","+100",2.5,1.588,2.35],
        "SERIEA:SA17:ROM-FRO": [1.435,5.25,5.25,"-230","+425","+425",4.5,2.25,1.645],
        "SERIEA:SA17:MON-MIL": [4.5,3.75,1.69,"+350","+275","-145",2.5,1.741,2.05],
        "SERIEA:SA17:INT-SAS": [1.211,6.5,9,"-475","+550","+800",3.5,1.8,1.952],
        "SERIEA:SA17:COM-LEC": [1.25,5.75,9,"-400","+475","+800",3.5,2.2,1.625],
        "SERIEA:SA17:UDI-ATA": [3.2,3.5,2,"+220","+250","+100",2.5,1.625,2.2],
        "SERIEA:SA17:PAR-NAP": [7,4.6,1.377,"+600","+360","-265",2.5,1.625,2.2],
        "SERIEA:SA17:BOL-JUV": [3.7,3.2,1.952,"+270","+220","-105",2.5,2.1,1.69],
        "SERIEA:SA18:GEN-MON": [2.3,3.15,2.9,"+130","+215","+190",2.5,2.05,1.714],
        "SERIEA:SA18:VEN-ROM": [5.5,4.4,1.465,"+450","+340","-215",2.5,1.556,2.35],
        "SERIEA:SA18:MIL-FIO": [1.741,3.8,3.95,"-135","+280","+295",2.5,1.714,2.05],
        "SERIEA:SA18:JUV-TOR": [1.455,4.2,6,"-220","+320","+500",2.5,1.833,1.909],
        "SERIEA:SA18:FRO-BOL": [2.25,3.65,2.65,"+125","+265","+165",3.5,2.2,1.625],
        "SERIEA:SA18:LEC-PAR": [1.952,3.25,3.65,"-105","+225","+265",2.5,2,1.769],
        "SERIEA:SA18:ATA-COM": [3,3.6,2.05,"+200","+260","+105",3.5,2.1,1.69],
        "SERIEA:SA18:LAZ-INT": [2.6,3.65,2.3,"+160","+265","+130",3.5,2.3,1.571],
        "SERIEA:SA18:SAS-UDI": [2.2,3.3,2.95,"+120","+230","+195",2.5,1.87,1.87],
        "SERIEA:SA18:NAP-CAG": [1.37,4.6,7,"-270","+360","+600",2.5,1.69,2.1],
        "BUNDESLIGA:BL15:DOR-M05": [1.625,4,4.1,"-160","+300","+310",3.5,2.2,1.588],
        "LALIGA:MD18:CEL-DEP": [1.909,3.5,4,"-110","+250","+300"]
    };

    function applySeedDraftKingsOdds(lk, fixtures) {
        let applied = 0;
        (fixtures || []).forEach(f => {
            if (f.espnOdds && f.espnOdds.homeDec) return;
            const row = SEED_DRAFTKINGS_ODDS[`${lk}:${f.round}:${f.homeCode}-${f.awayCode}`];
            if (!row) return;
            const obj = {
                provider: 'DraftKings',
                homeDec: row[0],
                drawDec: row[1],
                awayDec: row[2],
                homeAm: row[3] || '',
                drawAm: row[4] || '',
                awayAm: row[5] || '',
                updatedAt: '2026-12-30T22:12:00Z'
            };
            if (row.length >= 9) {
                obj.overUnder = row[6];
                obj.overDec = row[7];
                obj.underDec = row[8];
            }
            f.espnOdds = obj;
            applied++;
        });
        return applied;
    }

    /* =========================================================================
     * 3. AUTHORITATIVE FootballDB & ESPN INGESTION LAYER
     * ========================================================================= */
    const FootballDB = {
        DB_VERSION: 'v79',
        STORAGE_KEY: 'football_predictor_db_v79',
        FLAGGED_STORAGE_KEY: 'football_predictor_flagged_v1',
        FLAGGED_EXPIRE_AFTER_FT_MS: 15 * 60 * 1000,
        FORM_CACHE_TTL_MS: 12 * 3600 * 1000,
        AUTO_CHECK_TTL_MS: 5 * 60 * 1000,
        _autoCheckCache: {},
        _flaggedRecords: [],
        SOURCE: 'external',
        state: { version: 'v79', leagues: {} },

        makeCrestSvg: makeSvgCrest,

        getLeagueMeta(lk) {
            const c = cfgs[lk] || cfgs.PL;
            return {
                muLeague: c.muLeague || 1.38,
                shrinkageK: c.shrinkageK || 10,
                phaseType: c.phaseType || 'LEAGUE',
                assocCoeff: c.assocCoeff || 85.0
            };
        },

        buildStandingsSnapshot(teamsObj, phaseType = 'LEAGUE', lk = 'PL') {
            const meta = this.getLeagueMeta(lk);
            const isSwissUefa = (lk === 'UCL' || lk === 'UEL');
            const entries = Object.keys(teamsObj || {}).map(code => {
                const t = teamsObj[code];
                const played = Math.max(0, Number(t.played || 0));
                const pts = Number(t.pts || 0), gf = Number(t.gf || 0), ga = Number(t.ga || 0);
                return { code, ...t, played, pts, gf, ga, gd: gf - ga, ppg: played > 0 ? pts / played : 1.0 };
            });
            if (phaseType === 'GROUP_STAGE') {
                entries.sort((a, b) => (a.groupOrder || 99) - (b.groupOrder || 99) || b.pts - a.pts || (a.groupRank || 99) - (b.groupRank || 99) || b.gd - a.gd || b.gf - a.gf);
                const gPos = {};
                entries.forEach(e => {
                    gPos[e.group] = (gPos[e.group] || 0) + 1;
                    e.rank = e.groupRank = gPos[e.group];
                    const str = Math.round(Math.min(95, Math.max(15, 25 + e.ppg * 22 + e.gd * 1.1)));
                    const w = e.played / (e.played + meta.shrinkageK);
                    const cal = Number(((1 - w) * (e.uefaPowerRating ?? 55) + w * str).toFixed(1));
                    e.strengthIndex = str;
                    e.calibratedRating = cal;
                    if (teamsObj[e.code]) {
                        teamsObj[e.code].rank = e.rank;
                        teamsObj[e.code].groupRank = e.rank;
                        teamsObj[e.code].strengthIndex = str;
                        teamsObj[e.code].calibratedRating = cal;
                    }
                });
            } else {
                entries.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || (a.espnRank || 99) - (b.espnRank || 99));
                const n = Math.max(1, entries.length);
                entries.forEach((e, idx) => {
                    e.rank = idx + 1;
                    const str = Math.round(Math.min(99, Math.max(10, ((n - idx) / n) * 70 + Math.min(30, (e.ppg / 3) * 30))));
                    const prior = Number(e.uefaPowerRating ?? 65);
                    // Drop noisy Swiss-table rank in UCL/UEL so UEFA priors stay properly calibrated
                    const cal = isSwissUefa ? Number(prior.toFixed(1)) : str;
                    e.strengthIndex = str;
                    e.calibratedRating = cal;
                    if (teamsObj[e.code]) {
                        teamsObj[e.code].rank = e.rank;
                        teamsObj[e.code].strengthIndex = str;
                        teamsObj[e.code].calibratedRating = cal;
                    }
                });
            }
            return entries;
        },

        resolveCurrentRoundFromFixtures(lk, fixtures) {
            const cfg = cfgs[lk] || cfgs.PL;
            const byRound = new Map();
            (fixtures || []).forEach(f => {
                if (!byRound.has(f.round)) byRound.set(f.round, []);
                byRound.get(f.round).push(f);
            });
            const entries = Array.from(byRound.entries()).map(([roundCode, items]) => {
                const num = parseInt(String(roundCode).replace(/\D/g, ''), 10) || 0;
                const liveCount = items.filter(f => f.isLive).length;
                const doneCount = items.filter(f => f.status === 'FT').length;
                const times = items.map(f => f.utcIso ? new Date(f.utcIso).getTime() : NaN).filter(ms => !isNaN(ms)).sort((a, b) => a - b);
                const medianMs = times.length ? times[Math.floor(times.length / 2)] : NaN;
                // Count normal (non-postponed/rescheduled) unfinished matches still within this round's ±5d calendar window
                const normalRemaining = items.filter(f => {
                    if (f.status === 'FT') return false;
                    const st = String(f.status || '').toUpperCase();
                    if (st === 'RESCHED' || st === 'PPD' || st === 'POSTPONED' || st === 'SUSP') return false;
                    const fMs = f.utcIso ? new Date(f.utcIso).getTime() : NaN;
                    if (!isNaN(fMs) && !isNaN(medianMs) && Math.abs(fMs - medianMs) > 5 * 86400000) return false;
                    return true;
                });
                const hasNormalRemaining = normalRemaining.length > 0;
                const isMajorityDone = items.length > 0 && doneCount >= Math.ceil(items.length * 0.6);
                return { roundCode, num, liveCount, doneCount, medianMs, hasNormalRemaining, isMajorityDone };
            }).sort((a, b) => a.num - b.num);
            if (!entries.length) return cfg.activeRound;
            const nowMs = Date.now();
            const live = entries.find(r => r.liveCount > 0);
            if (live) return live.roundCode;
            // Stay on an in-progress round while normal calendar matches (e.g. Thu/Mon night) are still pending within ±4d
            const inProg = entries.find(r => r.doneCount > 0 && r.hasNormalRemaining && !isNaN(r.medianMs) && Math.abs(r.medianMs - nowMs) <= 4 * 86400000);
            if (inProg) return inProg.roundCode;
            const upcoming = entries.find(r => !r.isMajorityDone && (isNaN(r.medianMs) || r.medianMs >= nowMs - 36 * 3600000));
            if (upcoming) return upcoming.roundCode;
            const notDone = entries.filter(r => !r.isMajorityDone);
            if (notDone.length) return notDone[0].roundCode;
            return entries[entries.length - 1].roundCode;
        },

        buildSeedLeague(lk) {
            const cfg = cfgs[lk];
            const tCopy = JSON.parse(JSON.stringify(seedTeams[lk]));
            const fCopy = JSON.parse(JSON.stringify(seedFixtures[lk]));
            // Apply idempotent Empirical Bayes xG/xGA blend anchored to immutable baseXg/baseXga so cold-start stats match live sync identically
            const kShrink = Number(cfg.shrinkageK || 10);
            Object.values(tCopy).forEach(t => {
                const baseXg = Number(t.baseXg ?? t.xg ?? cfg.muLeague ?? 1.38);
                const baseXga = Number(t.baseXga ?? t.xga ?? cfg.muLeague ?? 1.38);
                t.baseXg = baseXg;
                t.baseXga = baseXga;
                if (t.played > 0 && Number.isFinite(t.gf) && Number.isFinite(t.ga)) {
                    t.xg = Number(Math.min(3.8, Math.max(0.45, (baseXg * kShrink + t.gf) / (kShrink + t.played))).toFixed(2));
                    t.xga = Number(Math.min(3.5, Math.max(0.45, (baseXga * kShrink + t.ga) / (kShrink + t.played))).toFixed(2));
                    t.shots = Math.max(8, Math.round(t.xg * 8.2));
                    t.sot = Math.max(3, Math.round(t.xg * 3.1));
                    t.bigChances = Math.max(1, Math.round(t.xg * 1.5));
                    t.poss = Math.min(68, Math.max(40, Math.round(47 + (t.xg - t.xga) * 9)));
                }
            });
            applySeedDraftKingsOdds(lk, fCopy);
            const lg = {
                teams: tCopy,
                fixtures: fCopy,
                standings: this.buildStandingsSnapshot(tCopy, cfg.phaseType, lk),
                muLeague: cfg.muLeague,
                activeRound: this.resolveCurrentRoundFromFixtures(lk, fCopy),
                lastSyncedAt: null
            };
            // Populate accurate league 5-match form + hover tooltips directly from finished seed fixtures (0 API calls)
            this.refreshFormsFromFixtures(lk, lg);
            return lg;
        },

        save() {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
                }
            } catch (e) {}
        },

        init() {
            try {
                if (typeof localStorage !== 'undefined') {
                    const raw = localStorage.getItem(this.STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (parsed && parsed.version === this.DB_VERSION && parsed.leagues) {
                            let repaired = false;
                            Object.keys(cfgs).forEach(lk => {
                                const lg = parsed.leagues[lk];
                                if (!lg || !lg.teams || !Array.isArray(lg.fixtures)) {
                                    parsed.leagues[lk] = this.buildSeedLeague(lk);
                                    repaired = true;
                                } else {
                                    if (applySeedDraftKingsOdds(lk, lg.fixtures) > 0) repaired = true;
                                    lg.standings = this.buildStandingsSnapshot(lg.teams, cfgs[lk].phaseType, lk);
                                    lg.activeRound = this.resolveCurrentRoundFromFixtures(lk, lg.fixtures);
                                }
                            });
                            this.state = parsed;
                            if (repaired) this.save();
                            this._loadFlaggedRecords();
                            return;
                        }
                    }
                    // Seamless migration from v78: upgrade to Dec 31 verified FT seed & standings while carrying over any user-synced future DraftKings odds
                    const prevV78Raw = localStorage.getItem('football_predictor_db_v78');
                    if (prevV78Raw) {
                        const prev = JSON.parse(prevV78Raw);
                        const migratedLeagues = {};
                        Object.keys(cfgs).forEach(lk => {
                            const freshLg = this.buildSeedLeague(lk);
                            const prevLg = prev?.leagues?.[lk];
                            if (prevLg && Array.isArray(prevLg.fixtures)) {
                                const prevOddsByKey = new Map();
                                prevLg.fixtures.forEach(pf => {
                                    if (pf.espnOdds?.homeDec) prevOddsByKey.set(`${pf.round}:${pf.homeCode}-${pf.awayCode}`, pf.espnOdds);
                                });
                                freshLg.fixtures.forEach(ff => {
                                    if (ff.status !== 'FT' && !ff.espnOdds?.homeDec) {
                                        const carried = prevOddsByKey.get(`${ff.round}:${ff.homeCode}-${ff.awayCode}`);
                                        if (carried) ff.espnOdds = carried;
                                    }
                                });
                            }
                            migratedLeagues[lk] = freshLg;
                        });
                        this.state = { version: this.DB_VERSION, leagues: migratedLeagues };
                        this.save();
                        this._loadFlaggedRecords();
                        return;
                    }
                }
            } catch (e) {}

            const leagues = {};
            Object.keys(cfgs).forEach(lk => {
                leagues[lk] = this.buildSeedLeague(lk);
            });
            this.state = { version: this.DB_VERSION, leagues };
            this.save();
            this._loadFlaggedRecords();
        },

        resetToSeed() {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.removeItem(this.STORAGE_KEY);
                    localStorage.removeItem('football_predictor_db_v77');
                }
            } catch (e) {}
            const leagues = {};
            Object.keys(cfgs).forEach(lk => {
                leagues[lk] = this.buildSeedLeague(lk);
            });
            this.state = { version: this.DB_VERSION, leagues };
            this.save();
        },

        getLeague(lk) {
            if (!this.state || !this.state.leagues || !this.state.leagues[lk]) {
                if (cfgs[lk]) this.init();
            }
            return this.state.leagues[lk] || null;
        },

        getRoundFixtures(lk, rc) {
            return (this.getLeague(lk)?.fixtures || [])
                .filter(f => f.round === rc)
                .sort((a, b) => {
                    const ta = a.utcIso ? Date.parse(a.utcIso) : Number.POSITIVE_INFINITY;
                    const tb = b.utcIso ? Date.parse(b.utcIso) : Number.POSITIVE_INFINITY;
                    const na = Number.isNaN(ta) ? Number.POSITIVE_INFINITY : ta;
                    const nb = Number.isNaN(tb) ? Number.POSITIVE_INFINITY : tb;
                    if (na !== nb) return na - nb;
                    const hCmp = String(a.homeCode || '').localeCompare(String(b.homeCode || ''));
                    if (hCmp !== 0) return hCmp;
                    return String(a.awayCode || '').localeCompare(String(b.awayCode || ''));
                });
        },

        refreshFormsFromFixtures(leagueKey, lg, extraMatchesByTeam = null) {
            if (!lg || !lg.teams || !Array.isArray(lg.fixtures)) return 0;
            const byTeam = new Map();
            Object.keys(lg.teams).forEach(code => byTeam.set(code, []));

            lg.fixtures.forEach(f => {
                if (f.status !== 'FT' || f.hScore === undefined || f.aScore === undefined) return;
                const ts = f.utcIso ? new Date(f.utcIso).getTime() : 0;
                const hTeam = lg.teams[f.homeCode];
                const aTeam = lg.teams[f.awayCode];
                if (hTeam && byTeam.has(f.homeCode)) {
                    const res = f.hScore > f.aScore ? 'W' : (f.hScore < f.aScore ? 'L' : 'D');
                    byTeam.get(f.homeCode).push({
                        ts,
                        res,
                        detail: `${f.round}: ${res} ${f.hScore}-${f.aScore} vs ${aTeam?.short || f.awayCode} (H)`
                    });
                }
                if (aTeam && byTeam.has(f.awayCode)) {
                    const res = f.aScore > f.hScore ? 'W' : (f.aScore < f.hScore ? 'L' : 'D');
                    byTeam.get(f.awayCode).push({
                        ts,
                        res,
                        detail: `${f.round}: ${res} ${f.aScore}-${f.hScore} @ ${hTeam?.short || f.homeCode} (A)`
                    });
                }
            });

            if (extraMatchesByTeam instanceof Map) {
                extraMatchesByTeam.forEach((items, code) => {
                    if (!byTeam.has(code) || !Array.isArray(items)) return;
                    const list = byTeam.get(code);
                    items.forEach(m => {
                        const isDup = list.some(e => Math.abs((e.ts || 0) - (m.ts || 0)) <= 36 * 3600000);
                        if (!isDup) list.push(m);
                    });
                });
            }

            let updated = 0;
            byTeam.forEach((matches, code) => {
                if (matches.length < 5) return;
                matches.sort((a, b) => (a.ts || 0) - (b.ts || 0));
                const last5 = matches.slice(-5);
                const latestTs = last5[last5.length - 1]?.ts || 0;
                const prev = lg.teams[code];
                if (!prev) return;
                // Keep richer League+Cup form if it was already synced more recently than the latest league fixture
                if (!extraMatchesByTeam && prev.formSyncedAt && Array.isArray(prev.formDetails) && prev.formDetails.length === 5 && prev.formSyncedAt >= latestTs) {
                    return;
                }
                const newForm = last5.map(m => m.res);
                const newDetails = last5.map(m => m.detail);
                const changed = prev.form?.join('') !== newForm.join('') || !Array.isArray(prev.formDetails) || prev.formDetails.join('|') !== newDetails.join('|');
                prev.form = newForm;
                prev.formDetails = newDetails;
                if (changed) updated++;
            });
            return updated;
        },

        async syncFromESPN(leagueKey, _forceRefresh = true, options = {}) {
            const cfg = cfgs[leagueKey];
            const lg = this.getLeague(leagueKey);
            if (!cfg || !lg) return { error: 'Unknown league' };

            const targetTeams = lg.teams;
            const onProgress = typeof options.onProgress === 'function' ? options.onProgress : () => {};
            const includeForms = options.includeForms !== false;
            const focusTeamCodes = Array.isArray(options.focusTeamCodes)
                ? Array.from(new Set(options.focusTeamCodes.filter(c => c && targetTeams[c])))
                : [];

            const now = new Date();
            const nowMs = now.getTime();
            const formTtl = this.FORM_CACHE_TTL_MS || (12 * 3600 * 1000);

            const idToCode = {};
            const exactAbbrToCode = {};
            const teamMeta = [];
            const healedIds = new Set();

            Object.keys(targetTeams).forEach(c => {
                const t = targetTeams[c];
                if (t.espnId) idToCode[String(t.espnId)] = c;
                exactAbbrToCode[c.toUpperCase()] = c;
                if (t.short) exactAbbrToCode[String(t.short).toUpperCase()] = c;
                const kws = Array.from(new Set([
                    normalizeClubName(t.name),
                    ...(EXTRA_NAME_ALIASES[`${leagueKey}:${c}`] || []).map(normalizeClubName)
                ].filter(Boolean)));
                teamMeta.push({ code: c, keywords: kws });
            });

            const matchByName = (tObj) => {
                const cands = [tObj?.displayName, tObj?.shortDisplayName, tObj?.name, tObj?.location]
                    .map(normalizeClubName)
                    .filter(s => s && s.length >= 2);
                for (const cand of cands) {
                    const hits = teamMeta.filter(m => m.keywords.includes(cand));
                    if (hits.length === 1) return hits[0].code;
                }
                for (const cand of cands) {
                    if (cand.length < 4) continue;
                    const hits = teamMeta.filter(m => m.keywords.some(kw => kw.length >= 4 && (cand.includes(kw) || kw.includes(cand))));
                    if (hits.length === 1) return hits[0].code;
                }
                return null;
            };

            const resolveTeamCode = (tObj) => {
                if (!tObj) return null;
                const numId = (tObj.id !== undefined && tObj.id !== null && /^\d+$/.test(String(tObj.id))) ? Number(tObj.id) : null;
                const idHit = (numId !== null && idToCode[String(numId)]) ? idToCode[String(numId)] : null;
                const nameHit = matchByName(tObj);
                let resolved = nameHit || idHit || null;
                if (!resolved) {
                    const raw = String(tObj.abbreviation || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                    const ambigUel = (leagueKey === 'UEL' && (raw === 'LEV' || raw === 'CEL' || raw === 'LIL'));
                    if (raw && !ambigUel) {
                        resolved = exactAbbrToCode[raw] || (SAFE_ABBR_ALIASES[raw] && targetTeams[SAFE_ABBR_ALIASES[raw]] ? SAFE_ABBR_ALIASES[raw] : null);
                    }
                }
                if (resolved && numId !== null && targetTeams[resolved] && Number(targetTeams[resolved].espnId) !== numId) {
                    targetTeams[resolved].espnId = numId;
                    targetTeams[resolved].espnIdHealed = true;
                    idToCode[String(numId)] = resolved;
                    healedIds.add(resolved);
                }
                return resolved;
            };

            let apiCalls = 0;
            let standingsUpdated = false;
            let scoresUpdated = 0;
            let oddsUpdated = 0;
            let harvestedCount = 0;
            let formsUpdated = 0;

            try {
                // 1. Fetch Live Standings & Current Scoreboard (2 calls total; skip already-finished dates)
                onProgress(`Syncing ${cfg.name} standings & live scoreboard...`);
                const fmtYmd = (d) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
                const minWinMs = nowMs - 14 * 86400000;
                const maxWinMs = nowMs + 2 * 86400000;

                const standingsUrl = `https://site.api.espn.com/apis/v2/sports/soccer/${cfg.espnSlug}/standings`;
                const defaultSbUrl = `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard`;

                const fetchJson = (u) => {
                    apiCalls++;
                    return fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
                };

                const runBatched = async (items, batchSize, worker) => {
                    const results = [];
                    for (let i = 0; i < items.length; i += batchSize) {
                        const slice = items.slice(i, i + batchSize);
                        const chunk = await Promise.all(slice.map(worker));
                        results.push(...chunk);
                    }
                    return results;
                };

                // Track previous played counts so we detect which clubs actually played a new match
                const prevPlayedByCode = {};
                Object.keys(targetTeams).forEach(c => { prevPlayedByCode[c] = Number(targetTeams[c].played || 0); });

                const [stRes, defaultSb] = await Promise.all([
                    fetchJson(standingsUrl),
                    fetchJson(defaultSbUrl)
                ]);

                // 2. Apply Standings Snapshot FIRST (also auto-heals drifted ESPN Team IDs & recalibrates xG/xGA)
                const clubsWithNewPlayed = new Set();
                const kShrink = Number(cfg.shrinkageK || 10);
                const procStandings = (entries) => {
                    (entries || []).forEach(ent => {
                        const code = resolveTeamCode(ent.team);
                        if (!code || !targetTeams[code]) return;
                        const t = targetTeams[code];
                        const sm = {};
                        (ent.stats || []).forEach(s => { sm[s.name] = Number(s.value); });
                        if (Number.isFinite(sm.gamesPlayed)) {
                            if (sm.gamesPlayed > (prevPlayedByCode[code] || 0)) clubsWithNewPlayed.add(code);
                            t.played = sm.gamesPlayed;
                        }
                        if (Number.isFinite(sm.pointsFor)) t.gf = sm.pointsFor;
                        if (Number.isFinite(sm.pointsAgainst)) t.ga = sm.pointsAgainst;
                        if (Number.isFinite(sm.points)) t.pts = sm.points;
                        if (Number.isFinite(sm.rank)) t.groupRank = sm.rank;
                        t.gd = t.gf - t.ga;

                        // Empirical Bayes xG/xGA update anchored to immutable baseXg/baseXga (idempotent across repeated syncs)
                        const baseXg = Number(t.baseXg ?? t.xg ?? cfg.muLeague ?? 1.38);
                        const baseXga = Number(t.baseXga ?? t.xga ?? cfg.muLeague ?? 1.38);
                        t.baseXg = baseXg;
                        t.baseXga = baseXga;
                        if (t.played > 0 && Number.isFinite(t.gf) && Number.isFinite(t.ga)) {
                            const blendedXg = (baseXg * kShrink + t.gf) / (kShrink + t.played);
                            const blendedXga = (baseXga * kShrink + t.ga) / (kShrink + t.played);
                            t.xg = Number(Math.min(3.8, Math.max(0.45, blendedXg)).toFixed(2));
                            t.xga = Number(Math.min(3.5, Math.max(0.45, blendedXga)).toFixed(2));
                            t.shots = Math.max(8, Math.round(t.xg * 8.2));
                            t.sot = Math.max(3, Math.round(t.xg * 3.1));
                            t.bigChances = Math.max(1, Math.round(t.xg * 1.5));
                            t.poss = Math.min(68, Math.max(40, Math.round(47 + (t.xg - t.xga) * 9)));
                        }
                        standingsUpdated = true;
                    });
                };
                if (stRes?.standings?.entries) procStandings(stRes.standings.entries);
                (stRes?.children || []).forEach(ch => { if (ch.standings?.entries) procStandings(ch.standings.entries); });

                // 3. Delta Single-Date Scoreboard Harvesting:
                // Only query matchday dates where our DB still has unfinished matches (or standings advanced),
                // skipping dates where every fixture in DB is already FT or already covered by defaultSb.
                const defaultSbDates = new Set();
                (defaultSb?.events || []).forEach(ev => {
                    if (ev?.date) {
                        const ms = new Date(ev.date).getTime();
                        if (!isNaN(ms)) defaultSbDates.add(fmtYmd(new Date(ms)));
                    }
                });

                const unfinishedDates = new Set();
                const ftCountByClub = {};
                const focusRound = options.focusRound || null;
                (lg.fixtures || []).forEach(f => {
                    if (f.status === 'FT') {
                        ftCountByClub[f.homeCode] = (ftCountByClub[f.homeCode] || 0) + 1;
                        ftCountByClub[f.awayCode] = (ftCountByClub[f.awayCode] || 0) + 1;
                        return;
                    }
                    if (!f.utcIso) return;
                    const ms = new Date(f.utcIso).getTime();
                    const inCoreWin = !isNaN(ms) && ms >= minWinMs && ms <= maxWinMs;
                    const needsFocusOdds = Boolean(focusRound && f.round === focusRound && !f.espnOdds?.homeDec && !isNaN(ms) && ms > maxWinMs && ms <= nowMs + 14 * 86400000);
                    if (inCoreWin || needsFocusOdds) {
                        unfinishedDates.add(fmtYmd(new Date(ms)));
                    }
                });

                // Check if standings show any team played more games than our DB's recorded FT fixtures
                const hasUnrecordedPlayed = Object.keys(targetTeams).some(c =>
                    Number(targetTeams[c].played || 0) > (ftCountByClub[c] || 0)
                );
                if (hasUnrecordedPlayed) {
                    // Widen catch-up window to 45 days so fresh/returning browsers never skip missed gameweeks in 5-match form
                    const catchupMinMs = nowMs - 45 * 86400000;
                    (lg.fixtures || []).forEach(f => {
                        if (f.status === 'FT' || !f.utcIso) return;
                        const st = String(f.status || '').toUpperCase();
                        if (st === 'PPD' || st === 'POSTPONED' || st === 'SUSP') return;
                        const ms = new Date(f.utcIso).getTime();
                        if (!isNaN(ms) && ms >= catchupMinMs && ms <= nowMs) {
                            unfinishedDates.add(fmtYmd(new Date(ms)));
                        }
                    });
                    const espnCalendar = defaultSb?.leagues?.[0]?.calendar || [];
                    espnCalendar.forEach(d => {
                        const iso = typeof d === 'string' ? d : d?.startDate;
                        if (!iso) return;
                        const ms = new Date(iso).getTime();
                        if (!isNaN(ms) && ms >= catchupMinMs && ms <= nowMs) {
                            const ymd = fmtYmd(new Date(ms));
                            // Only add if that calendar date isn't already 100% FT in DB
                            const dayFixtures = (lg.fixtures || []).filter(f => f.utcIso && fmtYmd(new Date(f.utcIso)) === ymd);
                            const allFt = dayFixtures.length > 0 && dayFixtures.every(f => f.status === 'FT');
                            if (!allFt) unfinishedDates.add(ymd);
                        }
                    });
                }

                // Skip dates already covered in defaultSb and prioritize dates closest to today so the current round always syncs first
                const ymdToMs = (ymd) => Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8)), 12);
                const maxDatesToFetch = hasUnrecordedPlayed ? 10 : 6;
                const targetDates = Array.from(unfinishedDates)
                    .filter(ymd => !defaultSbDates.has(ymd))
                    .sort((a, b) => Math.abs(ymdToMs(a) - nowMs) - Math.abs(ymdToMs(b) - nowMs))
                    .slice(0, maxDatesToFetch);

                const sbResponses = [defaultSb];
                if (targetDates.length > 0) {
                    onProgress(`Syncing ${cfg.name} scores across ${targetDates.length} unfinished matchday${targetDates.length > 1 ? 's' : ''}...`);
                    const extraSbs = await runBatched(targetDates, 6, (ymd) =>
                        fetchJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${ymd}`)
                    );
                    sbResponses.push(...extraSbs);
                }

                // 4. Multi-Event Overlay Map (array per pair so older/cup ties never block current-season fixtures)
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
                    const espnOdds = parseEspnOdds(comp);

                    const key = `${hCode}-${aCode}`;
                    const entry = { id: ev.id ? String(ev.id) : '', hCode, aCode, utcIso, ts, status: statusText, isLive, isCompleted, hScore, aScore, espnOdds };
                    if (!harvestedOverlay.has(key)) harvestedOverlay.set(key, []);
                    const list = harvestedOverlay.get(key);

                    const dupIdx = list.findIndex(e =>
                        (entry.id && e.id && e.id === entry.id) ||
                        (!isNaN(e.ts) && !isNaN(entry.ts) && Math.abs(e.ts - entry.ts) <= 3 * 86400000)
                    );
                    if (dupIdx === -1) {
                        list.push(entry);
                    } else {
                        const prev = list[dupIdx];
                        if ((entry.isCompleted && !prev.isCompleted) || (entry.isLive && !prev.isCompleted) || (entry.hScore !== undefined && prev.hScore === undefined)) {
                            list[dupIdx] = { ...entry, espnOdds: entry.espnOdds || prev.espnOdds };
                        } else if (!prev.espnOdds && entry.espnOdds) {
                            prev.espnOdds = entry.espnOdds;
                        }
                    }
                };

                sbResponses.forEach(data => {
                    (data?.events || []).forEach(harvestEventIntoOverlay);
                });

                // 5. Overlay Live & Completed Scores onto Season Fixtures (Date-Matched within ±28 Days)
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
                    if (ov.espnOdds) {
                        f.espnOdds = ov.espnOdds;
                        oddsUpdated++;
                    }
                    if ((ov.isCompleted || ov.isLive) && ov.hScore !== undefined && ov.aScore !== undefined) {
                        const changed = (f.status !== ov.status || f.hScore !== ov.hScore || f.aScore !== ov.aScore || f.isLive !== ov.isLive);
                        f.status = ov.status;
                        f.isLive = ov.isLive;
                        f.hScore = ov.hScore;
                        f.aScore = ov.aScore;
                        delete f.statusNote;
                        if (changed) {
                            scoresUpdated++;
                            clubsWithNewPlayed.add(f.homeCode);
                            clubsWithNewPlayed.add(f.awayCode);
                        }
                    } else if (ov.status === 'PPD' || ov.status === 'SUSP') {
                        if (f.status !== ov.status) scoresUpdated++;
                        f.status = ov.status;
                        f.isLive = false;
                        f.statusNote = ov.status === 'SUSP' ? 'Suspended • Awaiting Resumption' : 'Postponed (Cup / Schedule)';
                    }
                });

                // 6. Refresh 5-Match Form (0-call local League form + On-Demand 2-Club Cup form cached 12h)
                if (includeForms) {
                    // Always update League form locally from finished fixtures in DB (0 API calls)
                    formsUpdated = this.refreshFormsFromFixtures(leagueKey, lg);

                    // Only fetch all-competition (League + Cup) schedules for the 2 active matchup clubs
                    // and only if their 12h cache is missing/stale or their played count increased (max 2 calls)
                    const staleFocusTeams = focusTeamCodes.filter(code => {
                        const t = targetTeams[code];
                        if (!t?.espnId) return false;
                        if (clubsWithNewPlayed.has(code)) return true;
                        return !t.formSyncedAt || (nowMs - t.formSyncedAt) > formTtl;
                    }).slice(0, 2);

                    if (staleFocusTeams.length > 0) {
                        onProgress(`Refreshing League + Cup form for ${staleFocusTeams.join(' & ')}...`);
                        const compLabelMap = {
                            'eng.1': 'PL', 'esp.1': 'LALIGA', 'ita.1': 'SERIEA', 'ger.1': 'BUND',
                            'eng.fa': 'FA CUP', 'eng.league_cup': 'EFL CUP', 'esp.copa_del_rey': 'COPA',
                            'ita.coppa_italia': 'COPPA', 'ger.dfb_pokal': 'POKAL',
                            'uefa.champions': 'UCL', 'uefa.europa': 'UEL', 'uefa.europa.conf': 'UECL',
                            'uefa.nations': 'UNL'
                        };
                        const skipFriendlyRe = /friendly|shield|super_?cup|emirates|gamper|audi|preseason|club\.friendly/i;

                        const schedResults = await Promise.all(staleFocusTeams.map(async (code) => {
                            const espnId = targetTeams[code].espnId;
                            const data = await fetchJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${espnId}/schedule`);
                            return { code, espnId, events: data?.events || [] };
                        }));

                        schedResults.forEach(({ code, espnId, events }) => {
                            targetTeams[code].formSyncedAt = nowMs;
                            if (!events.length) return;
                            const completed = [];
                            events.forEach(ev => {
                                const lgSlug = String(ev.league?.slug || '');
                                const lgName = String(ev.league?.name || ev.league?.abbreviation || '');
                                if (skipFriendlyRe.test(`${lgSlug} ${lgName}`)) return;
                                const comp = ev?.competitions?.[0];
                                const stType = comp?.status?.type || ev.status?.type || {};
                                const rawSt = `${stType.name || ''} ${stType.description || ''} ${stType.shortDetail || ''}`;
                                if (/postponed|ppd|suspended|susp|cancel/i.test(rawSt)) return;
                                if (!(Boolean(stType.completed) || stType.state === 'post')) return;
                                const competitors = comp?.competitors || [];
                                const ourSide = competitors.find(c => String(c.team?.id) === String(espnId))
                                    || competitors.find(c => resolveTeamCode(c.team) === code);
                                const oppSide = competitors.find(c => c !== ourSide);
                                if (!ourSide || !oppSide) return;
                                const ourScore = parseScoreSafe(ourSide.score);
                                const oppScore = parseScoreSafe(oppSide.score);
                                if (ourScore === undefined || oppScore === undefined) return;
                                const ts = ev.date ? new Date(ev.date).getTime() : 0;
                                const res = ourScore > oppScore ? 'W' : (ourScore < oppScore ? 'L' : 'D');
                                const tag = compLabelMap[lgSlug] || (ev.league?.abbreviation || lgSlug.split('.').pop() || 'MATCH').toUpperCase().slice(0, 7);
                                const oppAbbr = oppSide.team?.abbreviation || oppSide.team?.shortDisplayName || 'OPP';
                                const ha = ourSide.homeAway === 'home' ? 'vs' : '@';
                                const haTag = ourSide.homeAway === 'home' ? 'H' : 'A';
                                completed.push({
                                    ts,
                                    res,
                                    detail: `${tag}: ${res} ${ourScore}-${oppScore} ${ha} ${oppAbbr} (${haTag})`
                                });
                            });
                            if (completed.length >= 5) {
                                completed.sort((a, b) => a.ts - b.ts);
                                const last5 = completed.slice(-5);
                                targetTeams[code].form = last5.map(m => m.res);
                                targetTeams[code].formDetails = last5.map(m => m.detail);
                                formsUpdated++;
                            }
                        });
                    }
                }

                lg.standings = this.buildStandingsSnapshot(targetTeams, cfg.phaseType || 'LEAGUE', leagueKey);
                lg.activeRound = this.resolveCurrentRoundFromFixtures(leagueKey, lg.fixtures);
                lg.lastSyncedAt = new Date().toISOString();
                this.save();
                this.refreshFlaggedRecordStatuses();

                return {
                    apiCalls,
                    standingsUpdated,
                    scoresUpdated,
                    oddsUpdated,
                    harvestedCount,
                    formsUpdated,
                    healedIdsCount: healedIds.size,
                    activeRound: lg.activeRound
                };
            } catch (err) {
                return { error: err?.message || 'ESPN fetch failed', apiCalls };
            }
        },

        // Lightweight DB-First Auto-Recorder: called on League/Round dropdown changes (and init).
        // Makes 0 API calls unless the selected round has overdue unfinished fixtures past full-time (~115m after kickoff).
        async syncOverdueRoundFixtures(leagueKey, roundCode) {
            const cfg = cfgs[leagueKey];
            const lg = this.getLeague(leagueKey);
            if (!cfg || !lg || !roundCode) return { skipped: true, apiCalls: 0, scoresUpdated: 0 };

            const nowMs = Date.now();
            const ttlMs = this.AUTO_CHECK_TTL_MS || (5 * 60 * 1000);
            const fmtYmd = (d) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
            const roundFixes = this.getRoundFixtures(leagueKey, roundCode);

            const overdueDateSet = new Set();
            roundFixes.forEach(f => {
                if (f.status === 'FT') return;
                const st = String(f.status || '').toUpperCase();
                if (st === 'PPD' || st === 'POSTPONED' || st === 'SUSP') return;
                if (!f.utcIso) return;
                const kickMs = new Date(f.utcIso).getTime();
                if (isNaN(kickMs)) return;
                // Only check matches whose full-time window (~115 min after kickoff) has already passed
                if (kickMs + 115 * 60 * 1000 <= nowMs) {
                    const ymd = fmtYmd(new Date(kickMs));
                    const cacheKey = `${leagueKey}:${ymd}`;
                    if (!this._autoCheckCache[cacheKey] || (nowMs - this._autoCheckCache[cacheKey]) > ttlMs) {
                        overdueDateSet.add(ymd);
                    }
                }
            });

            const targetDates = Array.from(overdueDateSet).sort().slice(0, 4);
            if (targetDates.length === 0) {
                return { skipped: true, apiCalls: 0, scoresUpdated: 0, activeRound: lg.activeRound };
            }

            // Mark checked immediately to avoid duplicate fetches on rapid dropdown switches
            targetDates.forEach(ymd => { this._autoCheckCache[`${leagueKey}:${ymd}`] = nowMs; });

            const targetTeams = lg.teams;
            const idToCode = {};
            const exactAbbrToCode = {};
            const teamMeta = [];
            Object.keys(targetTeams).forEach(c => {
                const t = targetTeams[c];
                if (t.espnId) idToCode[String(t.espnId)] = c;
                exactAbbrToCode[c.toUpperCase()] = c;
                if (t.short) exactAbbrToCode[String(t.short).toUpperCase()] = c;
                const kws = Array.from(new Set([
                    normalizeClubName(t.name),
                    ...(EXTRA_NAME_ALIASES[`${leagueKey}:${c}`] || []).map(normalizeClubName)
                ].filter(Boolean)));
                teamMeta.push({ code: c, keywords: kws });
            });
            const matchByName = (tObj) => {
                const cands = [tObj?.displayName, tObj?.shortDisplayName, tObj?.name, tObj?.location]
                    .map(normalizeClubName)
                    .filter(s => s && s.length >= 2);
                for (const cand of cands) {
                    const hits = teamMeta.filter(m => m.keywords.includes(cand));
                    if (hits.length === 1) return hits[0].code;
                }
                for (const cand of cands) {
                    if (cand.length < 4) continue;
                    const hits = teamMeta.filter(m => m.keywords.some(kw => kw.length >= 4 && (cand.includes(kw) || kw.includes(cand))));
                    if (hits.length === 1) return hits[0].code;
                }
                return null;
            };
            const resolveTeamCode = (tObj) => {
                if (!tObj) return null;
                const numId = (tObj.id !== undefined && tObj.id !== null && /^\d+$/.test(String(tObj.id))) ? Number(tObj.id) : null;
                const idHit = (numId !== null && idToCode[String(numId)]) ? idToCode[String(numId)] : null;
                let resolved = matchByName(tObj) || idHit || null;
                if (!resolved) {
                    const raw = String(tObj.abbreviation || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                    const ambigUel = (leagueKey === 'UEL' && (raw === 'LEV' || raw === 'CEL' || raw === 'LIL'));
                    if (raw && !ambigUel) {
                        resolved = exactAbbrToCode[raw] || (SAFE_ABBR_ALIASES[raw] && targetTeams[SAFE_ABBR_ALIASES[raw]] ? SAFE_ABBR_ALIASES[raw] : null);
                    }
                }
                return resolved;
            };

            let apiCalls = 0;
            let scoresUpdated = 0;
            let timesUpdated = 0;
            const fetchJson = (u) => {
                apiCalls++;
                return fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
            };

            try {
                const sbResponses = await Promise.all(
                    targetDates.map(ymd => fetchJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.espnSlug}/scoreboard?dates=${ymd}`))
                );

                const harvestedOverlay = new Map();
                sbResponses.forEach(data => {
                    (data?.events || []).forEach(ev => {
                        const comp = ev?.competitions?.[0];
                        if (!comp || !Array.isArray(comp.competitors) || comp.competitors.length < 2) return;
                        const homeComp = comp.competitors.find(c => c.homeAway === 'home');
                        const awayComp = comp.competitors.find(c => c.homeAway === 'away');
                        const hCode = resolveTeamCode(homeComp?.team);
                        const aCode = resolveTeamCode(awayComp?.team);
                        if (!hCode || !aCode) return;

                        const stType = comp.status?.type || ev.status?.type || {};
                        const state = stType.state || 'pre';
                        const rawSt = `${stType.name || ''} ${stType.description || ''} ${stType.shortDetail || ''}`;
                        const isPpd = /postponed|ppd/i.test(rawSt);
                        const isSusp = /suspended|susp|abandoned/i.test(rawSt);
                        const isCompleted = (Boolean(stType.completed) || state === 'post') && !isPpd && !isSusp;
                        const isLive = state === 'in';
                        const hScore = parseScoreSafe(homeComp?.score);
                        const aScore = parseScoreSafe(awayComp?.score);
                        const utcIso = ev.date || comp.date || null;
                        const ts = utcIso ? new Date(utcIso).getTime() : NaN;
                        const statusText = isCompleted ? 'FT' : (isLive ? (stType.shortDetail || 'LIVE') : (isSusp ? 'SUSP' : (isPpd ? 'PPD' : 'UPCOMING')));

                        const key = `${hCode}-${aCode}`;
                        if (!harvestedOverlay.has(key)) harvestedOverlay.set(key, []);
                        harvestedOverlay.get(key).push({ utcIso, ts, status: statusText, isLive, isCompleted, hScore, aScore });
                    });
                });

                (lg.fixtures || []).forEach(f => {
                    const candidates = harvestedOverlay.get(`${f.homeCode}-${f.awayCode}`);
                    if (!candidates || candidates.length === 0) return;
                    const fMs = f.utcIso ? new Date(f.utcIso).getTime() : NaN;
                    const inWindow = candidates.filter(ov => isNaN(fMs) || isNaN(ov.ts) || Math.abs(fMs - ov.ts) <= 28 * 86400000);
                    if (!inWindow.length) return;
                    inWindow.sort((a, b) => {
                        const ar = a.isCompleted ? 2 : (a.isLive ? 1 : 0);
                        const br = b.isCompleted ? 2 : (b.isLive ? 1 : 0);
                        if (ar !== br) return br - ar;
                        return Math.abs((fMs || 0) - (a.ts || 0)) - Math.abs((fMs || 0) - (b.ts || 0));
                    });
                    const ov = inWindow[0];
                    if (ov.utcIso && f.utcIso !== ov.utcIso) {
                        f.utcIso = ov.utcIso;
                        timesUpdated++;
                    }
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

                let formsUpdated = 0;
                if (scoresUpdated > 0) {
                    // Fetch standings once so table & Empirical Bayes xG/xGA stay synced with newly locked FT results
                    const stRes = await fetchJson(`https://site.api.espn.com/apis/v2/sports/soccer/${cfg.espnSlug}/standings`);
                    const kShrink = Number(cfg.shrinkageK || 10);
                    const procStandings = (entries) => {
                        (entries || []).forEach(ent => {
                            const code = resolveTeamCode(ent.team);
                            if (!code || !targetTeams[code]) return;
                            const t = targetTeams[code];
                            const sm = {};
                            (ent.stats || []).forEach(s => { sm[s.name] = Number(s.value); });
                            if (Number.isFinite(sm.gamesPlayed)) t.played = sm.gamesPlayed;
                            if (Number.isFinite(sm.pointsFor)) t.gf = sm.pointsFor;
                            if (Number.isFinite(sm.pointsAgainst)) t.ga = sm.pointsAgainst;
                            if (Number.isFinite(sm.points)) t.pts = sm.points;
                            t.gd = t.gf - t.ga;
                            const baseXg = Number(t.baseXg ?? t.xg ?? cfg.muLeague ?? 1.38);
                            const baseXga = Number(t.baseXga ?? t.xga ?? cfg.muLeague ?? 1.38);
                            t.baseXg = baseXg; t.baseXga = baseXga;
                            if (t.played > 0 && Number.isFinite(t.gf) && Number.isFinite(t.ga)) {
                                t.xg = Number(Math.min(3.8, Math.max(0.45, (baseXg * kShrink + t.gf) / (kShrink + t.played))).toFixed(2));
                                t.xga = Number(Math.min(3.5, Math.max(0.45, (baseXga * kShrink + t.ga) / (kShrink + t.played))).toFixed(2));
                                t.shots = Math.max(8, Math.round(t.xg * 8.2));
                                t.sot = Math.max(3, Math.round(t.xg * 3.1));
                                t.bigChances = Math.max(1, Math.round(t.xg * 1.5));
                            }
                        });
                    };
                    if (stRes?.standings?.entries) procStandings(stRes.standings.entries);
                    (stRes?.children || []).forEach(ch => { if (ch.standings?.entries) procStandings(ch.standings.entries); });

                    formsUpdated = this.refreshFormsFromFixtures(leagueKey, lg);
                    lg.standings = this.buildStandingsSnapshot(targetTeams, cfg.phaseType || 'LEAGUE', leagueKey);
                    lg.activeRound = this.resolveCurrentRoundFromFixtures(leagueKey, lg.fixtures);
                    lg.lastSyncedAt = new Date().toISOString();
                    this.save();
                    this.refreshFlaggedRecordStatuses();
                } else if (timesUpdated > 0) {
                    this.save();
                    this.refreshFlaggedRecordStatuses();
                }

                return { skipped: false, apiCalls, scoresUpdated, timesUpdated, formsUpdated, activeRound: lg.activeRound };
            } catch (err) {
                return { skipped: false, error: err?.message || 'Auto-check failed', apiCalls, scoresUpdated: 0 };
            }
        },

        /* -------------------------------------------------------------------------
         * FLAGGED MATCH RECORD STORE (Cross-Competition Tracker • Auto-Removes 15m after FT)
         * ------------------------------------------------------------------------- */
        _loadFlaggedRecords() {
            try {
                if (typeof localStorage !== 'undefined') {
                    const raw = localStorage.getItem(this.FLAGGED_STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) {
                            this._flaggedRecords = parsed;
                            this.refreshFlaggedRecordStatuses();
                            return;
                        }
                    }
                }
            } catch (e) {}
            this._flaggedRecords = [];
        },

        _saveFlaggedRecords() {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(this.FLAGGED_STORAGE_KEY, JSON.stringify(this._flaggedRecords || []));
                }
            } catch (e) {}
        },

        upsertFlaggedRecords(items, nowMs = Date.now()) {
            if (!Array.isArray(items) || items.length === 0) return 0;
            const byKey = new Map();
            (this._flaggedRecords || []).forEach(r => byKey.set(r.key, r));
            let changed = 0;

            items.forEach(item => {
                if (!item || !item.key) return;
                const prev = byKey.get(item.key);
                if (prev) {
                    // Respect manual dismissal by the user
                    if (prev.dismissed) return;
                    // Freeze pre-match pick once the fixture is LIVE or FT
                    if (prev.status === 'FT' || prev.isLive) return;
                    const diff = (
                        prev.pickSide !== item.pickSide ||
                        prev.fairOdds !== item.fairOdds ||
                        prev.bookOdds !== item.bookOdds ||
                        prev.evPct !== item.evPct ||
                        prev.thumbs !== item.thumbs ||
                        prev.utcIso !== item.utcIso
                    );
                    if (diff) {
                        Object.assign(prev, {
                            utcIso: item.utcIso || prev.utcIso,
                            pickSide: item.pickSide,
                            pickLabel: item.pickLabel,
                            modelProb: item.modelProb,
                            fairOdds: item.fairOdds,
                            bookOdds: item.bookOdds,
                            evPct: item.evPct,
                            thumbs: item.thumbs,
                            provider: item.provider || prev.provider
                        });
                        changed++;
                    }
                } else {
                    const rec = {
                        key: item.key,
                        leagueKey: item.leagueKey,
                        leagueName: item.leagueName || cfgs[item.leagueKey]?.name || item.leagueKey,
                        round: item.round,
                        homeCode: item.homeCode,
                        awayCode: item.awayCode,
                        homeShort: item.homeShort || item.homeCode,
                        awayShort: item.awayShort || item.awayCode,
                        homeName: item.homeName || item.homeCode,
                        awayName: item.awayName || item.awayCode,
                        utcIso: item.utcIso || null,
                        pickSide: item.pickSide,
                        pickLabel: item.pickLabel,
                        modelProb: item.modelProb,
                        fairOdds: item.fairOdds,
                        bookOdds: item.bookOdds,
                        evPct: item.evPct,
                        thumbs: item.thumbs || '👍',
                        provider: item.provider || 'DraftKings',
                        recordedAt: new Date(nowMs).toISOString(),
                        status: 'UPCOMING',
                        isLive: false,
                        hScore: undefined,
                        aScore: undefined,
                        outcome: 'PENDING',
                        finishedAtMs: null,
                        dismissed: false
                    };
                    this._flaggedRecords.push(rec);
                    byKey.set(rec.key, rec);
                    changed++;
                }
            });

            if (changed > 0) this._saveFlaggedRecords();
            this.refreshFlaggedRecordStatuses(nowMs);
            return changed;
        },

        refreshFlaggedRecordStatuses(nowMs = Date.now()) {
            const expireMs = this.FLAGGED_EXPIRE_AFTER_FT_MS || (15 * 60 * 1000);
            let changed = false;

            (this._flaggedRecords || []).forEach(rec => {
                if (rec.dismissed) return;
                const lg = this.state?.leagues?.[rec.leagueKey];
                const f = (lg?.fixtures || []).find(x =>
                    x.round === rec.round && x.homeCode === rec.homeCode && x.awayCode === rec.awayCode
                );
                if (!f) return;

                if (f.utcIso && rec.utcIso !== f.utcIso) { rec.utcIso = f.utcIso; changed = true; }
                const nextLive = Boolean(f.isLive);
                const nextStatus = f.status || 'UPCOMING';
                if (rec.status !== nextStatus || rec.isLive !== nextLive || rec.hScore !== f.hScore || rec.aScore !== f.aScore) {
                    rec.status = nextStatus;
                    rec.isLive = nextLive;
                    rec.hScore = f.hScore;
                    rec.aScore = f.aScore;
                    changed = true;
                }

                if (f.status === 'FT' && f.hScore !== undefined && f.aScore !== undefined) {
                    const won = (rec.pickSide === 'H' && f.hScore > f.aScore) || (rec.pickSide === 'A' && f.aScore > f.hScore);
                    const nextOutcome = won ? 'WON' : 'LOST';
                    if (rec.outcome !== nextOutcome) {
                        rec.outcome = nextOutcome;
                        changed = true;
                    }
                    if (!rec.finishedAtMs) {
                        const kickMs = rec.utcIso ? Date.parse(rec.utcIso) : NaN;
                        const estFinishMs = !isNaN(kickMs) ? (kickMs + 115 * 60 * 1000) : nowMs;
                        // If the match finished >15m ago before we observed FT, anchor to estimated FT so it auto-prunes promptly;
                        // otherwise anchor to nowMs so the user gets a full 15-minute post-FT window to inspect the result.
                        rec.finishedAtMs = (!isNaN(kickMs) && nowMs > estFinishMs + expireMs) ? estFinishMs : nowMs;
                        changed = true;
                    }
                }
            });

            const prunedCount = this.pruneExpiredFlaggedRecords(nowMs, false);
            if (changed || prunedCount > 0) this._saveFlaggedRecords();
            return {
                activeCount: (this._flaggedRecords || []).filter(r => !r.dismissed).length,
                prunedCount
            };
        },

        pruneExpiredFlaggedRecords(nowMs = Date.now(), saveNow = true) {
            const expireMs = this.FLAGGED_EXPIRE_AFTER_FT_MS || (15 * 60 * 1000);
            const before = (this._flaggedRecords || []).length;
            this._flaggedRecords = (this._flaggedRecords || []).filter(rec => {
                if (rec.dismissed) {
                    // Drop old dismissed tombstones 24h after kickoff
                    const kickMs = rec.utcIso ? Date.parse(rec.utcIso) : NaN;
                    return isNaN(kickMs) || (nowMs - kickMs < 24 * 3600 * 1000);
                }
                if (rec.status === 'FT' && rec.finishedAtMs && (nowMs - rec.finishedAtMs >= expireMs)) {
                    return false;
                }
                return true;
            });
            const pruned = before - this._flaggedRecords.length;
            if (pruned > 0 && saveNow) this._saveFlaggedRecords();
            return pruned;
        },

        getFlaggedRecords(nowMs = Date.now()) {
            this.refreshFlaggedRecordStatuses(nowMs);
            const expireMs = this.FLAGGED_EXPIRE_AFTER_FT_MS || (15 * 60 * 1000);
            return (this._flaggedRecords || [])
                .filter(r => !r.dismissed)
                .map(r => {
                    const remainingMs = (r.status === 'FT' && r.finishedAtMs)
                        ? Math.max(0, expireMs - (nowMs - r.finishedAtMs))
                        : null;
                    return { ...r, remainingMs };
                })
                .sort((a, b) => {
                    const rank = x => x.isLive ? 0 : (x.status === 'FT' ? 1 : 2);
                    const ra = rank(a), rb = rank(b);
                    if (ra !== rb) return ra - rb;
                    if (ra === 1) return (b.finishedAtMs || 0) - (a.finishedAtMs || 0);
                    const ta = a.utcIso ? Date.parse(a.utcIso) : Number.POSITIVE_INFINITY;
                    const tb = b.utcIso ? Date.parse(b.utcIso) : Number.POSITIVE_INFINITY;
                    return (Number.isNaN(ta) ? Number.POSITIVE_INFINITY : ta) - (Number.isNaN(tb) ? Number.POSITIVE_INFINITY : tb);
                });
        },

        removeFlaggedRecord(key) {
            const hit = (this._flaggedRecords || []).find(r => r.key === key);
            if (!hit) return false;
            hit.dismissed = true;
            this._saveFlaggedRecords();
            return true;
        },

        clearFlaggedRecords(onlyFinished = false) {
            if (onlyFinished) {
                this._flaggedRecords = (this._flaggedRecords || []).filter(r => r.status !== 'FT');
            } else {
                (this._flaggedRecords || []).forEach(r => { r.dismissed = true; });
            }
            this._saveFlaggedRecords();
        }
    };

    FootballDB.init();
    global.FootballDB = FootballDB;
})(typeof window !== 'undefined' ? window : globalThis);
