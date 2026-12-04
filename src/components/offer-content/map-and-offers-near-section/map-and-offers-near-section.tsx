import { useAppSelector } from '../../../store/store-hooks';
import Spinner from '../../spinner/spinner';
import OffersNear from './offers-near-section';
import Map from '../../map/map';
import { TOfferDetails } from '../../../types/offerDetails';
import { TOffer } from '../../../types/offers';
import { getNearByOffers, getNearByOffersStatus } from '../../../store/near-by-offers/near-by-offers-selectors';

type MapAndOffersNearSectionProps = {
  currentOffer: TOfferDetails;
};
export default function MapAndOffersNearSection({ currentOffer }: MapAndOffersNearSectionProps) {
  const nearbyOffers = useAppSelector(getNearByOffers);
  const nearbyOffersStatus = useAppSelector(getNearByOffersStatus);
  const offersForMap = [currentOffer as TOffer, ...nearbyOffers];

  if (nearbyOffersStatus === 'idle' || nearbyOffersStatus === 'loading') {
    return <Spinner />;
  }

  if (nearbyOffersStatus === 'error' || nearbyOffers.length === 0) {
    return null;
  }

  return (
    <div className='container'>
      <Map offersData={offersForMap} activeOfferId={currentOffer.id} />
      <OffersNear nearbyOffers={nearbyOffers} />
    </div>

  );
}
