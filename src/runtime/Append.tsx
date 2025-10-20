import React, { useState, useEffect } from "react";
import { loadArcGISJSAPIModules } from "jimu-arcgis";

interface AppendProps {
  parcelIdsToAppend: string[];
  requestDate: string;
  onAppendComplete: (
    success: boolean,
    message?: string,
    appendedIds?: string[]
  ) => void;
}

const Append: React.FC<AppendProps> = ({
  parcelIdsToAppend,
  requestDate,
  onAppendComplete,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (parcelIdsToAppend.length === 0) {
      onAppendComplete(false, "No parcels to append");
      return;
    }

    const appendParcels = async () => {
      setLoading(true);
      setError(null);

      try {
        const [FeatureLayer, Graphic] = await loadArcGISJSAPIModules([
          "esri/layers/FeatureLayer",
          "esri/Graphic",
        ]);

        // ⚠️ Sensitive URLs replaced with environment variables or placeholders
        // Create a `.env` file (not committed to GitHub) to hold real URLs
        // Example:
        // REACT_APP_PARCEL_LAYER_URL="https://your-server/FeatureServer/0"
        // REACT_APP_ACQUISITION_LAYER_URL="https://your-server/FeatureServer/1"

        const parcelLayerUrl =
          process.env.REACT_APP_PARCEL_LAYER_URL ||
          "https://your-server/FeatureServer/0";

        const acquisitionLayerUrl =
          process.env.REACT_APP_ACQUISITION_LAYER_URL ||
          "https://your-server/FeatureServer/1";

        const parcelLayer = new FeatureLayer({ url: parcelLayerUrl });
        const acquisitionLayer = new FeatureLayer({ url: acquisitionLayerUrl });

        const parcelListStr = parcelIdsToAppend
          .map((id) => `'${id.replace(/'/g, "''")}'`)
          .join(",");

        const query = parcelLayer.createQuery();
        query.where = `ORIG_PARCEL_ID IN (${parcelListStr})`;
        query.outFields = [
          "ORIG_PARCEL_ID",
          "SITUS_ADDRESS",
          "Area_Acres_GIS",
          "LANDUSE_CD",
          "VALUE_LAND",
        ];
        query.returnGeometry = true;

        const result = await parcelLayer.queryFeatures(query);

        if (result.features.length === 0) {
          throw new Error("No matching parcels found to append.");
        }

        console.log(`Found ${result.features.length} parcels to append`);

        const featuresToAppend = result.features.map((feature) => {
          return new Graphic({
            geometry: feature.geometry,
            attributes: {
              TaxParcelNumber: feature.attributes.ORIG_PARCEL_ID,
              Site_Address: feature.attributes.SITUS_ADDRESS,
              Land_Acres: feature.attributes.Area_Acres_GIS,
              Use_Code: feature.attributes.LANDUSE_CD,
              Land_Value: feature.attributes.VALUE_LAND,
            },
          });
        });

        const applyEditsResult = await acquisitionLayer.applyEdits({
          addFeatures: featuresToAppend,
        });

        const results = applyEditsResult.addFeatureResults ?? [];

        const successes = results.filter(
          (r) => r.success || typeof r.objectId === "number"
        );

        const warnings = results.filter(
          (r) =>
            !r.success &&
            r.error &&
            (r.error.code === 1000 ||
              r.error.code === 4 ||
              r.error.message?.toLowerCase().includes("duplicate"))
        );

        const failures = results.filter(
          (r) => !successes.includes(r) && !warnings.includes(r)
        );

        if (failures.length === 0) {
          console.log(
            `${successes.length} parcels appended successfully, now updating fields...`
          );

          const updateSuccess = await updateFieldsAfterAppend(
            acquisitionLayer,
            parcelIdsToAppend,
            requestDate,
            Graphic
          );

          if (updateSuccess) {
            const msg = [
              successes.length > 0 ? `${successes.length} appended` : null,
              warnings.length > 0 ? `${warnings.length} already existed` : null,
            ]
              .filter(Boolean)
              .join(", ");

            onAppendComplete(
              true,
              `✅ ${msg} and fields updated`,
              parcelIdsToAppend
            );
          } else {
            onAppendComplete(
              false,
              "Parcels appended but failed to update Status/Request_Date fields"
            );
          }
        } else {
          console.error("Append error details:", failures);
          onAppendComplete(
            false,
            `❌ Failed to append some parcels (${failures.length})`
          );
        }
      } catch (err: any) {
        console.error("Append fatal error:", err);
        setError(err.message || "Unknown error occurred");
        onAppendComplete(false, err.message);
      } finally {
        setLoading(false);
      }
    };

    appendParcels();
  }, [parcelIdsToAppend, requestDate, onAppendComplete]);

  return (
    <div style={{ marginTop: "1rem", fontSize: "clamp(12px, 1.5vw, 14px)" }}>
      {loading && <p>⏳ Appending parcels to acquisition layer...</p>}
      {error && <p style={{ color: "red" }}>⚠️ Error: {error}</p>}
    </div>
  );
};

export default Append;

/**
 * Updates 'Status' and 'Request_Date' for appended parcels
 * Returns true if successful, false otherwise
 */
async function updateFieldsAfterAppend(
  acquisitionLayer: __esri.FeatureLayer,
  parcelIds: string[],
  requestDateStr: string,
  Graphic: any
): Promise<boolean> {
  try {
    console.log("Updating fields for parcels:", parcelIds);
    console.log("Request date:", requestDateStr);

    const query = acquisitionLayer.createQuery();
    const parcelListStr = parcelIds
      .map((id) => `'${id.replace(/'/g, "''")}'`)
      .join(",");
    query.where = `TaxParcelNumber IN (${parcelListStr})`;
    query.outFields = ["*"];
    query.returnGeometry = false;

    const result = await acquisitionLayer.queryFeatures(query);

    if (result.features.length === 0) {
      console.error("No features found to update");
      return false;
    }

    console.log(`Found ${result.features.length} features to update`);

    const dateTimestamp = new Date(requestDateStr).getTime();

    const updates = result.features.map((feature) => {
      feature.attributes.Status = "Parcel ARF Submitted";
      feature.attributes.Request_Date = dateTimestamp;
      return feature;
    });

    if (updates.length > 0) {
      const updateResult = await acquisitionLayer.applyEdits({
        updateFeatures: updates,
      });

      if (updateResult.updateFeatureResults) {
        const allSuccess = updateResult.updateFeatureResults.every(
          (r) => r.success
        );
        return allSuccess;
      }
    }

    return false;
  } catch (err) {
    console.error("Error in updateFieldsAfterAppend:", err);
    return false;
  }
}
