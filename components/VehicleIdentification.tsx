import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { VehicleDetailsFields } from "@/components/VehicleDetailsFields";
import { VehiclePlateField } from "@/components/VehiclePlateField";
import { AppIcon } from "@/components/ui/AppIcon";

const modes = ["plate", "details"] as const;

export function VehicleIdentification({ yearErrorId, compact = false }: { yearErrorId?: string; compact?: boolean }) {
  const { t } = usePreferences();
  const copy = t.vehicleIdentification;
  const group = useId();
  const [mode, setMode] = useState<typeof modes[number]>();

  const fields = modes.map(option => (
    <fieldset key={option} id={group + "-" + option} aria-label={copy[option]}
      className={compact ? "contact-vehicle-fields field-wide" : "vehicle-mode-fields"}
      hidden={mode !== option} disabled={mode !== option}>
      <div className={option === "details" ? "fields vehicle-details-fields" : "fields"}>
        {option === "details" ? <VehicleDetailsFields yearErrorId={yearErrorId} /> : <VehiclePlateField />}
      </div>
    </fieldset>
  ));

  if (compact) return (
    <>
      <label><span id={group + "-label"}>{t.form.vehicleMode}</span>
        <select name="vehicleMode" value={mode ?? ""} aria-labelledby={group + "-label"} aria-controls={group + "-plate " + group + "-details"}
          onChange={event => setMode(modes.find(option => option === event.currentTarget.value))}>
          <option value="">{t.form.selectVehicleMode}</option>
          {modes.map(option => <option key={option} value={option}>{copy[option]}</option>)}
        </select>
      </label>
      {fields}
    </>
  );

  return (
    <fieldset className="vehicle-identification">
      <legend>{copy.question}</legend>
      <div className="vehicle-modes">
        {modes.map((option) => (
          <label key={option} className="vehicle-mode">
            <input type="radio" name={group} value={option} checked={mode === option}
              aria-controls={group + "-" + option} onChange={() => setMode(option)} />
            <span>{copy[option]}</span>
            <AppIcon icon={ChevronDown} size="small" />
          </label>
        ))}
      </div>
      {fields}
    </fieldset>
  );
}
