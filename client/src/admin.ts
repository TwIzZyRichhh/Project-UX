import {apiUrl} from './variables.ts';

type Kayttaja = {
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: string;
  user_address: string | null;
};

export type Orders = {
  order_id: number;
  user_name: string;
  user_address: string | null;
  food_name: string;
  restaurant_name: string;
  price: string;
};

export const otsikot = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

// Lukee backendin virheviestin ja heittää siitä Errorin
export const tarkistaVastaus = async (response: Response) => {
  if (response.ok) return;
  let viesti = '';
  try {
    viesti = await response.text();
  } catch {
    // ei vastausta
  }
  throw new Error(`Virhe ${response.status}${viesti ? `: ${viesti}` : ''}`);
};

const haeKayttajat = async (): Promise<Kayttaja[]> => {
  const response = await fetch(`${apiUrl}/users`, {headers: otsikot()});
  await tarkistaVastaus(response);
  return response.json();
};

const poistaKayttaja = async (id: number) => {
  const response = await fetch(`${apiUrl}/users/${id}`, {
    method: 'DELETE',
    headers: otsikot(),
  });
  await tarkistaVastaus(response);
};

const paivitaKayttaja = async (id: number, data: Partial<Kayttaja>) => {
  const response = await fetch(`${apiUrl}/users/${id}`, {
    method: 'PUT',
    headers: otsikot(),
    body: JSON.stringify(data),
  });
  await tarkistaVastaus(response);
};

const getOrders = async (): Promise<Orders[]> => {
  const res = await fetch(`${apiUrl}/orders`, {
    method: 'GET',
    headers: otsikot(),
  });
  await tarkistaVastaus(res);
  return res.json();
};

const kuittaaTilaus = async (id: number) => {
  const response = await fetch(`${apiUrl}/orders/${id}`, {
    method: 'DELETE',
    headers: otsikot(),
  });
  await tarkistaVastaus(response);
};

