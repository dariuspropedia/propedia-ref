**- Terms or Fields**
- Sales Comp
    - Existing Rights of Transfer (`Dropdown`)

    - Sale Price (`Required` | `Integer`)

    - Sale Date (`Required` | `Date`)

    - GST Included (`Bool`)

    - Apportioned Land Value (`Decimal`)<br>
        `Industrial`

    - Apportioned Building Value (`Decimal`)<br>
        `Industrial`

    - Apportioned Dwelling Value (`Decimal`)<br>
        `Residential`

    - Apportioned Secondary Improvement (`Decimal`)<br>
        `Residential`

    - Dwelling Status (`Dropdown`)

    - Purchasers (`Contact`)

    - Vendors (`Contact`)

    - Turnover (`Decimal`)<br>
        `Hospitality`

    - Net Operating Profit (EBITDAR) (`Decimal`)<br>
        `Hospitality`

    - Net Operating Profit (EBITDA) (`Decimal`)<br>
        `Hospitality`

    - Multiplier (`Decimal`)<br>
        `Hospitality`

    - Cash Equivalent (`Decimal`)<br>
        `Vacant Land/Development Site`

    - Biodiversity Offset Obligation (`Decimal`)<br>
        `Vacant Land/Development Site`

    - Extraneous Site Works (`Decimal`)<br>
        `Vacant Land/Development Site`

    - Contamination Remediation (`Decimal`)<br>
        `Vacant Land/Development Site`

    - Archaeological Salvage Works (`Decimal`)<br>
        `Vacant Land/Development Site`

    - Other Adjustment (`Decimal`)<br>
        `Vacant Land/Development Site`
    
    - Payment Details / Terms of Sale

    - Sale Status (`Dropdown`)

    - Ownership Transfer (%) (`Decimal`)

    - Tenure Type (`Required` | `Dropdown`)

    - Potential Income / Market Rent (`Integer`)

    - Recoverable Outgoings (`Integer`)

    - Total Outgoings (`Integer`)

    - Passing Rent (`Integer`)<br>
        Tenanted Investment Only

    - Effective Date (`Date`)<br>
        Tenanted Investment Only

    - Market Recoverable Outgoings (`Integer`)<br>

    - Market Total Outgoings (`Integer`)<br>

    - Market Free Rent Period (`Decimal`)

    - Market Percent Incentives (`Decimal`)

    - Market Notional Lease Term (`Decimal`)<br>

    - Market Adjustment (`Integer`)

    - Market Adjustment Comment (`Text`)

    - Market Wale (`Decimal`)

    - Market IRR (`Decimal`)

    - Expense Structure<br>
        Tenanted Investment Only

    - Security Deposit<br>
        Tenanted Investment Only

    - Make Good (`Dropdown`)<br>
        Tenanted Investment Only

    - Lessee (`Contact`)<br>
        Tenanted Investment Only

    - Lessor (`Contact`)<br>
        Tenanted Investment Only

    - Analysis Comment (`Text`)

    - Description (`Required` | `Text`)

    - Sources (`Required`)

    <br>

    - Sale Price GST Excl (<i>`Sys Calc`</i>)

    - Gross Income (<i>`Sys Calc`</i>)<br>
        `Passing Rent + Recoverable Outgoings`

    - Net Income (<i>`Sys Calc`</i>)<br>
        `Gross Income - Total Outgoings`

    - Market Gross Income (<i>`Sys Calc`</i>)<br>
        `Market Rent + Market Recoverable Outgoings`

    - Market Net Income (<i>`Sys Calc`</i>)<br>
        `Market Gross Income - Market Total Outgoings`
    
    - Initial Yield / Capitalization Rate (%) (<i>`Sys Calc`</i>)<br>
        `Adjusted Sale Price / NOP (EBITDA) x 100` - For Hospitality only<br>
        `Net Income / Sale Price x 100` - For other property types<br>

    - Reversionary Yield (%) (<i>`Sys Calc`</i>)<br>
        `Market Net Income / Sale Price x 100`

    - Market Adjustment 1 (<i>`Sys Calc`</i>)<br>
        `Market Gross Income x Market Free Rent Period in Years`

    - Market Adjustment 2 (<i>`Sys Calc`</i>)<br>
        `Market Gross Income x Market Percent Incentives`

    - Market Adjustment Total (<i>`Sys Calc`</i>)<br>
        `Market Adjustment 1 + Market Adjustment 2 + Market Adjustment`

    - Equivalent Market Yield (%) (<i>`Sys Calc`</i>)<br>
        `Market Net Income / (Sale Price + Market Adjustment Total) x 100`

    - Building Area Rate (<i>`Sys Calc`</i>)<br>
        `Sale Price / Building Area`<br>

    - Building Area Rate (<i>`Sys Calc`</i>)<br>
        `Sale Price / Building Area`<br>

    - Land Area Rate (<i>`Sys Calc`</i>)<br>
        `Sale Price / Land Area`<br>

    - Developable Area Rate (<i>`Sys Calc`</i>)<br>
        `Sale Price / Developable Area`<br>

    - Childcare Places Rate (<i>`Sys Calc`</i>)<br>
        `Sale Price / Number of Childcare Places`<br>

