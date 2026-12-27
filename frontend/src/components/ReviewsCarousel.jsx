import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ReviewsCarousel() {
  const [reviews, setReviews] = useState([]);
  const [startIdx, setStartIdx] = useState(0);

  useEffect(() => {
    api
      .get('/reviews?active=true')
      .then(res => {
        setReviews(res.data || []);
        setStartIdx(0);
      })
      .catch(console.error);
  }, []);

  if (reviews.length === 0) return null;

  const visibleCount = Math.min(2, reviews.length);
  const canSlide = reviews.length > 2;

  const visibleReviews = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleReviews.push(reviews[(startIdx + i) % reviews.length]);
  }

  const handlePrev = () => {
    setStartIdx(prev => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setStartIdx(prev => (prev + 1) % reviews.length);
  };

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">Customer Feedback</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              Verified Reviews from Local Organizations
            </h2>
          </div>

          {canSlide && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                className="w-9 h-9 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition-colors"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-9 h-9 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition-colors"
                aria-label="Next reviews"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleReviews.map(rev => (
            <div key={rev.id} className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500" aria-label={`${rev.rating || 5} out of 5 stars`}>
                  {[...Array(rev.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">"{rev.comment}"</p>
              </div>
              <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-xs gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900">{rev.customerName}</span>
                  {rev.organization && (
                    <>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600">{rev.organization}</span>
                    </>
                  )}
                </div>
                <span className="text-slate-400 tabular-nums shrink-0">
                  {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                </span>
              </div>
            </div>
          ))}
        </div>

        {canSlide && (
          <div className="flex items-center justify-center gap-1.5 mt-6">
            {reviews.map((rev, idx) => (
              <button
                type="button"
                key={rev.id || idx}
                onClick={() => setStartIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === startIdx ? 'w-6 bg-blue-700' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
                aria-label={`Show review ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
