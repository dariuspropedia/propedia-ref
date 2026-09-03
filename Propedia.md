# Propedia Reference

## Bootstrapping

```sh
sudo apt-get install -y poppler-utils
sudo apt-get install -y libreoffice-common libreoffice-writer
sudo apt-get install -y tippecanoe
sudo apt-get install -y gdal-bin
sudo npm install -g tileserver-gl
```

- **poppler-utils** — PDF rendering (`pdftoppm`) for land title / OCR helpers
- **LibreOffice** — DOCX → PDF conversion for jobs / reports
- **tippecanoe** — vector `.mbtiles` generation from GeoJSON (ETL tile builds)
- **gdal-bin** — `ogr2ogr` / `ogrinfo` for shapefile ↔ PostGIS / GeoJSON
- **tileserver-gl** — serves mbtiles to the map

### GDAL / ogr2ogr (Ubuntu)

Used by VicMap / property ETL to load shapefiles into PostGIS and export GeoJSON for tippecanoe.

**1. Install**

```sh
sudo apt-get update
sudo apt-get install -y gdal-bin

ogr2ogr --version
ogrinfo --version
```

Expect something like `GDAL 3.x.x`.

**2. Confirm PostgreSQL driver**

```sh
ogr2ogr --formats | grep -i PostgreSQL
# expect: PostgreSQL -vector- (rw+): PostgreSQL/PostGIS
```

**3. Inspect a shapefile**

```sh
ogrinfo -so PROPERTY_VIEW.shp
ogrinfo -so PROPERTY_VIEW.shp PROPERTY_VIEW
```

**4. Load shapefile into PostGIS**

Assign native GDA2020 (no transform at load — PostGIS can reproject later):

```sh
ogr2ogr -overwrite -f PostgreSQL -lco OVERWRITE=YES \
  "PG:host=127.0.0.1 port=5432 dbname=YOUR_DB user=postgres password=YOUR_PASSWORD" \
  "PROPERTY_VIEW.shp" \
  --config PG_USE_COPY YES \
  -nln gis.property_view_vic \
  -lco GEOMETRY_NAME=geom \
  -nlt PROMOTE_TO_MULTI \
  -a_srs EPSG:7844 \
  -fieldTypeToString Date
```

Or transform to WGS84 at load (needs PROJ grids if you rely on datum shift):

```sh
ogr2ogr -overwrite -f PostgreSQL -lco OVERWRITE=YES \
  "PG:host=127.0.0.1 port=5432 dbname=YOUR_DB user=postgres password=YOUR_PASSWORD" \
  "PROPERTY_VIEW.shp" \
  --config PG_USE_COPY YES \
  -nln gis.property_view_vic \
  -lco GEOMETRY_NAME=geom \
  -nlt PROMOTE_TO_MULTI \
  -s_srs EPSG:7844 -t_srs EPSG:4326 \
  -fieldTypeToString Date
```

Notes:

- If you pass `-s_srs`, newer GDAL also requires `-t_srs` (or use `-a_srs` alone to assign CRS without reprojecting).
- Attribute-only tables (`.dbf`): omit geometry flags, e.g. `PROPERTY.dbf` → `-nln gis.property_vic`.

**5. Export PostGIS → GeoJSON (for tippecanoe)**

```sh
ogr2ogr -overwrite -progress -f GeoJSON \
  "parcel_view_vic.geojson" \
  "PG:host=127.0.0.1 port=5432 dbname=YOUR_DB user=postgres password=YOUR_PASSWORD" \
  gis.parcel_view_vic \
  -t_srs EPSG:4326
```

**6. Optional env for PROJ network grids**

```sh
export PROJ_NETWORK=ON
# permanent for your shell:
echo 'export PROJ_NETWORK=ON' >> ~/.bashrc
```

For Postgres-side transforms, see the PROJ section below (`/etc/postgresql/16/main/environment`).

### PostgreSQL + PostGIS (Ubuntu)
**1. Check Ubuntu version**

```sh
cat /etc/os-release
```

Example:

```
VERSION_ID="24.04"
VERSION_CODENAME=noble
```

**2. Add PostgreSQL repository**
```sh
sudo apt update
sudo apt install -y postgresql-common ca-certificates

sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
```

**3. Install PostgreSQL 16 + PostGIS**

```sh
sudo apt update

sudo apt install -y \
  postgresql-16 \
  postgresql-client-16 \
  postgresql-16-postgis-3 \
  postgis
```