export const alustaAdmin = () => {
  const adminBtn = document.querySelector<HTMLButtonElement>('#admin-btn');
  const modal = document.querySelector<HTMLDialogElement>('#admin-modal');
  const lista = document.querySelector<HTMLDivElement>('#admin-lista');
  const virhe = document.querySelector<HTMLParagraphElement>('#admin-virhe');
  const tilausLista = document.querySelector<HTMLDivElement>('#orders-lista');
  const tilausVirhe =
    document.querySelector<HTMLParagraphElement>('#orders-virhe');
  const editVirhe = document.querySelector<HTMLParagraphElement>('#edit-virhe');
  const editModal = document.querySelector<HTMLDialogElement>('#edit-modal');
  const editForm = document.querySelector<HTMLFormElement>('#edit-form');
  const editUsername =
    document.querySelector<HTMLInputElement>('#edit-username');
  const editEmail = document.querySelector<HTMLInputElement>('#edit-email');
  const editRole = document.querySelector<HTMLSelectElement>('#edit-role');

  if (!adminBtn || !modal || !lista || !virhe) return;

  let muokattavaId: number | null = null;

  const naytaKayttajat = async () => {
    virhe.textContent = '';
    lista.textContent = 'Ladataan...';

    try {
      const kayttajat = await haeKayttajat();
      lista.innerHTML = '';

      if (kayttajat.length === 0) {
        lista.textContent = 'Ei käyttäjiä.';
        return;
      }

      const omaNimi = localStorage.getItem('user_name');
      const ul = document.createElement('ul');
      ul.className = 'divide-y';

      kayttajat.forEach((kayttaja) => {
        const li = document.createElement('li');
        li.className = 'py-2 flex justify-between items-center gap-4';

        const tiedot = document.createElement('div');
        const nimi = document.createElement('div');
        nimi.className = 'font-bold';
        nimi.textContent = kayttaja.user_name;
        const lisa = document.createElement('div');
        lisa.className = 'text-sm text-gray-600';
        lisa.textContent = `${kayttaja.user_email} · ${kayttaja.user_role}`;
        tiedot.append(nimi, lisa);

        const napit = document.createElement('div');
        napit.className = 'flex gap-2';

        const muokkaa = document.createElement('button');
        muokkaa.textContent = 'Muokkaa';
        muokkaa.className =
          'cursor-pointer border-2 border-black bg-white rounded px-3 py-1 hover:bg-gray-200 dark:bg-gray-500 dark:hover:bg-gray-600';
        muokkaa.addEventListener('click', () => {
          muokattavaId = kayttaja.user_id;
          if (editUsername) editUsername.value = kayttaja.user_name;
          if (editEmail) editEmail.value = kayttaja.user_email;
          if (editRole) editRole.value = kayttaja.user_role;
          if (editVirhe) editVirhe.textContent = '';
          editModal?.showModal();
        });

        napit.append(muokkaa);

        // Omaa tiliä ei voi poistaa tästä näkymästä
        if (kayttaja.user_name !== omaNimi) {
          const poista = document.createElement('button');
          poista.textContent = 'Poista';
          poista.className =
            'cursor-pointer border-2 border-red-700 text-red-700 rounded px-3 py-1 hover:bg-red-100';
          poista.addEventListener('click', async () => {
            if (!confirm(`Poistetaanko käyttäjä ${kayttaja.user_name}?`)) {
              return;
            }
            try {
              await poistaKayttaja(kayttaja.user_id);
              await naytaKayttajat();
            } catch (error) {
              console.error(error);
              virhe.textContent =
                error instanceof Error ? error.message : 'Poisto epäonnistui.';
            }
          });
          napit.append(poista);
        }

        li.append(tiedot, napit);
        ul.appendChild(li);
      });

      lista.appendChild(ul);
    } catch (error) {
      console.error('Käyttäjien haku epäonnistui:', error);
      lista.textContent = '';
      virhe.textContent =
        error instanceof Error ? error.message : 'Käyttäjien haku epäonnistui.';
    }
  };

  const naytaTilaukset = async () => {
    if (!tilausLista || !tilausVirhe) return;
    tilausVirhe.textContent = '';
    tilausLista.textContent = 'Ladataan...';

    try {
      const tilaukset = await getOrders();
      tilausLista.innerHTML = '';

      if (tilaukset.length === 0) {
        tilausLista.textContent = 'Ei tilauksia.';
        return;
      }

      const ul = document.createElement('ul');
      ul.className = 'divide-y';

      tilaukset.forEach((tilaus) => {
        const li = document.createElement('li');
        li.className =
          'py-3 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2';

        const tiedot = document.createElement('div');
        const ruoka = document.createElement('div');
        ruoka.className = 'font-bold';
        ruoka.textContent = tilaus.food_name;
        const lisa = document.createElement('div');
        lisa.className = 'text-sm text-gray-600';
        lisa.textContent = `${tilaus.restaurant_name} · ${tilaus.user_name} · ${tilaus.user_address ?? 'Ei osoitetta'}`;
        tiedot.append(ruoka, lisa);

        const hinta = document.createElement('div');
        hinta.className = 'font-bold whitespace-nowrap';
        const numericPrice = Number(tilaus.price);
        hinta.textContent = Number.isFinite(numericPrice)
          ? `${numericPrice.toFixed(2)} €`
          : `${tilaus.price} €`;

        const kuittaa = document.createElement('button');
        kuittaa.textContent = 'Kuittaa';
        kuittaa.className =
          'cursor-pointer border-2 border-green-700 text-green-700 rounded px-3 py-1 hover:bg-green-100';
        kuittaa.addEventListener('click', async () => {
          if (
            !confirm(
              `Haluatko varmasti kuitata tilauksen ${tilaus.food_name} (${tilaus.user_name})?`,
            )
          ) {
            return;
          }
          try {
            await kuittaaTilaus(tilaus.order_id);
            await naytaTilaukset();
          } catch (error) {
            console.error(error);
            tilausVirhe.textContent =
              error instanceof Error ? error.message : 'Kuittaus epäonnistui.';
          }
        });

        const oikea = document.createElement('div');
        oikea.className = 'flex items-center gap-3';
        oikea.append(hinta, kuittaa);

        li.append(tiedot, oikea);
        ul.appendChild(li);
      });

      tilausLista.appendChild(ul);
    } catch (error) {
      console.error('Tilausten haku epäonnistui:', error);
      tilausLista.textContent = '';
      tilausVirhe.textContent =
        error instanceof Error ? error.message : 'Tilausten haku epäonnistui.';
    }
  };

  adminBtn.addEventListener('click', () => {
    modal.showModal();
    naytaKayttajat();
    naytaTilaukset();
  });

  document
    .querySelector('#admin-sulje')
    ?.addEventListener('click', () => modal.close());
  document
    .querySelector('#edit-sulje')
    ?.addEventListener('click', () => editModal?.close());

  editForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (muokattavaId === null) return;
    if (editVirhe) editVirhe.textContent = '';
    try {
      await paivitaKayttaja(muokattavaId, {
        user_name: editUsername?.value,
        user_email: editEmail?.value,
        user_role: editRole?.value,
      });
      editModal?.close();
      await naytaKayttajat();
    } catch (error) {
      console.error(error);
      if (editVirhe) {
        editVirhe.textContent =
          error instanceof Error ? error.message : 'Tallennus epäonnistui.';
      }
    }
  });
};
