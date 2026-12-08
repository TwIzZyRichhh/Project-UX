import {
  haeKori,
  muutaMaaraa,
  poistaKorista,
  tyhjennaKori,
} from './ostoskori.ts';
import {apiUrl} from './variables.ts';
import {
  laskeToimitusReitti,
  laskeToimitusAikaMin,
  muotoileAika,
} from './reitti.ts';

type RavintolaTieto = {restaurant_id: number; name: string; location: string};

let ravintolat: RavintolaTieto[] = [];
export const asetaRavintolat = (lista: RavintolaTieto[]) => {
  ravintolat = lista;
};

const nappiTyyli =
  'border-2 border-black rounded-md px-2 bg-white cursor-pointer transition ' +
  'hover:bg-blue-600 hover:text-white dark:text-black active:scale-95 active:bg-blue-800';

// Hakee kirjautuneen käyttäjän osoitteen (localStorage tai backend)
const haeKayttajanOsoite = async (): Promise<string | null> => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const osoite = localStorage.getItem('toimitusosoite');
  return osoite && osoite.trim() !== '' ? osoite : null;
};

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

  // Toimitusmatkan ajan laskeminen
  const toimitus = document.createElement('div');
  toimitus.className = 'mt-3 flex flex-col gap-2';

  const laskeNappi = document.createElement('button');
  laskeNappi.textContent = 'Laske toimitusaika';
  laskeNappi.className = nappiTyyli + ' py-1';

  const tulos = document.createElement('div');
  tulos.className = 'text-sm';

  laskeNappi.addEventListener('click', async () => {
    tulos.textContent = 'Lasketaan...';
    laskeNappi.disabled = true;

    try {
      const osoite = await haeKayttajanOsoite();
      if (!osoite) {
        tulos.textContent =
          'Toimitusosoitetta ei löytynyt. Kirjaudu sisään ja lisää osoite profiiliisi.';
        return;
      }

      // Ravintolat korin järjestyksessä, jokainen vain kerran
      const ravintolatKorissa = [...new Set(kori.map((o) => o.restaurant_id))]
        .map((id) => ravintolat.find((r) => r.restaurant_id === id))
        .filter((r): r is RavintolaTieto => r !== undefined);

      if (ravintolatKorissa.length === 0) {
        tulos.textContent = 'Ravintolatietoja ei ole ladattu.';
        return;
      }

      const reitti = await laskeToimitusReitti(ravintolatKorissa, osoite);
      if (!reitti) {
        tulos.textContent = `Osoitetta "${osoite}" ei löytynyt kartalta. Tarkista osoite profiilistasi.`;
        return;
      }

      tulos.replaceChildren();
      reitti.osuudet.forEach((o) => {
        const osuusRivi = document.createElement('p');
        const min = laskeToimitusAikaMin(o.km);
        osuusRivi.textContent = `${o.mista} → ${o.mihin}: ${o.km.toFixed(1)} km (${muotoileAika(min)})`;
        tulos.appendChild(osuusRivi);
      });

      const yhteensaRivi = document.createElement('p');
      yhteensaRivi.className = 'font-bold';
      const kokoAika = laskeToimitusAikaMin(reitti.yhteensaKm);
      yhteensaRivi.textContent = `Matka yhteensä ${reitti.yhteensaKm.toFixed(1)} km, toimitusaika noin ${muotoileAika(kokoAika)}`;
      tulos.appendChild(yhteensaRivi);
    } catch (error) {
      console.error('Reitin laskenta epäonnistui:', error);
      tulos.textContent = 'Laskenta epäonnistui, yritä uudelleen.';
    } finally {
      laskeNappi.disabled = false;
    }
  });

  toimitus.append(laskeNappi, tulos);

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

  sailio.append(yhteensa, toimitus, napit);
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
