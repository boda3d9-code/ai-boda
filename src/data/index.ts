import { lessons } from "./lessons";
import { comparisons } from "./comparisons";
import { traps } from "./traps";
import { organisms } from "./organisms";
import { QUESTION_BANK } from "./questions";
import { CYCLES, HCASES, PLOIDY, KEYWORDS, DIFFS, SAMPLES, GAME_META, REVIEW_FLAGS } from "./games";

export const games = { meta: GAME_META, cycles: CYCLES, hormones: HCASES, ploidy: PLOIDY, keywords: KEYWORDS, diffs: DIFFS, samples: SAMPLES };
export const DATA = { lessons, comparisons, traps, organisms, QUESTION_BANK, games, REVIEW_FLAGS };
export { lessons, comparisons, traps, organisms, QUESTION_BANK, games as GAMES, REVIEW_FLAGS };
