/**
 * SIMPLE UNDERSTANDING:
 * Defines the standard cricket rules and terms used by the scoring engine.
 * Ensures the entire system follows consistent cricket terminology.
 *
 * BUSINESS LOGIC:
 * Defines the standard number of legal balls per over.
 * Maintains supported match and innings lifecycle statuses.
 * Defines the supported wicket and dismissal types.
 * Prevents inconsistent hardcoded values across scoring modules.
 *
 * SUMMARY:
 * Centralized cricket-specific constants.
 * Provides reusable and immutable constant objects.
 * Shared across models, rules and scoring services.
 */

const BALLS_PER_OVER = 6;

const MATCH_STATUS = Object.freeze({
    IN_PROGRESS: "IN_PROGRESS",
    BETWEEN_INNINGS: "BETWEEN_INNINGS",
    COMPLETED: "COMPLETED"
});

const INNINGS_STATUS = Object.freeze({
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED"
});

const WICKET_TYPES = Object.freeze({
    BOWLED: "BOWLED",
    CAUGHT: "CAUGHT",
    LBW: "LBW",
    RUN_OUT: "RUN_OUT",
    STUMPED: "STUMPED",
    HIT_WICKET: "HIT_WICKET"
});

module.exports = {
    BALLS_PER_OVER,
    MATCH_STATUS,
    INNINGS_STATUS,
    WICKET_TYPES
};