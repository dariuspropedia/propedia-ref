# Staging Test Addresses

Addresses for testing address search, property polygons, zones, overlays and residential density on **staging**.

Taken from the staging database's current address data (GNAF 2026_v1). All are whole street addresses (no unit numbers).

- **With polygon:** the address is linked to a property shape, so the map and input form show its boundary.
- **Without polygon:** the address has no linked property shape, so no boundary is shown.
- **Multiple polygons:** the address's property is made up of 2 or more separate shapes (the number of parts is shown in brackets).

## VIC

| Case | Address | Codes |
| --- | --- | --- |
| With polygon | 3 MACKIE LANE KORUMBURRA VIC 3950 | |
| With polygon | 24 STATION STREET KORUMBURRA VIC 3950 | |
| With polygon | 9 HAWKINS STREET KORUMBURRA VIC 3950 | |
| Without polygon | 36 JUMBUNNA ROAD KORUMBURRA VIC 3950 | |
| Without polygon | 18 HIGHBURY GROVE KEW VIC 3101 | |
| Without polygon | 2 MILLER GROVE KEW VIC 3101 | |
| Multiple polygons | 132 KATAMATITE-NATHALIA ROAD NATHALIA VIC 3638 | (2) |
| Multiple polygons | 65 PHELANS ROAD NERRENA VIC 3953 | (2) |
| Multiple polygons | 690 LAKE ROAD NATIMUK VIC 3409 | (3) |
| With zone codes | 10 RIFLEBUTTS ROAD KORUMBURRA VIC 3950 | Zone: GRZ1 |
| With zone codes | 60 BRIDGE STREET KORUMBURRA VIC 3950 | Zone: GRZ1 |
| With zone codes | 65 STEDMANS ROAD KORUMBURRA VIC 3950 | Zone: RAZ |
| With overlay codes | 244 KORUMBURRA-BENA ROAD KORUMBURRA VIC 3950 | Overlays: EMO1, ESO2 |
| With overlay codes | 8 KORUMBURRA-WARRAGUL ROAD KORUMBURRA VIC 3950 | Overlay: ESO8 |
| With overlay codes | 940 KORUMBURRA SOUTH ROAD KORUMBURRA VIC 3950 | Overlay: EMO1 |

## NSW

| Case | Address |
| --- | --- |
| With polygon | 11-13 CLARENCE AVENUE DEE WHY NSW 2099 |
| With polygon | 13A CREST ROAD ARMIDALE NSW 2350 |
| With polygon | 67 MALPAS STREET GUYRA NSW 2365 |
| Without polygon | 26 PEARSON STREET GUYRA NSW 2365 |
| Without polygon | 23 WHITE STREET GUYRA NSW 2365 |
| Without polygon | 22 LLANGOTHLIN ROAD GUYRA NSW 2365 |
| Multiple polygons | 231 UPPER COLO ROAD WHEENY CREEK NSW 2758 (2) |
| Multiple polygons | 8261 GOODOOGA ROAD GOODOOGA NSW 2838 (3) |
| Multiple polygons | 196 PEARCES CREEK ROAD ALSTONVILLE NSW 2477 (2) |

## ACT

| Case | Address |
| --- | --- |
| With polygon | 49 FAIRWEATHER CIRCUIT LYNEHAM ACT 2602 |
| With polygon | 48 MEDWORTH CRESCENT LYNEHAM ACT 2602 |
| With polygon | 23 FERNYHOUGH CRESCENT LYNEHAM ACT 2602 |
| Without polygon | 1 WILMOT CRESCENT FORREST ACT 2603 |
| Without polygon | 12 TISHLER STREET WRIGHT ACT 2611 |
| Without polygon | 15 STEVE IRWIN AVENUE WRIGHT ACT 2611 |
| Multiple polygons | 28A BANGALAY CRESCENT RIVETT ACT 2611 (2) |
| Multiple polygons | 44 CORKERY CRESCENT TAYLOR ACT 2913 (2) |
| Multiple polygons | 81 MCWHAE CIRCUIT WANNIASSA ACT 2903 (2) |

## QLD

| Case | Address | Codes |
| --- | --- | --- |
| With polygon | 32 PAULS ROAD UPPER CABOOLTURE QLD 4510 | |
| With polygon | 10 FLOW CLOSE TRINITY BEACH QLD 4879 | |
| With polygon | 14 KERANG STREET COOMERA QLD 4209 | |
| Without polygon | 2040 WOOD STREET D'AGUILAR QLD 4514 | |
| Without polygon | 479 RIVERSIDE DRIVE PINE MOUNTAIN QLD 4306 | |
| Without polygon | 3 BLACKWELL STREET TANNUM SANDS QLD 4680 | |
| Multiple polygons | 2840 MANUMBAR ROAD ELGIN VALE QLD 4615 | (2) |
| Multiple polygons | 27 JENYOR STREET COOLUM BEACH QLD 4573 | (3) |
| Multiple polygons | 3354 COLLAROY TIERAWOOMBA ROAD COLLAROY QLD 4707 | (4) |
| Residential density and zone | 170 BRISBANE ROAD ARUNDEL QLD 4214 | Density: RD3. Zone: Gold Coast City, Mixed use |
| Residential density and zone | 20 EMERTON CRESCENT ROBINA QLD 4226 | Density: RD3. Zone: Gold Coast City, Medium density residential |
| Residential density and zone | 35 ALLANDALE ENTRANCE MERMAID WATERS QLD 4218 | Density: RD1. Zone: Gold Coast City, Low density residential |

## Note

These were correct for the staging data in December 2026. When the address or property data is updated to a new version, an address can gain or lose its polygon, and zones and overlays can change. Re-check an address that stops behaving as listed.
