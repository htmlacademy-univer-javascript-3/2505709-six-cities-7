import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes';
import LoginForm from '../../components/login-form/login-form';
import { useState } from 'react';
import { CITIES } from '../../const';
import Header from '../../components/header/header';
import { changeCity } from '../../store/offers/offers';
import { useAppDispatch } from '../../store/store-hooks';

function Login() {
  const dispatch = useAppDispatch();
  const [quickCity] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);

  return (
    <div className="page page--gray page--login">
      <Header />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <LoginForm />
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={ROUTES.mainPage} onClick={() => dispatch(changeCity(quickCity))}>
                <span>{quickCity}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Login;
