import { Link, useMatch } from 'react-router-dom';
import { ROUTES } from '../../routes';
import { useAppDispatch, useAppSelector } from '../../store/store-hooks';
import { AuthorizationStatus } from '../../const';
import { logoutAction } from '../../store/api-actions';
import { getAuthorizationStatus, getUserEmail } from '../../store/user-process/user-process-selectors';
import { getFavoriteOffers } from '../../store/favorite-offers/favorite-offers-selectors';


function Header(): JSX.Element {
  const isMainPage = useMatch(ROUTES.mainPage) !== null;

  const authorizationStatus = useAppSelector(getAuthorizationStatus);
  const favoriteOffers = useAppSelector(getFavoriteOffers);
  const userEmail = useAppSelector(getUserEmail);

  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logoutAction());
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link className={`header__logo-link${isMainPage ? ' header__logo-link--active' : ''}`} to={ROUTES.mainPage}>
              <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          <nav className="header__nav">
            <ul className="header__nav-list">
              {authorizationStatus === AuthorizationStatus.Auth ? (
                <>
                  <li className="header__nav-item user">
                    <Link
                      className="header__nav-link header__nav-link--profile"
                      to={ROUTES.favorites}
                    >
                      <div className="header__avatar-wrapper user__avatar-wrapper" />

                      <span className="header__user-name user__name">
                        {userEmail}
                      </span>

                      <span className="header__favorite-count">
                        {favoriteOffers.length}
                      </span>
                    </Link>
                  </li>

                  <li className="header__nav-item">
                    <button
                      className="header__nav-link header__signout"
                      type="button"
                      onClick={handleLogout}
                    >
                      Sign out
                    </button>
                  </li>
                </>
              ) : (
                <li className="header__nav-item user">
                  <Link
                    className="header__nav-link header__nav-link--profile"
                    to={ROUTES.login}
                  >
                    <div className="header__avatar-wrapper user__avatar-wrapper" />

                    <span className="header__signout">
                      Sign in
                    </span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;

