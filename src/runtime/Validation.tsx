import React, { useEffect, useState, useRef } from "react";
import { loadArcGISJSAPIModules } from "jimu-arcgis";

interface ValidationProps {
  parcelIds: string[];
  county: string;
  onValidationComplete: (result: {
    found: string[];
    notFound: string[];
  }) => void;
}

const countyNameToCode: { [key: string]: string } = {
  King: "33",
  Kitsap: "35",
  Pierce: "53",
  Lewis: "41",
};

const Validation: React.FC<ValidationProps> = ({
  parcelIds,
  county,
  onValidationComplete,
}) => {
  const [loading, setLoading] = useState(false);
  const [foundParcels, setFoundParcels] = useState<string[]>([]);
  const [notFoundParcels, setNotFoundParcels] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 🛑 Track if validation already happened for current inputs
  const hasValidatedRef = useRef(false);

  useEffect(() => {
    // Reset flag only once when parcelIds or county changes
    hasValidatedRef.current = false;

    const loadAndQuery = async () => {
      setLoading(true);
      setError(null);
      // DO NOT reset hasValidatedRef here!

      try {
        const countyCode = countyNameToCode[county];
        if (!countyCode) {
          throw new Error(`County code not found for county: ${county}`);
        }

        const [FeatureLayer] = await loadArcGISJSAPIModules([
          "esri/layers/FeatureLayer",
        ]);

        const fl = new FeatureLayer({
          url: "https://gis.puyalluptribe-nsn.gov/server/rest/services/EntGeoData/Tax_Parcels_with_Taxpayer_Info/FeatureServer/25",
        });

        const formattedIds = parcelIds
          .map((id) => `'${id.replace(/'/g, "''")}'`)
          .join(",");

        const where = `ORIG_PARCEL_ID IN (${formattedIds}) AND COUNTY_NM = '${countyCode}'`;

        const result = await fl.queryFeatures({
          where,
          outFields: ["ORIG_PARCEL_ID"],
          returnGeometry: false,
        });

        const returnedIds = result.features.map(
          (f: any) => f.attributes.ORIG_PARCEL_ID
        );

        const matched = parcelIds.filter((id) => returnedIds.includes(id));
        const notMatched = parcelIds.filter((id) => !returnedIds.includes(id));

        setFoundParcels(matched);
        setNotFoundParcels(notMatched);

        if (!hasValidatedRef.current) {
          hasValidatedRef.current = true;
          onValidationComplete({ found: matched, notFound: notMatched });
        }
      } catch (err: any) {
        console.error("Error querying feature layer:", err);
        setError("Failed to query the parcel layer.");
        setFoundParcels([]);
        setNotFoundParcels(parcelIds);

        if (!hasValidatedRef.current) {
          hasValidatedRef.current = true;
          onValidationComplete({ found: [], notFound: parcelIds });
        }
      } finally {
        setLoading(false);
      }
    };

    if (parcelIds.length > 0 && county) {
      loadAndQuery();
    } else {
      setFoundParcels([]);
      setNotFoundParcels([]);
    }
  }, [parcelIds, county, onValidationComplete]);

  return (
    <div style={{ marginTop: "2rem", fontSize: "clamp(12px, 1.5vw, 14px)" }}>
      {loading && <div>🔍 Validating parcels...</div>}
      {error && <div style={{ color: "red" }}>⚠️ {error}</div>}

      {foundParcels.length > 0 && (
        <div style={{ color: "green", marginBottom: "1rem" }}>
          ✅ <strong>Found Parcels:</strong> {foundParcels.join(", ")}
        </div>
      )}

      {notFoundParcels.length > 0 && (
        <div style={{ color: "orange", marginBottom: "1rem" }}>
          ⚠️ <strong>Not Found Parcels:</strong> {notFoundParcels.join(", ")}
        </div>
      )}

      {foundParcels.length === 0 &&
        notFoundParcels.length === 0 &&
        !loading && <div>No parcel matches found.</div>}
    </div>
  );
};

export default Validation;
