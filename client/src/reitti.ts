import type { LatLngTuple } from 'leaflet';
import { geocode } from './map';

type Koordinaatti = LatLngTuple;

const asteetRadiaaneiksi = (asteet: number): number => (asteet * Math.PI) / 180;

export const etaisyys = (a: Koordinaatti, b: Koordinaatti): number => {
  const maanSade = 6371;

  const leveysEro = asteetRadiaaneiksi(b[0] - a[0]);
  const pituusEro = asteetRadiaaneiksi(b[1] - a[1]);

  const haversineArvo =
    Math.sin(leveysEro / 2) ** 2 +
    Math.cos(asteetRadiaaneiksi(a[0])) *
      Math.cos(asteetRadiaaneiksi(b[0])) *
      Math.sin(pituusEro / 2) ** 2;

  return 2 * maanSade * Math.asin(Math.sqrt(haversineArvo));
};

export type Toimitusreitti = {
  osuudet: { mista: string; mihin: string; km: number }[];
  yhteensaKm: number;
};

export const laskeToimitusReitti = async (
  ravintolat: { name: string; location: string }[],
  asiakkaanOsoite: string,
): Promise<Toimitusreitti | null> => {
  const pysahdykset = [
    ...ravintolat.map((ravintola) => ({
      nimi: ravintola.name,
      osoite: ravintola.location,
    })),
    { nimi: 'Asiakas', osoite: asiakkaanOsoite },
  ];

  const koordinaatit: Koordinaatti[] = [];
  for (const pysahdys of pysahdykset) {
    const sijainti = await geocode(pysahdys.osoite);
    if (!sijainti) return null;
    koordinaatit.push(sijainti);
  }

  const osuudet = [];
  let yhteensaKm = 0;
  for (let i = 0; i < koordinaatit.length - 1; i++) {
    const km = etaisyys(koordinaatit[i], koordinaatit[i + 1]);
    yhteensaKm += km;
    osuudet.push({
      mista: pysahdykset[i].nimi,
      mihin: pysahdykset[i + 1].nimi,
      km,
    });
  }

  return { osuudet, yhteensaKm };
};

const TOIMITUSNOPEUS_KMH = 10;

export const laskeToimitusAikaMin = (km: number): number =>
  Math.round((km / TOIMITUSNOPEUS_KMH) * 60);

export const muotoileAika = (minuutit: number): string => {
  if (minuutit < 60) return `${minuutit} min`;
  const tunnit = Math.floor(minuutit / 60);
  const min = minuutit % 60;
  return min === 0 ? `${tunnit} h` : `${tunnit} h ${min} min`;
};