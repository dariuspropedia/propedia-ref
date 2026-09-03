1. Create postgres database and gnaf schema
2. Popoulate ***gnaf***, ***vm*** tables and create addresses table with proper constraints and index
    - Execute `create_gnaf_tables_ansi.sql` file
    - Run `npm run dev:populate-gnaf-addresses`
    - Execute `add_constraints.sql` file
    - Execute `addresses_from_address_detail.sql` file