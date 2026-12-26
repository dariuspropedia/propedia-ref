# Server Setup

How to prepare an Ubuntu server for Propedia: the system packages the API and ETL jobs need, PostgreSQL with PostGIS, coordinate grids, and the map tile server.

## Bootstrapping

```sh
sudo apt-get install -y poppler-utils
sudo apt-get install -y libreoffice-common libreoffice-writer
sudo apt-get install -y tippecanoe
sudo apt-get install -y gdal-bin
```

- **poppler-utils** — PDF rendering (`pdftoppm`) for land title / OCR helpers
- **LibreOffice** — DOCX → PDF conversion for jobs / reports
- **tippecanoe** — vector `.mbtiles` generation from GeoJSON (ETL tile builds)
- **gdal-bin** — `ogr2ogr` / `ogrinfo` for shapefile ↔ PostGIS / GeoJSON
- **tileserver-gl** — serves `.mbtiles` to the map (see below)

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

For Postgres-side transforms, see the PROJ section below (`/etc/postgresql/16/main/environment`).

### tippecanoe (Ubuntu)
**1. Install from apt**

```sh
sudo apt-get update
sudo apt-get install -y tippecanoe

tippecanoe --version
which tippecanoe
```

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

Enable PostgreSQL to listen remotely in `/etc/postgresql/16/main/postgresql.conf`
```
listen_addresses = '*'
port = 5432
```

Then reload:

```sh
sudo systemctl reload postgresql
sudo systemctl restart postgresql
```

**6. Test PostGIS**

Create a dedicated database (do not enable PostGIS only in the default `postgres` maintenance DB):

```sh
sudo -u postgres psql
```

```sql
CREATE DATABASE propedia;
\c propedia
CREATE EXTENSION postgis;
SELECT PostGIS_Full_Version();
```

Expect output similar to `POSTGIS="3.x.x" ...`.

**7. PROJ / GDA grids**

Install PROJ
```sh
sudo apt update
sudo apt install -y proj-bin proj-data libproj-dev
projinfo EPSG:4283 >/dev/null && echo "PROJ OK"
```

Install Australian GDA94→GDA2020 grids
```sh
sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal.tif \
  https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal.tif

sudo curl -L -o /usr/share/proj/au_icsm_GDA94_GDA2020_conformal_and_distortion.tif \
  https://cdn.proj.org/au_icsm_GDA94_GDA2020_conformal_and_distortion.tif

ls -lh /usr/share/proj/au_icsm_GDA94_GDA2020*.tif
```

Verify grids are visible
```sh
projinfo -s EPSG:4283 -t EPSG:7844 --spatial-test intersects --summary
```
You want no at least one grid missing on 8446 / 8447:

Make PostGIS see the same grids
```sh
sudo systemctl restart postgresql
```

Correct PostGIS test (this is the one that “works”)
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

### gdown (Google Drive downloads)

**1. Requires Python 3 + pip**
```sh
sudo apt-get install -y python3 python3-pip python3-venv
```

**2. Install**
```sh
python3 -m venv ~/venvs/gdown
source ~/venvs/gdown/bin/activate
pip install gdown
```

**3. Usage:**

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

### tileserver-gl
**1. Prerequisites — Node.js (LTS)**

`tileserver-gl` is an npm package. Install Node 20 LTS if needed:

```sh
# Option A: NodeSource (example for Node 20)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

node -v   # v20.x
npm -v
```

**2. Install tileserver-gl globally**

```sh
sudo npm install -g tileserver-gl

tileserver-gl --help
# or:
which tileserver-gl
```

Native deps (canvas / GL) sometimes fail on minimal servers. If install errors, try:

```sh
sudo apt-get install -y build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
sudo npm install -g tileserver-gl
```

Or use the lighter light build (no MapLibre GL native stack):

```sh
sudo npm install -g tileserver-gl-light
```

---

## AWS Pricing Concern

### Disk size and cost (EBS)

The server's disk is a **gp3** EBS volume in **Sydney (ap-southeast-2)**, with 3000 IOPS and 125 MB/s.

- gp3 storage in Sydney costs about **US$0.096 per GB-month**.
- 3000 IOPS and 125 MB/s are gp3's free baseline. A bigger disk adds no performance charge. You pay extra only if you provision IOPS or throughput above the baseline.

| Size    | Monthly cost | Change from 500 GB |
|---------|--------------|--------------------|
| 500 GB  | ~$48         | —                  |
| 750 GB  | ~$72         | +$24/month         |
| 1000 GB | ~$96         | +$48/month (~$576/year) |

**Snapshots / AWS Backup** cost about **US$0.055 per GB-month** for the data actually stored. That cost grows as data is added, not when the disk gets bigger.

**Before resizing**

- **EBS volumes cannot shrink.** Going back to a smaller size means creating a new volume and copying the data over, so grow in steps (for example 500 → 750 GB) rather than jumping straight to the largest size.
- Check usage first (`df -h /`) and clean up what can go, such as old `.mbtiles` builds and leftover ETL / GIS downloads.

**Resizing** (online, no downtime)

1. In the AWS console, go to EC2 → Volumes → select the volume → Modify → enter the new size. Wait until the state shows `optimizing` or `completed`.
2. On the server, grow the partition and filesystem:

```sh
lsblk                          # confirm device/partition names
sudo growpart /dev/nvme0n1 1
sudo resize2fs /dev/root
df -h /                        # confirm the new size
```
