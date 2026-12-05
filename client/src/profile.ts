import {apiUrl} from './variables';
import {otsikot, tarkistaVastaus, type Orders} from './admin';

export const alustaProfiili = () => {
  const tilausLista = document.querySelector<HTMLDivElement>(
    '#profiili-tilaukset',
  );
  const tilausVirhe = document.querySelector<HTMLParagraphElement>(
    '#profiili-tilaus-virhe',
  );

  if (!tilausLista || !tilausVirhe) return;
  const userId = localStorage.getItem('user_id');
  const getOrder = async (): Promise<Orders[]> => {
    const res = await fetch(`${apiUrl}/orders/user/${userId}`, {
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
      lista.className = 'divide-y divide-gray-200 dark:divide-gray-700';

      tilaukset.forEach((tilaus) => {
        const rivi = document.createElement('li');
        rivi.className = 'py-3 flex justify-between items-center gap-4';

        const tiedot = document.createElement('div');
        const ruoka = document.createElement('div');
        ruoka.className = 'font-bold';
        ruoka.textContent = `Tilaus #${tilaus.order_id}: ${tilaus.food_name}`;
        const ravintola = document.createElement('div');
        ravintola.className = 'text-sm text-gray-600 dark:text-gray-300';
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

  window.addEventListener('hashchange', () => {
    if (location.hash === '#profiili') void naytaTilaukset();
  });
  window.addEventListener('authchange', () => {
    if (location.hash === '#profiili') void naytaTilaukset();
  });

  if (location.hash === '#profiili') void naytaTilaukset();
};
