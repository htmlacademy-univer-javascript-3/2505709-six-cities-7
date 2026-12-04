import { useEffect, useState } from 'react';
import { useFavorite } from '../../hooks/use-favorite/use-favorite';
import { useAppDispatch, useAppSelector } from '../../store/store-hooks';
import { getOfferDetails, getOfferDetailsError, getOfferDetailsId, getOfferDetailsStatus } from '../../store/offer-details/offer-details.selectors';
import { fetchComments, fetchNearbyOffers, fetchOfferDetails } from '../../store/api-actions';
import Spinner from '../spinner/spinner';
import NotFound from '../../pages/not-found/not-found';
import Header from '../header/header';
import CommentsSection from './comments-section/comments-section';
import MapAndOffersNearSection from './map-and-offers-near-section/map-and-offers-near-section';
import { RequestStatus } from '../../const';
import { getStarWidth } from '../../utils/rating';

type OfferContentProps = {
  id: string;
};

export default function OfferContent({ id }: OfferContentProps) {
  const dispatch = useAppDispatch();

  const offerDetails = useAppSelector(getOfferDetails);
  const offerDetailsStatus = useAppSelector(getOfferDetailsStatus);
  const offerDetailsId = useAppSelector(getOfferDetailsId);

  const offerDetailsError = useAppSelector(getOfferDetailsError);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const { isFavorite, isPending, handleFavoriteClick } = useFavorite(id);

  useEffect(() => {
    const details = dispatch(fetchOfferDetails(id));
    const nearby = dispatch(fetchNearbyOffers(id));
    const comments = dispatch(fetchComments(id));
    return () => {
      details.abort();
      nearby.abort();
      comments.abort();
    };
  }, [id, dispatch, loadAttempt]);

  if (
    offerDetailsId !== id ||
    offerDetailsStatus === RequestStatus.Loading ||
    offerDetailsStatus === RequestStatus.Idle
  ) {
    return <Spinner />;
  }

  if (offerDetailsError?.status === 404) {
    return <NotFound />;
  }

  if (!offerDetails) {
    return (
      <div className="page">
        <Header />
        <main className="container">
          <h1>Could not load this offer</h1>
          <p>{offerDetailsError?.message ?? 'Please try again.'}</p>
          <button type="button" className="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
            Try again
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offerDetails.images.slice(0, 6).map((imageURL) => (
                <div key={imageURL} className="offer__image-wrapper">
                  <img
                    className="offer__image"
                    src={imageURL}
                    alt="Photo studio"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="offer__container container">
            <div className="offer__wrapper">
              {offerDetails.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}

              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offerDetails.title}
                </h1>

                <button
                  className={`offer__bookmark-button button ${isFavorite ? 'offer__bookmark-button--active' : ''}`}
                  type="button"
                  onClick={handleFavoriteClick}
                  disabled={isPending}
                  aria-pressed={isFavorite}
                >
                  <svg
                    className="offer__bookmark-icon"
                    width="31"
                    height="33"
                  >
                    <use xlinkHref="#icon-bookmark" />
                  </svg>

                  <span className="visually-hidden">
                    {isFavorite ? 'In bookmarks' : 'To bookmarks'}
                  </span>
                </button>
              </div>

              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span
                    style={{
                      width: getStarWidth(offerDetails.rating),
                    }}
                  />
                  <span className="visually-hidden">
                    Rating
                  </span>
                </div>

                <span className="offer__rating-value rating__value">
                  {offerDetails.rating}
                </span>
              </div>

              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offerDetails.type.charAt(0).toUpperCase() + offerDetails.type.slice(1)}
                </li>

                <li className="offer__feature offer__feature--bedrooms">
                  {offerDetails.bedrooms} {offerDetails.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>

                <li className="offer__feature offer__feature--adults">
                  Max {offerDetails.maxAdults} {offerDetails.maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>

              <div className="offer__price">
                <b className="offer__price-value">
                  &euro;{offerDetails.price}
                </b>
                <span className="offer__price-text">
                  &nbsp;night
                </span>
              </div>

              <div className="offer__inside">
                <h2 className="offer__inside-title">
                  What`s inside
                </h2>

                <ul className="offer__inside-list">
                  {offerDetails.goods.map((data) => (
                    <li
                      key={data}
                      className="offer__inside-item"
                    >
                      {data}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="offer__host">
                <h2 className="offer__host-title">
                  Meet the host
                </h2>

                <div className="offer__host-user user">
                  <div className={`offer__avatar-wrapper user__avatar-wrapper${offerDetails.host.isPro ? ' offer__avatar-wrapper--pro' : ''}`}>
                    <img
                      className="offer__avatar user__avatar"
                      src={offerDetails.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>

                  <span className="offer__user-name">
                    {offerDetails.host.name}
                  </span>

                  {offerDetails.host.isPro && (
                    <span className="offer__user-status">
                      Pro
                    </span>
                  )}
                </div>

                <div className="offer__description">
                  <p className="offer__text">
                    {offerDetails.description}
                  </p>
                </div>
              </div>

              <CommentsSection />
            </div>
          </div>

          <MapAndOffersNearSection currentOffer={offerDetails} />
        </section>
      </main>
    </div>
  );
}
