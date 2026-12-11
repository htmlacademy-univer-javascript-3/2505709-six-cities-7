import { useState } from 'react';
import { SortType } from '../../const';
import './places-sorting-form.css';

type PlacesSortingFormProps = {
  currentSort: SortType;
  onSortChange: (sortType: SortType) => void;
};

const SORT_LABELS = {
  [SortType.Popular]: 'Popular',
  [SortType.PriceLowToHigh]: 'Price: low to high',
  [SortType.PriceHighToLow]: 'Price: high to low',
  [SortType.TopRated]: 'Top rated first',
} as const;

function PlacesSortingForm({ currentSort, onSortChange }: PlacesSortingFormProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="places__sorting">
      <button
        className="places__sorting-control"
        type="button"
        aria-expanded={isVisible}
        onClick={() => setIsVisible((visible) => !visible)}
      >
        <span className="places__sorting-caption">Sort by</span>{' '}
        <span className="places__sorting-type">{SORT_LABELS[currentSort]}</span>
      </button>
      {isVisible && (
        <ul className="places__options places__options--custom places__options--opened">
          {Object.values(SortType).map((sortType) => (
            <li
              key={sortType}
              className={`places__option${sortType === currentSort ? ' places__option--active' : ''}`}
            >
              <button
                className="places__sorting-control"
                type="button"
                aria-pressed={sortType === currentSort}
                onClick={() => {
                  onSortChange(sortType);
                  setIsVisible(false);
                }}
              >
                {SORT_LABELS[sortType]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PlacesSortingForm;
