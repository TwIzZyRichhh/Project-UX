import {apiUrl} from './variables';
import {otsikot, tarkistaVastaus, type Orders} from './admin';

export const alustaProfiili = () => {
  const tilausLista = document.querySelector<HTMLDivElement>(
    '#profiili-tilaukset',
  );
  const tilausVirhe = document.querySelector<HTMLParagraphElement>(
    '#profiili-tilaus-virhe',
  );
  const osoiteForm = document.querySelector<HTMLFormElement>('#osoite-form');
  const osoiteInput = document.querySelector<HTMLInputElement>('#osoite-input');
  const osoiteViesti =
    document.querySelector<HTMLParagraphElement>('#osoite-viesti');

  if (!tilausLista || !tilausVirhe) return;

  const haeUserId = () => localStorage.getItem('user_id');

  // ---------- Osoite ----------

  const naytaViesti = (teksti: string, virhe = false) => {
    if (!osoiteViesti) return;
    osoiteViesti.textContent = teksti;
    osoiteViesti.className = virhe
      ? 'mt-2 text-sm text-red-700 dark:text-red-300'
      : 'mt-2 text-sm text-green-800 dark:text-green-300';
  };

  const haeOsoite = async (): Promise<string> => {
    const res = await fetch(`${apiUrl}/users/${haeUserId()}`, {
      headers: otsikot(),
    });
    await tarkistaVastaus(res);
    const data = await res.json();
    // listUser palauttaa rivit taulukkona, joten otetaan ensimmäinen
    const kayttaja = Array.isArray(data) ? data[0] : data;
    return kayttaja?.user_address ?? '';
  };

  const tallennaOsoite = async (osoite: string) => {
    const res = await fetch(`${apiUrl}/users/${haeUserId()}/address`, {
      method: 'PUT',
      headers: otsikot(),
      body: JSON.stringify({user_address: osoite}),
    });
    localStorage.setItem('toimitusosoite', osoite);
    await tarkistaVastaus(res);
  };

  const lataaOsoite = async () => {
    if (!osoiteForm || !osoiteInput) return;
    naytaViesti('');

    const kirjautunut = Boolean(localStorage.getItem('token'));
    osoiteForm.classList.toggle('hidden', !kirjautunut);
    if (!kirjautunut) return;

    try {
      osoiteInput.value = await haeOsoite();
    } catch (error) {
      console.error('Osoitteen haku epäonnistui:', error);
      naytaViesti('Osoitteen haku epäonnistui.', true);
    }
  };

  osoiteForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!osoiteInput) return;
    try {
      await tallennaOsoite(osoiteInput.value.trim());
      naytaViesti('Osoite tallennettu.');
    } catch (error) {
      console.error('Osoitteen tallennus epäonnistui:', error);
      naytaViesti(
        error instanceof Error ? error.message : 'Tallennus epäonnistui.',
        true,
      );
    }
  });

  // ---------- Tilaukset ----------

  const getOrder = async (): Promise<Orders[]> => {
    const res = await fetch(`${apiUrl}/orders/user/${haeUserId()}`, {
      method: 'GET',
      headers: otsikot(),
    });
    await tarkistaVastaus(res);
    return res.json();
  };

  const naytaTilaukset = async () => {
    tilausVirhe.textContent = '';
    tilausLista.textContent = '';

    if (!localStorage.getItem('token')) {
      tilausLista.textContent = 'Kirjaudu sisään nähdäksesi tilauksesi.';
      return;
    }

    tilausLista.textContent = 'Ladataan tilauksia...';
    try {
      const tilaukset = await getOrder();
      tilausLista.innerHTML = '';

      if (tilaukset.length === 0) {
        tilausLista.textContent = 'Sinulla ei ole vielä tilauksia.';
        return;
      }

      const lista = document.createElement('ul');
      lista.className = 'divide-y divide-gray-300 dark:divide-gray-600';

      tilaukset.forEach((tilaus) => {
        const rivi = document.createElement('li');
        rivi.className = 'py-3 flex justify-between items-center gap-4';

        const tiedot = document.createElement('div');
        const ruoka = document.createElement('div');
        ruoka.className = 'font-bold';
        ruoka.textContent = `Tilaus #${tilaus.order_id}: ${tilaus.food_name}`;
        const ravintola = document.createElement('div');
        ravintola.className = 'text-sm text-gray-700 dark:text-gray-300';
        ravintola.textContent = tilaus.restaurant_name;
        tiedot.append(ruoka, ravintola);

        const hinta = document.createElement('div');
        hinta.className = 'font-bold whitespace-nowrap';
        const hintaNumerona = Number(tilaus.price);
        hinta.textContent = Number.isFinite(hintaNumerona)
          ? `${hintaNumerona.toFixed(2)} €`
          : `${tilaus.price} €`;

        rivi.append(tiedot, hinta);
        lista.appendChild(rivi);
      });

      tilausLista.appendChild(lista);
    } catch (error) {
      console.error('Omien tilausten haku epäonnistui:', error);
      tilausLista.textContent = '';
      tilausVirhe.textContent =
        error instanceof Error ? error.message : 'Tilausten haku epäonnistui.';
    }
  };

  const paivitaProfiili = () => {
    if (location.hash !== '#profiili') return;
    void lataaOsoite();
    void naytaTilaukset();
  };

  window.addEventListener('hashchange', paivitaProfiili);
  window.addEventListener('authchange', paivitaProfiili);
  paivitaProfiili();
};
