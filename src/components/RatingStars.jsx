import { Star } from 'lucide-react';
import '../styles/components/RatingStars.css';

export default function RatingStars({ value = 0, count, onRate, userRating = 0, disabled = false }) {
  return (
    <div className="rating-stars" aria-label={`${Number(value).toFixed(1)} out of 5 stars${count === undefined ? '' : `, ${count} ratings`}`}>
      {Array.from({ length: 5 }, (_, index) => {
        const score = index + 1;
        const active = onRate ? score <= userRating : score <= Math.round(value);
        return onRate ? (
          <button
            key={score}
            type="button"
            className={active ? 'is-active' : ''}
            aria-label={`Rate ${score} out of 5`}
            aria-pressed={userRating === score}
            disabled={disabled}
            onClick={() => onRate(score)}
          >
            <Star size={17} fill={active ? 'currentColor' : 'none'} />
          </button>
        ) : (
          <span key={score} className={active ? 'is-active' : ''} aria-hidden="true">
            <Star size={15} fill={active ? 'currentColor' : 'none'} />
          </span>
        );
      })}
      <b>{Number(value).toFixed(1)}</b>
      {count !== undefined && <small>({count})</small>}
    </div>
  );
}
