import './style.css';
import {apiUrl} from './variables.ts';
import {alustaLogin} from './login.ts';
import {alustaRegister} from './register.ts';
import {alustaAdmin} from './admin.ts';
import {alustaProfiili} from './profile.ts';
import {showRestaurantMap} from './map';
import {lisaaKoriin} from './ostoskori.ts';
import {alustaKori, asetaRavintolat} from './ostoskori-UI.ts';

type Ravintola = {
  restaurant_id: number;
  name: string;
  location: string;
  restaurant_type: string;
  restaurant_description: string;
};

type Ruoka = {
  food_id: number;
  menu_description: string;
  food_name: string;
  price: number;
  special_diet: string;
};

const haeRavintolat = async (): Promise<Ravintola[]> => {
  const response = await fetch(`${apiUrl}/restaurants`);
  if (!response.ok) {
    throw new Error(`Virhe: ${response.status}`);
  }
  return response.json();
};

const haeMenu = async (id: number): Promise<Ruoka[]> => {
  const response = await fetch(`${apiUrl}/restaurants/menu/${id}`);
  if (!response.ok) {
    throw new Error(`Virhe: ${response.status}`);
  }
  return response.json();
};

const modal = document.querySelector<HTMLDialogElement>('#menu-modal');
const modalOtsikko =
  document.querySelector<HTMLHeadingElement>('#modal-otsikko');
const modalSisalto = document.querySelector<HTMLDivElement>('#modal-sisalto');

document.querySelector('#modal-sulje')?.addEventListener('click', () => {
  modal?.close();
});

modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.close();
});

const avaaMenu = async (ravintola: Ravintola) => {
  if (!modal || !modalOtsikko || !modalSisalto) return;

  modalOtsikko.textContent = ravintola.name;
  modalSisalto.textContent = 'Ladataan...';
  modal.showModal();

  try {
    const menu = await haeMenu(ravintola.restaurant_id);
    modalSisalto.innerHTML = '';

    if (menu.length === 0) {
      modalSisalto.textContent = 'Ruokalistaa ei löytynyt.';
      return;
    }

    const lista = document.createElement('ul');
    lista.className = 'divide-y';

    menu.forEach((rivi) => {
      const li = document.createElement('li');
      li.className = 'py-2 flex justify-between gap-4';

      const vasen = document.createElement('div');
      const nimi = document.createElement('div');
      nimi.className = 'font-bold';
      nimi.textContent = rivi.food_name;
      const ruokavalio = document.createElement('div');
      ruokavalio.className = 'text-sm text-gray-600';
      ruokavalio.textContent = rivi.special_diet ?? '';
      vasen.append(nimi, ruokavalio);

      const hinta = document.createElement('div');
      const alennus = lounasTarjous();
      const lopullinen = laskeHinta(Number(rivi.price));
      hinta.textContent = `${lopullinen.toFixed(2)} €`;
      if (alennus) {
        hinta.classList.add('text-green-700', 'font-bold');
      }

      const lisaaNappi = document.createElement('button');
      lisaaNappi.textContent = 'Lisää koriin';
      lisaaNappi.className =
        'border-2 border-black rounded-md px-2 bg-white dark:bg-gray-500 cursor-pointer ' +
        'transition hover:bg-blue-600 hover:text-white ' +
        'active:scale-95 active:bg-blue-800 ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';
      lisaaNappi.addEventListener('click', () => {
        lisaaKoriin({
          food_id: rivi.food_id,
          food_name: rivi.food_name,
          price: laskeHinta(Number(rivi.price)),
          restaurant_id: ravintola.restaurant_id,
        });
      });

      li.append(vasen, hinta, lisaaNappi);
      lista.appendChild(li);
    });

    modalSisalto.appendChild(lista);
  } catch (error) {
    console.error('Menun haku epäonnistui:', error);
    modalSisalto.textContent = 'Ruokalistan haku epäonnistui.';
  }
};

