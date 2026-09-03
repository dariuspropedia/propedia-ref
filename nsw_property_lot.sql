-- ----------------------------
-- Table structure for property_lot
-- ----------------------------
DROP TABLE IF EXISTS "nsw"."property_lot";
CREATE TABLE "nsw"."property_lot" (
  "objectid" integer,
  "msoid" integer,
  "createdate" varchar(255),
  "propertyoid" integer,
  "propid" integer,
  "contributororigin" integer,
  "contributorid" integer,
  "cadid" integer,
  "planlabel" varchar(255),
  "plannumber" integer,
  "sectionnumber" varchar(255),
  "lotnumber" integer,
  "ptlotsecpn" varchar(255),
  "sppropid" varchar(255),
  "propidtype" integer,
  "startdate" varchar(255),
  "enddate" varchar(255),
  "lastupdate" varchar(255),
  "lastupdatestring" varchar(255)
);