- Lease Comp
    - Gross Income (Sys Calc)<br>
        `Commencing Rent + Recoverable Outgoings`

    - Net Income (Sys Calc)<br>
        `Gross Income - Total Outgoings`

    - Base Rent Land Area (Sys Calc)<br>
        `Commencing Rent / Land Area`

    - Base Rent Building Area (Sys Calc)<br>
        `Commencing Rent / Building Area`

    - Base Rent Per Month (Sys Calc)<br>
        `Commencing Rent / 12`

    - Childcare Places Rate (Sys Calc)<br>
        `Commencing Rent / Number of Childcare Places`

**- Building Area & Land Area**<br>
1. Building<br>
    &ndash; Sale<br>

    * Existing Rights of Transfer == Strata/Unit<br>
    <i>Required</i><br>
    * Else<br>
    <i>Optional</i><br>

    &ndash; Lease<br>
    * All Cases<br>
    <i>Required</i><br>
2. Land<br>
    &ndash; Sale<br>
    
    * Existing Rights of Transfer != Strata/Unit<br>
    <i>Required</i><br>
    * Else<br>
    <i>Optional</i><br>

    &ndash; Lease<br>
    * All Cases<br>
    <i>Optional</i><br>

**- Property types of individual profiles**<br>
`type_ids` of individual profile should be the `type_ids` of combined building profile

**- `zone`, `overlay`, `volume`, `folio`, `lot`, `section` and `plan` of individual profiles**<br>
We assign above attributes individually

**Tenanted Investment & Lease**<br>
When adding a sale record, ONLY when its tenanted investment, its indicating there is 1 or more Leases (meaning there is 1 or more Tenant)<br>
The selection of Single Tenant or Multiple Tenant only for Sales to indicate if there are 1 Lease or more than 1 Leases.<br>
Single Tenant = 1 Lease = occupied 100% of the space of address selected whether its Single Address or Multiple Addresses.<br>
Multiple Tenant = more than 1 Leases = the Tenant of each Lease occupies portion of the address selected whether its Single Address or Multiple Addreses<br>

In a sale record, flagging Single Tenant is the same as in a Lease saying its NOT Partial (keep the partial checkbox unchecked). Flagging Multiple Tenant is the same as in a Lease saying the tenant of a Lease is Partial. “Multiple Tenant” selection is almost equivalent to “Occupies part of building premises” checkbox

If you choose SINGLE Tenant, then by default you really can only add 1 Lease, because SINGLE Tenant meaning 1 Lease Only.<br>
So when adding a Lease, by default, all the addressses should be selected already.

Whatever single or multi tenant, the rule we choose if it is single property lease or multi property lease is the number of addresses selected

- Rules on Occupies Part of Building, Address Label ID and Prefix<br>
    - Sales Form:<br>
        - A) **SINGLE Address**, **Single Tenant**<br>
            Occupies Part of Building Checkbox: <u>UNCHECKED</u>, <u>DISABLED</u><br>
        - B) **SINGLE Address**, **Multiple Tenants**<br>
            Occupies Part of Building Checkbox: <u>CHECKED</u>, <u>DISABLED</u><br>
        - C) **MUTIPLE Addresses**, **Single Tenant**<br>
            Occupies Part of Building Checkbox: <u>UNCHECKED</u>, <u>DISABLED</u><br>
        - D) **MUTIPLE Addresses**, **Multiple Tenants**<br>
            Occupies Part of Building Checkbox: <u>CHECKED</u>, <u>ENABLED</u><br>

    - Lease Form:<br>
        Occupies Part of Building checkbox: <u>UNCHECKED</u>, <u>ENABLED</u>

**The BASE RULE when adding a lease comp as part of tenanted investment**<br>
- User must EITHER input:<br>
    - A) Passing Rent AND Effective Date<br>
    OR<br>
    - B) Commencing Rent AND Commencement Date<br>
- When Property Type = Hospitality<br>
    "This property is valued by our firm..." CHECKBOX appears!!!!!
    - When the CHECKBOX is UNCHECKED (by default)
        User DOES NOT NEED to enter any of Passing Rent, Effective Date, Commencing Rent, Commencement Date (meaning all 4 input field can be empty)
    - When the CHECKBOX is CHECKED, apply the BASE RULE mentioned on top

**Tenancy Schedule save as a lease**<br>
Lets say 1st Review Date is EndOfMonth(Commencement Date) + 12 months<br>
if Sale Date is before 1st Review date, then Passing Rent is regarded as Commencing Rent<br>
if Sale Date is after 1st Review date, then Passing Rent is regarded as Passing Rent<br>

When passing rent is regarded as passing rent, effective date is mandatory field. Use Sale Date for effective date<br>

**Lease comp concepts**
passing rent represents the rental amount of the present day, effective date is date when passing rent is obtained. Commencing rent is never a good indicator of what rent the tenant is currently paying because lease maybe commenced many years ago