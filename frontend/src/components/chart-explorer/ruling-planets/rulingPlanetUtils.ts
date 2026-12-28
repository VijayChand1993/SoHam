import { DirectRulingPlanetItem } from "../../../api/kpClient";

export function formatRole(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function padTableCell(value: string, width: number) {
  return value.padEnd(width, " ");
}

function formatTextTable(rows: string[][]) {
  const columnWidths = rows[0].map((_, columnIndex) =>
    Math.max(...rows.map((row) => row[columnIndex].length))
  );

  return rows
    .map((row, rowIndex) => {
      const line = row
        .map((cell, columnIndex) => padTableCell(cell, columnWidths[columnIndex]))
        .join(" | ");

      if (rowIndex !== 0) {
        return line;
      }

      const separator = columnWidths
        .map((width) => "-".repeat(width))
        .join("-|-");
      return `${line}\n${separator}`;
    })
    .join("\n");
}

export function formatRulingPlanetText(
  items: DirectRulingPlanetItem[],
  result: string,
  resultTitle = "Result"
) {
  const rows = [
    ["RP", "Planet", "Role", "House", "Rashi"],
    ...items.map((item, index) => [
      item.role.includes("node") ? "Node" : `RP${index + 1}`,
      `${item.short_name}${item.state_flags.retrograde ? " *" : ""}`,
      formatRole(item.role),
      String(item.bhava_house_number ?? "-"),
      item.rashi ?? "-"
    ])
  ];

  return [
    "Ruling Planets",
    formatTextTable(rows),
    result ? `${resultTitle}\n${result}` : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}
