import { React } from "jimu-core";

interface ParcelInputProps {
  onSubmit: (parcelIds: string[], county: string, date: string) => void;
}

const ParcelInputComponent: React.FC<ParcelInputProps> = ({ onSubmit }) => {
  const [inputText, setInputText] = React.useState("");
  const [county, setCounty] = React.useState("");
  const [date, setDate] = React.useState("");

  const handleSubmit = () => {
    const parcelIds = inputText
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (parcelIds.length === 0) {
      alert("Please enter at least one parcel ID");
      return;
    }

    if (!county) {
      alert("Please select a county");
      return;
    }

    if (!date) {
      alert("Please select a date");
      return;
    }

    onSubmit(parcelIds, county, date);
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        padding: "4%",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ marginBottom: "4%" }}>
        <label
          style={{
            display: "block",
            textAlign: "center",
            marginBottom: "2%",
            fontWeight: "bold",
            fontSize: "clamp(14px, 1.8vw, 16px)",
          }}
        >
          Parcel IDs (comma-separated):
        </label>
        <textarea
          rows={2}
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
          }}
          placeholder="0219061085, 0019014000"
          style={{
            width: "100%",
            padding: "2%",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "clamp(12px, 1.5vw, 14px)",
            boxSizing: "border-box",
          }}
        />
      </div>

      <div style={{ marginBottom: "4%" }}>
        <label
          style={{
            display: "block",
            textAlign: "center",
            marginBottom: "2%",
            fontWeight: "bold",
            fontSize: "clamp(14px, 1.8vw, 16px)",
          }}
        >
          County:
        </label>
        <select
          value={county}
          onChange={(e) => {
            setCounty(e.target.value);
          }}
          style={{
            display: "block",
            margin: "0 auto",
            padding: "2%",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "clamp(12px, 1.5vw, 14px)",
            minWidth: "150px",
            maxWidth: "250px",
            cursor: "pointer",
          }}
        >
          <option value="">Select a county</option>
          <option value="King">King</option>
          <option value="Kitsap">Kitsap</option>
          <option value="Pierce">Pierce</option>
          <option value="Lewis">Lewis</option>
        </select>
      </div>

      <div style={{ marginBottom: "4%" }}>
        <label
          style={{
            display: "block",
            textAlign: "center",
            marginBottom: "2%",
            fontWeight: "bold",
            fontSize: "clamp(14px, 1.8vw, 16px)",
          }}
        >
          Date:
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
          }}
          style={{
            display: "block",
            margin: "0 auto",
            padding: "2%",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "clamp(12px, 1.5vw, 14px)",
            minWidth: "150px",
            maxWidth: "250px",
          }}
        />
      </div>

      <div style={{ textAlign: "center" }}>
        <button
          onClick={handleSubmit}
          style={{
            padding: "2% 8%",
            backgroundColor: "#007bff",
            color: "white",
            border: "2px solid black",
            borderRadius: "4px",
            fontSize: "clamp(14px, 1.8vw, 16px)",
            fontWeight: "bold",
            cursor: "pointer",
            minWidth: "100px",
          }}
        >
          Submit
        </button>
      </div>
    </div>
  );
};

export default ParcelInputComponent;
