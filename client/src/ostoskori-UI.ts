import {
  haeKori,
  muutaMaaraa,
  poistaKorista,
  tyhjennaKori,
} from './ostoskori.ts';
import {apiUrl} from './variables.ts';

const nappiTyyli =
  'border-2 border-black rounded-md px-2 bg-white cursor-pointer transition ' +
  'hover:bg-blue-600 hover:text-white active:scale-95 active:bg-blue-800';

// Päivittää korin nappiin kappalemäärän
const paivitaMaara = () => {
  const yhteensa = haeKori().reduce((summa, ostos) => summa + ostos.maara, 0);
  const el = document.querySelector<HTMLSpanElement>('#kori-maara');
  if (el) el.textContent = String(yhteensa);
};

const teeTilaus = async () => {
  const kori = haeKori();
  if (kori.length === 0) return;

  const token = localStorage.getItem('token'); // tarkista avain login.ts:stä
  if (!token) {
    alert('Kirjaudu sisään tehdäksesi tilauksen.');
    return;
  }

  try {
    const response = await fetch(`${apiUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        restaurant_id: kori[0].restaurant_id,
        items: kori.map((o) => ({food_id: o.food_id, quantity: o.maara})),
      }),
    });
    if (!response.ok) throw new Error(`Virhe: ${response.status}`);

    tyhjennaKori(); // vasta kun tallennus onnistui
    alert('Tilaus tehty!');
  } catch (error) {
    console.error('Tilaus epäonnistui:', error);
    alert('Tilauksen teko epäonnistui, kori säilyy.');
  }
};

const piirraKori = () => {
  paivitaMaara();

  const sailio = document.querySelector<HTMLDivElement>('#kori-sisalto');
  if (!sailio) return;

  const kori = haeKori();
  sailio.innerHTML = '';

  if (kori.length === 0) {
    sailio.textContent = 'Ostoskori on tyhjä.';
    return;
  }

  kori.forEach((ostos) => {
    const rivi = document.createElement('div');
    rivi.className = 'flex items-center justify-between gap-3 py-1';

    const teksti = document.createElement('span');
    teksti.textContent = `${ostos.food_name} × ${ostos.maara}`;

    const hinta = document.createElement('span');
    hinta.textContent = `${(ostos.price * ostos.maara).toFixed(2)} €`;

    const miinus = document.createElement('button');
    miinus.textContent = '−';
    miinus.className = nappiTyyli;
    miinus.addEventListener('click', () => muutaMaaraa(ostos.food_id, -1));

    const plus = document.createElement('button');
    plus.textContent = '+';
    plus.className = nappiTyyli;
    plus.addEventListener('click', () => muutaMaaraa(ostos.food_id, 1));

    const poista = document.createElement('button');
    poista.textContent = '🗑';
    poista.className = nappiTyyli;
    poista.addEventListener('click', () => poistaKorista(ostos.food_id));

    rivi.append(teksti, hinta, miinus, plus, poista);
    sailio.appendChild(rivi);
  });

  const summa = kori.reduce((s, o) => s + o.price * o.maara, 0);
  const yhteensa = document.createElement('p');
  yhteensa.className = 'font-bold mt-3';
  yhteensa.textContent = `Yhteensä: ${summa.toFixed(2)} €`;

  const tyhjennaNappi = document.createElement('button');
  tyhjennaNappi.textContent = 'Tyhjennä kori';
  tyhjennaNappi.className = nappiTyyli + ' mt-2 py-1';
  tyhjennaNappi.addEventListener('click', tyhjennaKori);

  const tilaaNappi = document.createElement('button');
  tilaaNappi.textContent = 'Tilaa';
  tilaaNappi.className = nappiTyyli + ' mt-2 py-1 font-bold';
  tilaaNappi.addEventListener('click', teeTilaus);

  const napit = document.createElement('div');
  napit.className = 'flex gap-2';
  napit.append(tyhjennaNappi, tilaaNappi);

  sailio.append(yhteensa, napit);
};

export const alustaKori = () => {
  const modal = document.querySelector<HTMLDialogElement>('#kori-modal');

  document.querySelector('#kori-nappi')?.addEventListener('click', () => {
    piirraKori();
    modal?.showModal();
  });
  document.querySelector('#kori-sulje')?.addEventListener('click', () => {
    modal?.close();
  });

  window.addEventListener('kori-muuttui', piirraKori);
  piirraKori();
};