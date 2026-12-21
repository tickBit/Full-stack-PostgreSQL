# React, Python ja PostgreSQL -demoprojekti

Pieni kuvagalleriasovellus. Frontend ajetaan paikallisesti ja backend sekä PostgreSQL Docker Compose -konteissa.

## Vaatimukset

- Docker Desktop tai Docker Engine Compose-tuella
- Node.js ja npm

## Käynnistä backend ja tietokanta

1. Avaa terminaali projektin `backend`-hakemistossa.
2. Kopioi esimerkkiasetukset `.env`-tiedostoksi:

   ```powershell
   Copy-Item .env.example .env
   ```

   Vaihda halutessasi `.env`-tiedoston PostgreSQL-salasana. Päivitä sama arvo myös `DATABASE_URL`-riville.

3. Rakenna backend-kuva ja käynnistä palvelut:

   ```sh
   docker compose up --build
   ```

Backendin API on osoitteessa `http://localhost:5000`. PostgreSQL kuuntelee portissa `5432`.

Kontit voi käynnistää taustalle komennolla `docker compose up --build -d`. Lokit näet komennolla `docker compose logs -f`; pysäytä palvelut komennolla `docker compose down`.

## Käynnistä frontend

Avaa toinen terminaali projektin `frontend`-hakemistossa ja suorita:

```sh
npm install
npm start
```

Frontend avautuu osoitteeseen `http://localhost:5173`. Se käyttää backendia osoitteessa `http://localhost:5000`.

## Tietokannan tiedot

PostgreSQL-tiedot säilyvät Docker-volyymissa `pgdata`, vaikka kontit pysäytetään tai poistetaan. Demotietokannan ja sen kaiken sisällön voi poistaa komennolla:

```sh
docker compose down -v
```
## Kuva

<img width="1920" height="880" alt="Flask-image-gallery" src="https://github.com/user-attachments/assets/44235e1a-1da6-45c6-92fb-bae1d11810c2" />