**4. Check PostgreSQL**

```sh
sudo systemctl status postgresql

psql --version
# expect something like: psql (PostgreSQL) 16.15

pg_lsclusters
# expect something like:
# Ver Cluster Port Status Owner    Data directory
# 16  main    5432 online postgres /var/lib/postgresql/16/main
```

**5. Set `postgres` user password**

Local `sudo -u postgres psql` uses peer auth and does not need a password. Set a password for TCP / app connections:

```sh
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'YOUR_PASSWORD';"
```

Ensure password auth is allowed in `/etc/postgresql/16/main/pg_hba.conf`:

```
# TYPE  DATABASE  USER  ADDRESS       METHOD
# Local Unix socket
local   all       all                 peer

# Localhost TCP
host    all       all   127.0.0.1/32  scram-sha-256
host    all       all   ::1/128       scram-sha-256

# Remote client
host    all       all   185.108.128.54/32       scram-sha-256
```

Then reload:

```sh
sudo systemctl reload postgresql@16-main
sudo systemctl restart postgresql@16-main
# or: sudo systemctl reload postgresql
```

**6. Test PostGIS**

Create a dedicated database (do not enable PostGIS only in the default `postgres` maintenance DB):

```sh
sudo -u postgres psql
```

```sql
CREATE DATABASE gisdb;
\c gisdb
CREATE EXTENSION postgis;
SELECT PostGIS_Full_Version();
```

Expect output similar to `POSTGIS="3.x.x" ...`.

**7. PROJ / GDA grids (for VicMap transforms)**

