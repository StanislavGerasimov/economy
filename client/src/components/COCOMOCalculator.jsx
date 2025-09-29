import React, { useState } from "react";
import "./COCOMOCalculator.css";

export default function COCOMOCalculator() {
  const [kloc, setKloc] = useState("320");
  const [mode, setMode] = useState("Embedded");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleCalc(e) {
    e && e.preventDefault();
    setError(null);
    const num = Number(kloc);
    if (!num || num <= 0)
      return setError("Вкажіть коректний KLOC (позитивне число)");

    setLoading(true);
    try {
      const resp = await fetch("http://localhost:4000/api/cocomo/basic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kloc: num, mode }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Server error");
      setResult(data.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cocomo-container">
      <h1 className="cocomo-title">COCOMO Basic Calculator</h1>

      <form onSubmit={handleCalc} className="cocomo-form">
        <div className="form-group">
          <label>Розмір проекту (KLOC)</label>
          <input
            value={kloc}
            onChange={(e) => setKloc(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div className="form-group">
          <label>Режим (Mode)</label>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="Organic">Organic</option>
            <option value="Semi-detached">Semi-detached</option>
            <option value="Embedded">Embedded</option>
          </select>
        </div>

        <div className="button-group">
          <button type="submit" disabled={loading}>
            {loading ? "Рахую..." : "Розрахувати"}
          </button>
          <button
            type="button"
            onClick={() => {
              setKloc("320");
              setMode("Embedded");
              setResult(null);
              setError(null);
            }}
          >
            Скинути
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {result && (
          <div className="result-box">
            <h2>Результат</h2>
            <div>
              PM (person-months): <strong>{result.PM}</strong>
            </div>
            <div>
              TM (months): <strong>{result.TM}</strong>
            </div>
            <div>
              Average staff (SS): <strong>{result.SS}</strong>
            </div>
            <div>
              Productivity (KLOC / person-month): <strong>{result.P}</strong>
            </div>
          </div>
        )}
      </form>

      <div className="note">
        <p>
          Пояснення: розрахунок за основними формулами COCOMO Basic: PM = a *
          (KLOC)^b; TM = c * PM^d
        </p>
      </div>
    </div>
  );
}
