import { Link } from 'react-router-dom';
import { TOffer } from '../../types/offers';
import { useFavorite } from '../../hooks/use-favorite/use-favorite';
import { memo } from 'react';
import { getOfferPath } from '../../routes';
import { getStarWidth } from '../../utils/rating';

type OfferDataProps = {
  offerData: TOffer;
  onHover?: (id: string) => void;
  onLeave?: () => void;
  variant?: 'default' | 'favorites';
}

const OfferCard = memo(({ offerData, onHover, onLeave, variant = 'default' }: OfferDataProps) => {


  const { isFavorite, isPending, handleFavoriteClick } = useFavorite(offerData.id);
  const offerPath = getOfferPath(offerData.id);

  const cardSettings = variant === 'favorites'
    ? {
      cardClass: 'favorites__card place-card',
      imageWrapperClass: 'favorites__image-wrapper place-card__image-wrapper',
      infoClass: 'favorites__card-info place-card__info',
      width: 150,
      height: 110,
    }
    : {
      cardClass: 'cities__card place-card',
      imageWrapperClass: 'cities__image-wrapper place-card__image-wrapper',
      infoClass: 'place-card__info',
      width: 260,
      height: 200,
    };

  return (
    <article className={cardSettings.cardClass} onMouseEnter={() => onHover?.(offerData.id)} onMouseLeave={() => onLeave?.()}>
      {offerData.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>)}
      <div className={cardSettings.imageWrapperClass}>
        <Link to={offerPath}>
          <img className="place-card__image" src={offerData.previewImage} width={cardSettings.width} height={cardSettings.height} alt="Place image" />
        </Link>
      </div>
      <div className={cardSettings.infoClass}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offerData.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <button
            onClick={handleFavoriteClick} className={`place-card__bookmark-button button
              ${isFavorite ? 'place-card__bookmark-button--active' : ''}`}
            type="button"
            disabled={isPending}
            aria-pressed={isFavorite}
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">To bookmarks</span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: getStarWidth(offerData.rating) }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerPath}>{offerData.title}</Link>
        </h2>
        <p className="place-card__type">{offerData.type}</p>
      </div>
    </article>
  );
});

OfferCard.displayName = 'OfferCard';

export default OfferCard;