See [PostGIS / PROJ — GDA2020 → WGS84 on Ubuntu](#postgis--proj--gda2020--wgs84-on-ubuntu) below. On Ubuntu, set `PROJ_NETWORK=ON` in `/etc/postgresql/16/main/environment` (not only systemd), install AU grids, and restart the cluster.

**Useful paths (Ubuntu package layout)**

| Path | Purpose |
|------|---------|
| `/etc/postgresql/16/main/postgresql.conf` | Server config |
| `/etc/postgresql/16/main/pg_hba.conf` | Auth |
| `/etc/postgresql/16/main/environment` | Env vars for postmaster (`PROJ_NETWORK`, `PROJ_DATA`) |
| `/var/lib/postgresql/16/main` | Data directory |

### gdown (Google Drive downloads)

**Requires Python 3 + pip:**
```sh
sudo apt-get install -y python3 python3-pip python3-venv
```

**Install (pick one):**
```sh
# System / user install
pip3 install --user gdown

# Or into a venv (recommended on Ubuntu 22.04+ if pip blocks system installs)
python3 -m venv ~/venvs/gdown
source ~/venvs/gdown/bin/activate
pip install gdown
```

Ensure `~/.local/bin` (or the venv `bin`) is on `PATH`:

```sh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
gdown --version
```

**Usage:**

```sh
# Single file (share link or file id)
gdown 'https://drive.google.com/uc?id=FILE_ID' -O outfile.zip
gdown FILE_ID -O outfile.zip

# Folder (needs folder id from the Drive URL)
gdown --folder 'https://drive.google.com/drive/folders/FOLDER_ID' -O ./download_dir
```

**Notes:**

- File/folder must be shared as **Anyone with the link** (or your Google account if using cookies).
- Large / quota-hit files may fail with a Google virus-scan warning — retry with `gdown --fuzzy 'SHARE_URL'`.
- On servers, prefer a venv so `pip` does not conflict with apt-managed Python packages.

---

## Cash Equivalent — How It Is Calculated

**Short answer:** It is **not** auto-calculated as you type. You click the **refresh** button next to the Cash Equivalent field to run the calculation.

### When it applies

| Condition | Behavior |
|-----------|----------|
| **Payment terms** = “Deferred terms” (`settlement_term_type_id === 3`) | Calculates via XNPV |
| Any other payment type (Cash, N/A) | Sets `cash_equivalent` to `null` |
| **Property type** | Field only appears in the **Subdivision** panel (Vacant Land / Development Site, type `220`) |

### What you need filled in

1. **Sale price** (`sale_price`)
2. **Sale date** (`sale_dt`)
3. **Discount/Interest rate** (`discount_rate_in_percent`) — e.g. `5` means 5%
4. **Settlement schedule** — up to 6 rows (deposit + payments), each with:
   - **% of sale price**
   - **Months** from sale date

Rows with **0%** are skipped.

### Calculation steps

1. **Payment amounts** (`termPrice`)  
   For each non-zero row:  
   `sale_price × (percent / 100)`  
   GST handling depends on `gst_included` (ex-GST vs incl-GST).

2. **Due dates** (`termDate`)  
   For each row: sale date + N months, then **end of that month**.

3. **Present value** (`xnpv`)  
   Discounts each payment back to the first payment date:

   ```
   NPV = Σ ( payment / (1 + rate)^(days/365) )
   ```

   - `rate` = `discount_rate_in_percent / 100`
   - `days` = days between that payment’s due date and the earliest due date

4. Result is written to **`cash_equivalent`**.

### Where it lives in code

- **Trigger:** `updateCashEquivalent()` in `propedia-fe-ckc/src/components/forms/SalesForm.vue` (refresh button)
- **Helpers:** `termPrice`, `termDate`, `xnpv` in `propedia-fe-ckc/src/helper/comp.js`
- **Storage:** saved on the comp record; API does **not** recalculate it

### Usage downstream

Reporting uses `cash_equivalent` when present (e.g. subdivision reports), otherwise falls back to `sale_price`.

---

## Lettable Area & Ground Lease

When **Existing Rights of Transfer** (tenure type) is **Ground Lease**, the field is **hidden** and **optional**. This applies to **all companies**.

### When it applies

| Condition | Lettable Area visibility | Required? |
|-----------|--------------------------|-----------|
| **Lease comp** + any tenure type **except** Ground Lease | Shown | Yes |
| **Lease comp** + **Ground Lease** (`existing_rights_of_transfer_id === 4`) | Hidden | No |
| **Sales comp** | Hidden | Per existing sales rules |


---

## Tenancy Schedule — Staging Examples

Example addresses on staging:

- `2 MILL PLACE MELBOURNE VIC 3000`
- `1 BERRY STREET HUSKISSON NSW 2540`

---

## PostGIS / PROJ — GDA2020 → WGS84 on Ubuntu
1. Install PROJ
```sh
sudo apt update
sudo apt install -y proj-bin proj-data libproj-dev
projinfo EPSG:4283 >/dev/null && echo "PROJ OK"
```
2. Install Australian GDA94→GDA2020 grids
```sh
cd /tmp
sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal.tif \
  https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal.tif

sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal_and_distortion.tif \
  https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal_and_distortion.tif

# optional (islands only)
# sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal_christmas_island.tif \
#   https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal_christmas_island.tif
# sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal_cocos_island.tif \
#   https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal_cocos_island.tif

ls -lh /usr/share/proj/au_icsm_GDA94_GDA2020*.tif
```
3. Verify grids are visible
```sh
projinfo -s EPSG:4283 -t EPSG:7844 --spatial-test intersects --summary
```
CLI check (lat lon, needs Z for cct):
```sh
echo "-37.80507 144.97393 0" | cct +proj=pipeline \
  +step +proj=axisswap +order=2,1 \
  +step +proj=unitconvert +xy_in=deg +xy_out=rad \
  +step +proj=hgridshift +grids=au_icsm_GDA94_GDA2020_conformal_and_distortion.tif \
  +step +proj=unitconvert +xy_in=rad +xy_out=deg \
  +step +proj=axisswap +order=2,1
```

4. Make PostGIS see the same grids
```sh
sudo systemctl restart postgresql
```
Confirm in SQL:
```sh
SELECT PostGIS_Full_Version();  -- should mention PROJ="9.x" ... DATABASE_PATH=/usr/share/proj/proj.db
```

5. Correct PostGIS test (this is the one that “works”)
```sql
-- shift itself
SELECT ST_AsText(
  ST_Transform(ST_SetSRID(ST_MakePoint(144.97393, -37.80507), 4283), 7844)
);
-- expect something like: POINT(144.97393593... -37.80505683...)

-- distance in metres
SELECT ST_DistanceSphere(
  ST_SetSRID(ST_MakePoint(144.97393, -37.80507), 4326),
  ST_SetSRID(
    ST_Transform(ST_SetSRID(ST_MakePoint(144.97393, -37.80507), 4283), 7844),
    4326
  )
) AS gda94_vs_gda2020_m;
-- expect ~0.001–0.002 m at Melbourne (tiny); elsewhere in AU often ~1–2 m
```