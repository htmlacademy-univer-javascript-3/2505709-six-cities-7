
import { Link } from 'react-router-dom';
import { NameSpace, RequestStatus } from '../../const';
import { ROUTES } from '../../routes';
import Header from '../../components/header/header';
import { useAppDispatch, useAppSelector } from '../../store/store-hooks';
import { fetchFavoriteOffers } from '../../store/api-actions';
import { getFavoriteOffers, getFavoriteOffersStatus } from '../../store/favorite-offers/favorite-offers-selectors';
import Spinner from '../../components/spinner/spinner';
import FavoritesEmptySection from '../../components/favorites-main-section/favorites-empty-section';
import FavoritesMainSection from '../../components/favorites-main-section/favorites-main-section';


function Favorites() {
  const favoriteOffersStatus = useAppSelector(getFavoriteOffersStatus);
  const favoriteOffers = useAppSelector(getFavoriteOffers);
  const hasLoadedFavorites = useAppSelector((state) => state[NameSpace.FavoriteOffersData].hasLoadedFavorites);
  const dispatch = useAppDispatch();
  const hasOffers = favoriteOffers.length > 0;
  const isEmpty = !hasOffers && (hasLoadedFavorites || favoriteOffersStatus === RequestStatus.Success);
  const hasLoadError = favoriteOffersStatus === RequestStatus.Error;
  const retry = () => {
    void dispatch(fetchFavoriteOffers());
  };


  if (!hasOffers && !isEmpty && !hasLoadError) {
    return <Spinner />;
  }

  return (
    <div className={`page${isEmpty ? ' page--favorites-empty' : ''}`}>
      <Header />
      {hasLoadError && (
        <div className="container">
          <p>Could not refresh favorites.</p>
          <button type="button" className="button" onClick={retry}>Try again</button>
        </div>
      )}
      {hasOffers && <FavoritesMainSection />}
      {isEmpty && <FavoritesEmptySection />}
      <footer className="footer container">
        <Link className="footer__logo-link" to={ROUTES.mainPage}>
          <img className="footer__logo" src="img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div >
  );
}

export default Favorites;
