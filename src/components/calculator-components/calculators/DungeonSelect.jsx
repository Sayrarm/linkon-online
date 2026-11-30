import { LevelSelect } from "./LevelSelect";

export function DungeonSelect({
  id,
  label,
  value,
  onChange,
  data,
  renderOption,
}) {
  return (
    <LevelSelect id={id} label={label} value={value} onChange={onChange}>
      {data.map((d) => (
        <option key={d.level} value={d.level}>
          {renderOption(d)}
        </option>
      ))}
    </LevelSelect>
  );
}