const luoKortti = (ravintola: Ravintola): HTMLElement => {
  const kortti = document.createElement('div');
  kortti.className =
    'flex h-full min-w-0 flex-col rounded-lg border-2 border-zinc-400 bg-white ' +
    'dark:border-zinc-500 dark:bg-zinc-900';

  kortti.innerHTML = `
  <div class="flex-1 p-4 sm:p-5">
    <h3 class="text-base font-semibold break-words">${ravintola.name}</h3>
    <p class="mt-1 text-xs text-zinc-600 dark:text-zinc-300 break-words">
      ${ravintola.location} · ${ravintola.restaurant_type}
    </p>
    <p class="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
      ${ravintola.restaurant_description}
    </p>
  </div>
  <div class="flex flex-wrap items-center justify-between gap-3 border-t-2 border-zinc-400 px-4 py-3 sm:px-5 dark:border-zinc-500">
    <span class="text-xs text-zinc-600 dark:text-zinc-300">Lounas arkisin 10–13</span>
    <button class="ruokalista-nappi rounded-md bg-blue-700 px-3 py-1.5 text-sm font-medium text-white
                   hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">
      Ruokalista
    </button>
  </div>
`;

  const nappi = kortti.querySelector<HTMLButtonElement>('.ruokalista-nappi');
  nappi?.addEventListener('click', () => {
    avaaMenu(ravintola);
  });

  return kortti;
};

// Muistetaan haetut ravintolat, jotta kartta voidaan piirtää kun sivu avataan
let ladatutRavintolat: Ravintola[] = [];

const naytaRavintolat = async () => {
  try {
    const ravintolat = await haeRavintolat();
    ladatutRavintolat = ravintolat;
    asetaRavintolat(ravintolat);
    const sailio = document.querySelector<HTMLDivElement>('#ravintolat');
    if (!sailio) return;

    sailio.innerHTML = '';
    ravintolat.forEach((ravintola) => {
      sailio.appendChild(luoKortti(ravintola));
    });

    // Jos Ravintolat-sivu on jo auki, piirretään kartta heti
    if (location.hash === '#ravintolat') showRestaurantMap(ladatutRavintolat);
  } catch (error) {
    console.error('Haku epäonnistui:', error);
  }
};

const lounasTarjous = (): boolean => {
  const nyt = new Date();
  const paiva = nyt.getDay();
  const tunti = nyt.getHours();
  const arkipaiva = paiva >= 1 && paiva <= 5;
  return arkipaiva && tunti >= 10 && tunti < 13;
};
const laskeHinta = (hinta: number): number => {
  if (!lounasTarjous()) return hinta;
  return Math.round(hinta * 0.9 * 100) / 100;
};
alustaLogin();
alustaRegister();
alustaAdmin();
alustaProfiili();
alustaKori();
naytaRavintolat();

// ---------- Sivujen vaihto (Koti / Ravintolat / Meistä) ----------

const sivut = ['koti', 'ravintolat', 'meista', 'profiili'];

const naytaSivu = () => {
  let sivu = location.hash.slice(1);
  if (!sivut.includes(sivu)) sivu = 'koti';

  // profiili vaatii kirjautumisen
  if (sivu === 'profiili' && !localStorage.getItem('token')) {
    sivu = 'koti';
  }

  document.querySelectorAll<HTMLElement>('[data-view]').forEach((osio) => {
    osio.classList.toggle('hidden', osio.id !== `page-${sivu}`);
  });

  document
    .querySelectorAll<HTMLButtonElement>('nav button')
    .forEach((nappi) => {
      const aktiivinen = nappi.dataset.page === sivu;
      nappi.classList.toggle('bg-blue-700', aktiivinen);
      nappi.classList.toggle('bg-gray-400', !aktiivinen);
    });

  // Piirretään kartta kun Ravintolat-sivu on näkyvissä
  if (sivu === 'ravintolat' && ladatutRavintolat.length > 0) {
    showRestaurantMap(ladatutRavintolat);
  }
};

const themeBtn = document.getElementById('theme-btn') as HTMLButtonElement;

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? '☀️ Vaalea' : '🌙 Tumma';
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

const saved = localStorage.getItem('theme');
applyTheme(
  saved === 'dark' ||
    (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches),
);

themeBtn.addEventListener('click', () => {
  applyTheme(!document.documentElement.classList.contains('dark'));
});

document
  .querySelectorAll<HTMLButtonElement>('nav button[data-page]')
  .forEach((nappi) => {
    nappi.addEventListener('click', () => {
      location.hash = nappi.dataset.page!;
    });
  });

window.addEventListener('hashchange', naytaSivu);
naytaSivu();