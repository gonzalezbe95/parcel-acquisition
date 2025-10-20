import React, { useState, useEffect, useRef, type FC } from "react";
import { loadArcGISJSAPIModules } from "jimu-arcgis";

interface AcquisitionValidationProps {
  parcelsToCheck: string[];
  onAcquisitionCheckComplete: (result: {
    acquired: string[];
    available: string[];
  }) => void;
}

const AcquisitionValidation: FC<AcquisitionValidationProps> = ({
  parcelsToCheck,
  onAcquisitionCheckComplete,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acquiredParcels, setAcquiredParcels] = useState<string[]>([]);
  const [availableParcels, setAvailableParcels] = useState<string[]>([]);

  // 🛑 Prevent infinite callback loop
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (parcelsToCheck.length === 0) {
      setAcquiredParcels([]);
      setAvailableParcels([]);
      onAcquisitionCheckComplete({ acquired: [], available: [] });
      return;
    }

    // Reset once per change in parcelsToCheck
    hasCheckedRef.current = false;

    async function queryAcquisitionLayer() {
      setLoading(true);
      setError(null);

      try {
        const [FeatureLayer] = await loadArcGISJSAPIModules([
          "esri/layers/FeatureLayer",
        ]);

        // ⚠️ Replace this with your own secure feature layer URL
        const layer = new FeatureLayer({
          url: "https://your-organization-server/rest/services/YourServiceName/FeatureServer/0",
        });

        const parcelList = parcelsToCheck
          .map((p) => `'${p.replace(/'/g, "''")}'`)
          .join(",");

        const whereClause = `TaxParcelNumber IN (${parcelList})`;

        const query = layer.createQuery();
        query.where = whereClause;
        query.returnGeometry = false;
        query.outFields = ["TaxParcelNumber"];

        const results = await layer.queryFeatures(query);

        const acquired = results.features.map(
          (feat) => feat.attributes.TaxParcelNumber
        );

        const available = parcelsToCheck.filter((p) => !acquired.includes(p));

        setAcquiredParcels(acquired);
        setAvailableParcels(available);

        if (!hasCheckedRef.current) {
          hasCheckedRef.current = true;
          onAcquisitionCheckComplete({ acquired, available });
        }
      } catch (ex: any) {
        setError(ex.message || "Error querying acquisition layer");
        setAcquiredParcels([]);
        setAvailableParcels(parcelsToCheck);

        if (!hasCheckedRef.current) {
          hasCheckedRef.current = true;
          onAcquisitionCheckComplete({
            acquired: [],
            available: parcelsToCheck,
          });
        }
      } finally {
        setLoading(false);
      }
    }

    queryAcquisitionLayer();
  }, [parcelsToCheck, onAcquisitionCheckComplete]);

  return loading ||
    acquiredParcels.length > 0 ||
    availableParcels.length > 0 ? (
    <div
      style={{
        marginTop: "1rem",
        padding: "1rem",
        backgroundColor: "#fff",
        borderRadius: 4,
        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
        fontSize: "clamp(12px, 1.5vw, 14px)",
      }}
    >
      <h3>Acquisition Validation</h3>

      {loading && <p>🔄 Checking acquisition parcels...</p>}

      {error && <p style={{ color: "red" }}>⚠️ Error: {error}</p>}

      {!loading && !error && (
        <>
          {availableParcels.length > 0 && (
            <p>
              <strong>✅ Parcels Successfully Appended:</strong>{" "}
              {availableParcels.join(", ")}
            </p>
          )}

          {acquiredParcels.length > 0 && (
            <p>
              <strong>⚠️ Parcels Already Exist:</strong>{" "}
              {acquiredParcels.join(", ")}
            </p>
          )}
        </>
      )}
    </div>
  ) : null;
};

export default AcquisitionValidation;
