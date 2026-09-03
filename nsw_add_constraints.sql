-- property_lot table
ALTER TABLE nsw.property_lot ADD CONSTRAINT property_lot_pk PRIMARY KEY (objectid);
CREATE INDEX nsw_property_lot_cadid_ind ON nsw.property_lot (cadid);
CREATE INDEX nsw_property_lot_propid_ind ON nsw.property_lot (propid);

-- lot_merged table
-- CREATE INDEX nsw_lot_merged_gid_ind ON nsw.lot_merged (gid);

-- property_merged table
CREATE INDEX nsw_property_merged_propid_ind ON nsw.property_merged (propid);
ALTER TABLE nsw.property_merged RENAME COLUMN wkb_geometry TO geom;