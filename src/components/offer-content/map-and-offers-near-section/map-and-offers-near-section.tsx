import { useAppSelector } from '../../../store/store-hooks';
import Spinner from '../../spinner/spinner';
import OffersNear from './offers-near-section';
import Map from '../../map/map';
import { TOfferDetails } from '../../../types/offer-details';
import { RequestStatus } from '../../../const';
import { getNearByOffers, getNearByOffersStatus } from '../../../store/near-by-offers/near-by-offers-selectors';

type MapAndOffersNearSectionProps = {
  currentOffer: TOfferDetails;
};
export default function MapAndOffersNearSection({ currentOffer }: MapAndOffersNearSectionProps) {
  const nearbyOffers = useAppSelector(getNearByOffers);
  const nearbyOffersStatus = useAppSelector(getNearByOffersStatus);
  const offersForMap = [currentOffer, ...nearbyOffers];

  if (nearbyOffersStatus === RequestStatus.Idle || nearbyOffersStatus === RequestStatus.Loading) {
    return <Spinner />;
  }

  if (nearbyOffersStatus === RequestStatus.Error) {
    return null;
  }

  return (
    <div className='container'>
      <Map offersData={offersForMap} activeOfferId={currentOffer.id} />
      {nearbyOffers.length > 0 && <OffersNear nearbyOffers={nearbyOffers} />}
    </div>

  );
}
