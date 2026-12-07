'use client';

import { useEffect } from 'react';
import { mountMoreResults } from '../public/more-results.js';

export default function MoreResultsToggle() {
  useEffect(() => mountMoreResults(document.getElementById('more-results')), []);
  return (
    <button type="button" className="pause-videos more-results-toggle" data-more-results-toggle aria-pressed="false" aria-controls="more-results-grid">
      Play all
    </button>
  );
}
