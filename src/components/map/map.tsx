import { useEffect, useRef } from 'react';
import leaflet, { Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { matchPath, useLocation } from 'react-router-dom';
import { TOffers } from '../../types/offers';
import { ROUTES } from '../../routes';

type MapProps = {
  offersData: TOffers;
  activeOfferId: string;
};

const DEFAULT_ICON = leaflet.icon({
  iconUrl: 'img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const ACTIVE_ICON = leaflet.icon({
  iconUrl: 'img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

function Map({
  offersData,
  activeOfferId,
}: MapProps): JSX.Element {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);

  const markersRef = useRef<Marker[]>([]);

  const { pathname } = useLocation();

  const isOfferPage = Boolean(
    matchPath(ROUTES.offer, pathname)
  );

  useEffect(() => {
    if (mapRef.current === null || offersData.length === 0) {
      return;
    }

    const city = offersData[0].city;

    if (mapInstanceRef.current === null) {
      mapInstanceRef.current = leaflet.map(mapRef.current, {
        center: [
          city.location.latitude,
          city.location.longitude,
        ],
        zoom: city.location.zoom,
      });

      leaflet
        .tileLayer(
          'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_4mcu_1_386491d060a42dc62e56b5ff',
          {
            attribution:
              '&copy; OpenStreetMap contributors &copy; CARTO',
            maxZoom: 20,
          }
        )
        .addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setView(
        [
          city.location.latitude,
          city.location.longitude,
        ],
        city.location.zoom
      );
    }
  }, [offersData]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (map === null) {
      return;
    }

    markersRef.current.forEach((marker) => {
      marker.remove();
    });

    markersRef.current = offersData.map((offer) => {
      const marker = leaflet.marker(
        [
          offer.location.latitude,
          offer.location.longitude,
        ],
        {
          icon:
            offer.id === activeOfferId
              ? ACTIVE_ICON
              : DEFAULT_ICON,
        }
      );

      marker.addTo(map);

      return marker;
    });
  }, [offersData, activeOfferId]);

  useEffect(() => () => {
    mapInstanceRef.current?.remove();
    mapInstanceRef.current = null;
    markersRef.current = [];
  }, []);

  return (
    <section
      className={`map ${isOfferPage ? 'offer__map' : 'cities__map'}`}
      ref={mapRef}
    />
  );
}

export default Map;
