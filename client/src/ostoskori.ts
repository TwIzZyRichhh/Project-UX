export type Ostos = {
  food_id: number;
  food_name: string;
  price: number;
  restaurant_id: number;
  maara: number;
};

const AVAIN = 'ostoskori';

export const haeKori = (): Ostos[] => {
  try {
    const rawData = localStorage.getItem(AVAIN);
    return rawData ? (JSON.parse(rawData) as Ostos[]) : [];
  } catch {
    return [];
  }
};

const tallennaKori = (kori: Ostos[]) => {
  localStorage.setItem(AVAIN, JSON.stringify(kori));
  window.dispatchEvent(new Event('kori-muuttui'));
};

export const lisaaKoriin = (tuote: Omit<Ostos, 'maara'>) => {
  const kori = haeKori();
  const olemassa = kori.find((ruoka) => ruoka.food_id === tuote.food_id);
  if (olemassa) olemassa.maara += 1;
  else kori.push({...tuote, maara: 1});
  tallennaKori(kori);
};

export const poistaKorista = (foodId: number) => {
    tallennaKori(haeKori().filter((ruoka) => ruoka.food_id !== foodId))
};

export const muutaMaaraa = (foodId: number, muutos: number) => {
    const kori = haeKori()
    .map((ruoka) => (ruoka.food_id === foodId ? {...ruoka, maara: ruoka.maara + muutos} : ruoka))
    .filter((ruoka) => ruoka.maara > 0);
    tallennaKori(kori)
};

export const tyhjennaKori = () => tallennaKori([]);