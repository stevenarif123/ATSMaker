'use client';

import { useMemo, useState } from 'react';
import { calculateATSScore } from '../lib/atsScoring';

export default function ATSScorePanel({ resume, jobDescription, onJobDescriptionChange }) {
  const [showKeywords, setShowKeywords] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});

  const scoreData = useMemo(() => {
    return calculateATSScore(resume, jobDescription);
  }, [resume, jobDescription]);

  const toggleCategory = (categoryKey) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-[#157347]';
    if (score >= 60) return 'text-[#A16207]';
    return 'text-[#B91C1C]';
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return 'bg-[#ECFDF3] text-[#157347] border-[#B7E4C7]';
    if (score >= 60) return 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]';
    return 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]';
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-[#157347]';
    if (percentage >= 60) return 'bg-[#A16207]';
    return 'bg-[#B91C1C]';
  };

  return (
    <div className="bg-white border border-[#E2E5EA] rounded-xl divide-y divide-[#E2E5EA]">
      {/* Overall Score */}
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <div>
            <h3 className="text-base font-semibold text-[#14171F]">ATS Readiness Score</h3>
            <p className="text-xs text-[#4B5563] mt-0.5">
              {scoreData.overallScore >= 80 && 'Strong ATS readability and completeness.'}
              {scoreData.overallScore >= 60 && scoreData.overallScore < 80 && 'Solid baseline. Address missing details below.'}
              {scoreData.overallScore < 60 && 'Needs more detail. Follow the recommendations below.'}
            </p>
          </div>
          <div className={`text-2xl font-bold tabular-nums-ui flex-shrink-0 ${getScoreColor(scoreData.overallScore)}`}>
            {scoreData.overallScore}
            <span className="text-sm font-medium text-[#4B5563]">/100</span>
          </div>
        </div>

        <div className="w-full bg-[#E2E5EA] rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${getProgressColor(scoreData.overallScore)}`}
            style={{ width: `${scoreData.overallScore}%` }}
          />
        </div>
      </div>

      {/* Job Description Matcher */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <label htmlFor="ats-job-description" className="text-sm font-semibold text-[#14171F]">
            Job Description Matcher
          </label>
          {jobDescription && (
            <button
              type="button"
              onClick={() => setShowKeywords(!showKeywords)}
              className="text-xs font-semibold text-[#9A2F13] hover:text-[#C6411E] py-1"
            >
              {showKeywords ? 'Hide keywords' : 'Show keywords'}
            </button>
          )}
        </div>
        <textarea
          id="ats-job-description"
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Paste a target job description to compare keywords against your resume..."
          className="form-textarea w-full h-28 text-sm"
          rows={4}
        />

        {jobDescription && (
          <div className="mt-3.5 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border tabular-nums-ui ${getScoreBadge(
                  scoreData.keywordAnalysis.matchRate
                )}`}
              >
                {scoreData.keywordAnalysis.matchRate}% Match
              </span>
              <span className="text-xs text-[#4B5563] tabular-nums-ui">
                {scoreData.keywordAnalysis.matchedKeywords.length} of{' '}
                {scoreData.keywordAnalysis.jobKeywords.length} keywords matched
              </span>
            </div>

            {showKeywords && (
              <div className="space-y-3 pt-2 border-t border-[#E2E5EA]">
                {scoreData.keywordAnalysis.matchedKeywords.length > 0 && (
                  <div>
                    <h5 className="text-xs font-semibold text-[#157347] mb-2">
                      Matched ({scoreData.keywordAnalysis.matchedKeywords.length})
                    </h5>
                    <div className="flex flex-wrap gap-1.5">
                      {scoreData.keywordAnalysis.matchedKeywords.map((keyword, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-[#ECFDF3] text-[#157347] border border-[#B7E4C7] text-xs rounded-md"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {scoreData.keywordAnalysis.missingKeywords.length > 0 && (
                  <div>
                    <h5 className="text-xs font-semibold text-[#B91C1C] mb-2">
                      Missing ({scoreData.keywordAnalysis.missingKeywords.length})
                    </h5>
                    <div className="flex flex-wrap gap-1.5">
                      {scoreData.keywordAnalysis.missingKeywords.map((keyword, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] text-xs rounded-md"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-[#4B5563] mt-2 leading-relaxed">
                      Add relevant missing terms naturally inside your Experience bullets or Skills list.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="p-5">
        <h4 className="text-sm font-semibold text-[#14171F] mb-3">Category Breakdown</h4>
        <div className="divide-y divide-[#E2E5EA]">
          {Object.entries(scoreData.categories).map(([key, category]) => {
            const isExpanded = !!expandedCategories[key];
            const recs = category.recommendations || [];
            return (
              <div key={key} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <button
                    type="button"
                    onClick={() => toggleCategory(key)}
                    aria-expanded={isExpanded}
                    className="text-sm font-medium text-[#14171F] hover:text-[#C6411E] flex items-center gap-1.5 py-1 text-left"
                  >
                    <svg
                      className={`w-4 h-4 text-[#4B5563] transition-transform flex-shrink-0 ${isExpanded ? 'rotate-90' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span>{category.label}</span>
                  </button>
                  <span className="text-xs font-semibold text-[#4B5563] tabular-nums-ui">
                    {category.score}/{category.maxScore}
                  </span>
                </div>
                <div className="w-full bg-[#E2E5EA] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getProgressColor(category.percentage)}`}
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
                {isExpanded && (
                  <div className="mt-2.5 pl-5 text-xs animate-fade-in">
                    {recs.length > 0 ? (
                      <ul className="space-y-1 text-[#4B5563] list-disc pl-4">
                        {recs.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[#157347] font-medium">All checks passed for this category.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      {scoreData.recommendations.length > 0 && (
        <div className="p-5">
          <h4 className="text-sm font-semibold text-[#14171F] mb-2.5">Top Recommendations</h4>
          <ul className="space-y-2 list-disc pl-5 text-sm text-[#4B5563]">
            {scoreData.recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
