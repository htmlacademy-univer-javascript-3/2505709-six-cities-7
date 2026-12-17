
import { useParams } from 'react-router-dom';

import OfferContent from '../../components/offer-content/offer-content';
import NotFound from '../not-found/not-found';


function Offer() {
  const { id } = useParams();

  return id ? <OfferContent key={id} id={id} /> : <NotFound />;
}

export default Offer;

