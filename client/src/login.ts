import {apiUrl} from './variables';

type Kayttaja = {
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: string;
  user_address: string | null;
  token: string;
};

const tyhjennaKirjautuminen = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user_name');
  localStorage.removeItem('user_role');
  localStorage.removeItem('user_id');
  // jos ollaan profiilisivulla, palataan kotiin
  if (location.hash === '#profiili') location.hash = 'koti';
};

const haeOmaTieto = async (): Promise<Omit<Kayttaja, 'token'> | null> => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const response = await fetch(`${apiUrl}/auth/me`, {
    headers: {Authorization: `Bearer ${token}`},
  });

  if (!response.ok) {
    tyhjennaKirjautuminen();
    return null;
  }

  const data = await response.json();
  return data.user;
};

export const kirjaudu = async (
  username: string,
  password: string,
): Promise<Kayttaja> => {
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  if (response.status === 401) {
    throw new Error('Väärä käyttäjänimi tai salasana');
  }
  if (!response.ok) {
    throw new Error(`Virhe: ${response.status}`);
  }
  return response.json();
};

export const paivitaLoginNappi = () => {
  const loginBtn = document.querySelector<HTMLButtonElement>('#login-btn');
  const registerBtn =
    document.querySelector<HTMLButtonElement>('#register-btn');
  const profileBtn = document.querySelector<HTMLButtonElement>(
    '[data-page="profiili"]',
  );

  const nimi = localStorage.getItem('user_name');
  const kirjautunut = !!localStorage.getItem('token');
  if (loginBtn) {
    loginBtn.textContent = nimi ? `Kirjaudu ulos (${nimi})` : 'Kirjaudu';
  }
  registerBtn?.classList.toggle('hidden', kirjautunut);
  profileBtn?.classList.toggle('hidden', !kirjautunut);
  const onAdmin = localStorage.getItem('user_role') === 'admin';
  document.querySelector('#admin-btn')?.classList.toggle('hidden', !onAdmin);
};

export const alustaLogin = () => {
  const loginBtn = document.querySelector<HTMLButtonElement>('#login-btn');
  const loginModal = document.querySelector<HTMLDialogElement>('#login-modal');
  const loginForm = document.querySelector<HTMLFormElement>('#login-form');
  const loginVirhe =
    document.querySelector<HTMLParagraphElement>('#login-virhe');

  paivitaLoginNappi();

  loginBtn?.addEventListener('click', () => {
    if (localStorage.getItem('token')) {
      // kirjaudutaan ulos
      tyhjennaKirjautuminen();
      paivitaLoginNappi();
    } else {
      if (loginVirhe) loginVirhe.textContent = '';
      loginModal?.showModal();
    }
  });

  document.querySelector('#login-sulje')?.addEventListener('click', () => {
    loginModal?.close();
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    console.log('login submit');
    const username =
      document.querySelector<HTMLInputElement>('#login-username')?.value ?? '';
    const password =
      document.querySelector<HTMLInputElement>('#login-password')?.value ?? '';

    try {
      const kayttaja = await kirjaudu(username, password);
      localStorage.setItem('token', kayttaja.token);
      localStorage.setItem('user_name', kayttaja.user_name);
      localStorage.setItem('user_role', kayttaja.user_role);
      localStorage.setItem('user_id', `${kayttaja.user_id}`);
      loginForm.reset();
      loginModal?.close();
      paivitaLoginNappi();
    } catch (error) {
      if (loginVirhe) {
        loginVirhe.textContent =
          error instanceof Error ? error.message : 'Kirjautuminen epäonnistui';
      }
    }
  });

  haeOmaTieto()
    .then((kayttaja) => {
      if (kayttaja) {
        localStorage.setItem('user_name', kayttaja.user_name);
        localStorage.setItem('user_role', kayttaja.user_role);
      }
      paivitaLoginNappi();
    })
    .catch((error) => console.error('Tokenin tarkistus epäonnistui:', error));
};