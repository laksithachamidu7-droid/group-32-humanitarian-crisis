import { useState, useEffect } from 'react';

import {
  generateRecommendation,
  getRecommendations
} from '../services/aiService';

import { UrgencyChip } from './Chips';

function normalizeRecommendation(value) {
  const data = typeof value === 'string'
    ? JSON.parse(value)
    : value;

  return {
    requestId: data.requestId ?? data.RequestId,
    priority: data.priority ?? data.Priority,
    reason: data.reason ?? data.Reason,
    recommendedResources:
      data.recommendedResources ??
      data.RecommendedResources ?? [],
    recommendedShelters:
      data.recommendedShelters ??
      data.RecommendedShelters ?? [],
    recommendedVolunteers:
      data.recommendedVolunteers ??
      data.RecommendedVolunteers ?? [],
    generatedAt:
      data.generatedAt ?? data.GeneratedAt
  };
}

function RecommendationList({ title, items }) {
  return (
    <div className="ai-result-group">
      <h4>{title}</h4>

      {items.length > 0 ? (
        <ul className="ai-result-list">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-muted text-sm">
          No matching recommendations available.
        </p>
      )}
    </div>
  );
}

export default function AIRecommendation({
  requestId,
  token
}) {
  const [recommendation, setRecommendation] =
    useState(null);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      setLoading(true);
      setError('');
      setRecommendation(null);
      setHistory([]);

      try {
        const data = await getRecommendations(
          requestId,
          token
        );

        const records = Array.isArray(data)
          ? data
          : data?.value ?? [];

        if (active) {
          setHistory(records);

          if (records.length > 0) {
            setRecommendation(
              normalizeRecommendation(
                records[0].recommendation
              )
            );
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [requestId, token]);

  async function handleGenerate() {
    setGenerating(true);
    setError('');

    try {
      const data = await generateRecommendation(
        requestId,
        token
      );

      const result = normalizeRecommendation(data.result);

      setRecommendation(result);

      setHistory(previous => [
        {
          recommendationId: data.recommendationId,
          recommendation: data.result,
          createdAt: result.generatedAt
        },
        ...previous
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="detail-card ai-card detail-ai-card">

      <div className="detail-card-title">
        🤖 AI Priority Recommendation
      </div>

      <div className="info-banner info">
        Rule-based decision support. Review all
        recommendations manually before taking action.
      </div>

      <button
        className="btn btn-teal"
        onClick={handleGenerate}
        disabled={loading || generating}
        style={{ marginTop: '1rem' }}
      >
        {generating
          ? 'Generating...'
          : 'Generate AI Recommendation'}
      </button>

      {loading && (
        <p role="status" className="text-muted">
          Loading recommendations...
        </p>
      )}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !recommendation && !error && (
        <p className="text-muted text-sm"
          style={{ marginTop: '1rem' }}>
          No recommendations generated yet.
        </p>
      )}

      {recommendation && (
        <div className="ai-results">

          <div className="ai-result-priority">
            <strong>Recommended Priority:</strong>

            <UrgencyChip
              urgency={recommendation.priority}
            />
          </div>

          <p className="detail-value">
            {recommendation.reason}
          </p>

          <div className="ai-results-grid">

            <RecommendationList
              title="📦 Recommended Resources"
              items={recommendation.recommendedResources}
            />

            <RecommendationList
              title="🏠 Recommended Shelters"
              items={recommendation.recommendedShelters}
            />

            <RecommendationList
              title="👥 Recommended Volunteers"
              items={recommendation.recommendedVolunteers}
            />

          </div>

          <p className="text-muted text-sm">
            Generated: {
              recommendation.generatedAt
                ? new Date(
                    recommendation.generatedAt
                  ).toLocaleString('en-GB')
                : 'Unavailable'
            }
          </p>

        </div>
      )}

      {history.length > 0 && (
        <div className="ai-history">

          <h4>Recommendation History</h4>

          {history.map(record => (
            <button
              key={record.recommendationId}
              className="btn btn-ghost btn-sm ai-history-item"
              disabled={generating}
              onClick={() => {
                try {
                  setRecommendation(
                    normalizeRecommendation(
                      record.recommendation
                    )
                  );
                  setError('');
                } catch {
                  setError(
                    'Unable to read saved recommendation.'
                  );
                }
              }}
            >
              Recommendation #{record.recommendationId}
              {' — '}
              {record.createdAt
                ? new Date(
                    record.createdAt
                  ).toLocaleString('en-GB')
                : 'Date unavailable'}
            </button>
          ))}

        </div>
      )}

    </div>
  );
}
