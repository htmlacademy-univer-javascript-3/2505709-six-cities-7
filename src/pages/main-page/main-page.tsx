import { useState } from 'react';

import CitiesList from '../../components/cities-list/cities-list';

import { CITIES, RequestStatus, SortType } from '../../const';

import { useAppDispatch, useAppSelector } from '../../store/store-hooks';
import { changeCity } from '../../store/offers/offers';

import Header from '../../components/header/header';
import MainSection from '../../components/main-section/main-section';
import { getCity, getOffers, getOffersStatus } from '../../store/offers/offers-selectors';
import MainEmptySection from '../../components/main-section/main-empty-section';
import Spinner from '../../components/spinner/spinner';
import { fetchOffers } from '../../store/api-actions';

function MainPage(): JSX.Element {
  const dispatch = useAppDispatch();
  const offers = useAppSelector(getOffers);
  const offersStatus = useAppSelector(getOffersStatus);

  const currentCity = useAppSelector(getCity);


  const offersData = offers.filter(
    (offer) => offer.city.name === currentCity
  );
  const sortedOffers = [...offersData];

  const [sortType, setSortType] = useState(SortType.Popular);

  switch (sortType) {
    case SortType.PriceLowToHigh:
      sortedOffers.sort((a, b) => a.price - b.price);
      break;

    case SortType.PriceHighToLow:
      sortedOffers.sort((a, b) => b.price - a.price);
      break;

    case SortType.TopRated:
      sortedOffers.sort((a, b) => b.rating - a.rating);
      break;

    case SortType.Popular:
    default:
      break;
  }


  const handleCityChange = (city: string) => {
    dispatch(changeCity(city));
  };

  const isEmpty = offersStatus === RequestStatus.Success && offersData.length === 0;
  const hasError = offersStatus === RequestStatus.Error;
  const isLoading = offersStatus === RequestStatus.Idle || offersStatus === RequestStatus.Loading;
  const retry = () => {
    void dispatch(fetchOffers());
  };

  if (isLoading) {
    return <Spinner />;
  }


  return (
    <div className="page page--gray page--main">
      <Header />
      <main className={`page__main page__main--index${isEmpty ? ' page__main--index-empty' : ''}`}>
        <h1 className="visually-hidden">
          Cities
        </h1>
        <div className="tabs">
          <section className="locations container">
            <CitiesList
              cities={CITIES}
              currentCity={currentCity}
              onCityChange={handleCityChange}
            />
          </section>
        </div>

        {!hasError && !isEmpty && (
          <MainSection
            offersData={offersData}
            currentCity={currentCity}
            sortType={sortType}
            setSortType={setSortType}
            sortedOffers={sortedOffers}
          />
        )}
        {isEmpty && <MainEmptySection currentCity={currentCity} />}
        {hasError && (
          <section className="container">
            <h2>Could not load offers</h2>
            <button type="button" className="button" onClick={retry}>Try again</button>
          </section>
        )}
      </main>
    </div>
  );
}

export default MainPage;

