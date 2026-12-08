# Project-UX

Projektin tarkoituksena on suunnitella Wolt-tyylinen robottitoimitussovellus, jossa asiakas
voi tilata ruokaa lähialueen ravintoloista ja saada tilauksen toimitettuna autonomisella
robotilla. Sovellus on suunnattu erityisesti henkilöille, jotka asuvat suhteellisen lähellä
ravintoloita, mutta eivät halua tai pysty käymään ravintolassa itse hakemassa tilausta.
Sovelluksen keskeinen ero tavalliseen ruoan kotiinkuljetukseen on se, että tilauksen
kuljetuksesta vastaa robotti ihmiskuljettajan sijaan. Tämä tekee palvelusta erityisen
sopivan lyhyille toimitusmatkoille, joilla robottitoimitus on käytännöllinen ja
kustannustehokas.
Yksi tärkeä kohderyhmä ovat etätyöntekijät. Etätöissä oleva henkilö voi esimerkiksi tilata
lounaan läheisestä ravintolasta poistumatta työpisteeltään. Ravintola valmistaa tilauksen,
jonka jälkeen robotti noutaa sen ja kuljettaa asiakkaalle.

- Voidaan tehdä myös mergenä main branchiin

- Kun tiimin jäsen aloittaa uuden tehtävän, hän luo main-haarasta oman erillisen haaran.
  Jokaisen haaran tulee liittyä yhteen tiettyyn tehtävään, ominaisuuteen tai virheen
  korjaukseen. Haarojen nimien tulee olla lyhyitä ja kuvaavia. Esimerkiksi
  feature/user-login, feature/payment-page tai fix/login-error kertovat
  selkeästi, mitä kyseisessä haarassa tehdään.

- APIDOCS [text](https://wkp-projekti.denmarkeast.cloudapp.azure.com/api/docs)

## Tietokannan rakenteen kuvaus

![tietokannan kuvaus](database/projektiTietokanta.png)

## Toiminnallisuuksien kuvaus

- Ravintoloita voi selata listana tai kartalla, ja niiden ruokalistoja voi
  tarkastella ravintolakohtaisesti. Arkisin klo 10–13 ruokiin lasketaan 10 %
  lounasalennus.
- Käyttäjä voi rekisteröityä ja kirjautua sisään, lisätä ruokia ostoskoriin,
  tehdä tilauksen sekä tallentaa toimitusosoitteen ja tarkastella omia
  tilauksiaan.
- Ylläpitäjä voi tarkastella ja muokata käyttäjätietoja sekä tarkastella ja
  kuitata tilauksia.
- Käyttöliittymässä on tumma ja vaalea teema sekä Meistä-sivu.
