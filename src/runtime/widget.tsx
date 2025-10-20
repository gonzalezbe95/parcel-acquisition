import React, { useCallback, useState } from "react";
import type { AllWidgetProps } from "jimu-core";
import type { IMConfig } from "../config";
import ParcelInputComponent from "./parcelInput";
import Validation from "./Validation";
import AcquisitionValidation from "./AcquisitionValidation";
import Append from "./Append";

const Widget = (props: AllWidgetProps<IMConfig>) => {
  const [parcelIds, setParcelIds] = useState<string[]>([]);
  const [county, setCounty] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [validatedParcels, setValidatedParcels] = useState<string[]>([]);
  const [parcelsToAppend, setParcelsToAppend] = useState<string[]>([]);

  const handleParcelSubmit = (ids: string[], cnty: string, date: string) => {
    console.log("Submitted:", ids, cnty, date);
    setParcelIds(ids);
    setCounty(cnty);
    setSelectedDate(date);
    setValidatedParcels([]);
    setParcelsToAppend([]);
  };

  const handleValidationComplete = useCallback(
    (result: { found: string[]; notFound: string[] }) => {
      console.log("Validation complete:", result);
      setValidatedParcels(result.found);
    },
    []
  );

  const handleAcquisitionCheckComplete = useCallback(
    (res: { acquired: string[]; available: string[] }) => {
      console.log("Acquisition check complete:", res);
      setParcelsToAppend(res.available);
    },
    []
  );

  // Simplified - Append now handles both adding parcels AND updating fields
  const handleAppendComplete = (success: boolean, message?: string) => {
    console.log("Append complete:", success, message);

    // Clear parcels to append
    setParcelsToAppend([]);

    if (success) {
      alert(`Success! ${message}`);
      // Reset all states for next submission
      setParcelIds([]);
      setValidatedParcels([]);
      setSelectedDate("");
      setCounty("");
    } else {
      alert(`Failed: ${message}`);
    }
  };

  return (
    <div
      className="jimu-widget"
      style={{
        width: "100%",
        height: "100%",
        overflow: "auto",
        backgroundColor: "#f5f5f5",
        padding: "2%",
        fontSize: "clamp(12px, 1.5vw, 16px)",
      }}
    >
      <div style={{ maxWidth: "100%", margin: "0 auto", height: "100%" }}>
        <h2
          style={{
            textAlign: "center",
            marginBottom: "5%",
            fontSize: "clamp(16px, 2.5vw, 24px)",
          }}
        >
          Parcel Acquisition Tool
        </h2>

        <ParcelInputComponent onSubmit={handleParcelSubmit} />

        {parcelIds.length > 0 && county && selectedDate && (
          <>
            <Validation
              parcelIds={parcelIds}
              county={county}
              onValidationComplete={handleValidationComplete}
            />

            {validatedParcels.length > 0 && (
              <AcquisitionValidation
                parcelsToCheck={validatedParcels}
                onAcquisitionCheckComplete={handleAcquisitionCheckComplete}
              />
            )}

            {parcelsToAppend.length > 0 && (
              <Append
                parcelIdsToAppend={parcelsToAppend}
                requestDate={selectedDate}
                onAppendComplete={handleAppendComplete}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Widget;
