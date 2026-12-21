# Business Rules

The current requirements, calculations and business logic in Propedia. Check here before changing how a feature behaves, and update the section when a rule changes.

## Contents

- [Building Area Requirements](#building-area-requirements): which property types need an area, Agriculture improvements, Ground Lease
- [Cash Equivalent](#cash-equivalent--how-it-is-calculated): how it is calculated for deferred settlement terms
- [Tenancy Schedule: Staging Examples](#tenancy-schedule--staging-examples)

---

## Building Area Requirements

Applies to the Building section of the Sales and Lease input forms.

The Building section has two kinds of area:

- **Total area**: one figure for the whole building, labelled **Building Area** for Residential and **Lettable Area** for all other types.
- **Itemised areas**: a list of individual spaces or buildings, each with a type and an area. For Agriculture this list is called **Improvements**; for every other type it is called **Area Breakdown**.

### Itemised areas (Improvements / Area Breakdown)

| Property type | List shown | Type | Area | Description |
| --- | --- | --- | --- | --- |
| Agriculture & Farming (company has Agri enabled) | Improvements | Required | **Optional** | Required when type is Other |
| Agriculture & Farming (company without Agri enabled) | Area Breakdown | Required | Required | Required when type is Other |
| All other types: Office, Industrial, Retail, Residential, Hospitality, Car Park, Childcare, Healthcare, Vacant Land/Development Site | Area Breakdown | Required | Required | Required when type is Other |

**Possible reasons:**

- **Agriculture, Area optional.** On a farm the valuer usually knows what each improvement is (Residence, Cottage, Quarters, Hay Shed, sheds) and its value, but often not its floor area. The value is entered in the Summation instead, so an improvement must be accepted without an area. An improvement with no area still shows on the comp, with "-" for the area.
- **Other types, Area required.** Commercial and residential analysis is done on rates per m², so an itemised space without an area can't be analysed or compared.
- **Description for Other.** "Other" says nothing about what the space is, so the description is what appears in the comp and the report.
- **Agri not enabled.** Agriculture handling is a company feature. Without it, an Agriculture comp is treated like any other type.

### Total area (Building Area / Lettable Area)

| Situation | Total area |
| --- | --- |
| Agriculture & Farming | Not shown |
| Ground Lease (Existing Rights of Transfer), any property type, all companies | Not shown, not required |
| Sale of a Strata/Unit | Required |
| Other sales | Optional |
| Lease (other than Agriculture or Ground Lease) | Required |

**Possible reasons:**

- **Agriculture.** A farm is measured by land (hectares, carrying capacity) and itemised improvements, not by one building area.
- **Ground Lease.** Only the land is leased, so there is no building area to record.
- **Strata/Unit sales.** The unit's area is the main basis for comparing strata sales.
- **Leases.** Rent is analysed per m², so the lettable area is needed.
- **Other sales.** The area isn't always known at the time of the sale, so it isn't enforced.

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

## Tenancy Schedule — Staging Examples

Example addresses on staging:

- `2 MILL PLACE MELBOURNE VIC 3000`
- `1 BERRY STREET HUSKISSON NSW 2540`
