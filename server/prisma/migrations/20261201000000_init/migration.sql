
-- Enforce rating score range at database level
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_score_range_check" CHECK (score >= 1 AND score <= 5);
