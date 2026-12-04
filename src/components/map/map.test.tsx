import { cleanup, render } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { makeOffer } from '../../utils/test-utils';
import Map from './map';

const leafletMock = vi.hoisted(() => {
  const map = { setView: vi.fn(), remove: vi.fn() };
  const tileLayer = { addTo: vi.fn() };
  const marker = { addTo: vi.fn(), remove: vi.fn() };

  return {
    map,
    tileLayer,
    marker,
    leaflet: {
      icon: vi.fn(({ iconUrl }: { iconUrl: string }) => iconUrl),
      map: vi.fn(() => map),
      tileLayer: vi.fn(() => tileLayer),
      marker: vi.fn(() => marker),
    },
  };
});

vi.mock('leaflet', () => ({ default: leafletMock.leaflet }));

describe('Map', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  function CitiesRouter({ children }: PropsWithChildren) {
    return <MemoryRouter>{children}</MemoryRouter>;
  }

  it('should use the offer layout and leave Leaflet uninitialized without offers', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/offer/studio']}>
        <Map offersData={[]} activeOfferId="" />
      </MemoryRouter>
    );

    expect(container.querySelector('.offer__map')).toBeVisible();
    expect(leafletMock.leaflet.map).not.toHaveBeenCalled();
    expect(leafletMock.leaflet.marker).not.toHaveBeenCalled();
  });

  it('should center the map, update the active pin and recenter on a city change', () => {
    const paris = makeOffer({ location: { latitude: 48.86, longitude: 2.35, zoom: 12 } });
    const parisOffers = [paris];
    const amsterdamLocation = { latitude: 52.38, longitude: 4.9, zoom: 13 };
    const amsterdam = makeOffer({
      id: 'amsterdam-loft',
      city: { name: 'Amsterdam', location: amsterdamLocation },
      location: amsterdamLocation,
    });
    const { container, rerender, unmount } = render(<Map offersData={parisOffers} activeOfferId="" />, { wrapper: CitiesRouter });
    const mapElement = container.querySelector('.cities__map');

    expect(mapElement).toBeVisible();
    expect(leafletMock.leaflet.map).toHaveBeenCalledWith(mapElement, { center: [48.8566, 2.3522], zoom: 12 });
    expect(leafletMock.tileLayer.addTo).toHaveBeenCalledWith(leafletMock.map);
    expect(leafletMock.leaflet.marker).toHaveBeenLastCalledWith([48.86, 2.35], {
      icon: 'img/pin.svg',
    });

    rerender(<Map offersData={parisOffers} activeOfferId={paris.id} />);

    expect(leafletMock.marker.remove).toHaveBeenCalledTimes(1);
    expect(leafletMock.leaflet.marker).toHaveBeenLastCalledWith([48.86, 2.35], {
      icon: 'img/pin-active.svg',
    });
    expect(leafletMock.map.setView).not.toHaveBeenCalled();

    rerender(<Map offersData={[amsterdam]} activeOfferId="" />);

    expect(leafletMock.leaflet.map).toHaveBeenCalledTimes(1);
    expect(leafletMock.map.setView).toHaveBeenCalledWith([52.38, 4.9], 13);
    expect(leafletMock.marker.remove).toHaveBeenCalledTimes(2);
    expect(leafletMock.leaflet.marker).toHaveBeenLastCalledWith([52.38, 4.9], {
      icon: 'img/pin.svg',
    });
    expect(leafletMock.marker.addTo).toHaveBeenCalledTimes(3);
    unmount();
    expect(leafletMock.map.remove).toHaveBeenCalledTimes(1);
  });
});
