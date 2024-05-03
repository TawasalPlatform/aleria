import { Table, TableBody, TableCell, TableRow, TableHead } from "@/components/ui/table";

export const JsonToTable = ({ obj }: { obj: unknown }) => {
  if (typeof obj !== "object" || obj === null || obj === undefined) {
    return;
  }

  const renderValue = (value: unknown) => {
    if (Array.isArray(value)) {
      return (
        <TableCell>
          {value.map((item, index) => (
            <div key={index}>
              {typeof item === "object" ? (
                <JsonToTable obj={item} />
              ) : (
                item.toString()
              )}
            </div>
          ))}
        </TableCell>
      );
    } else if (value !== null && typeof value === "object") {
      return (
        <TableCell>
          <JsonToTable obj={value} />
        </TableCell>
      );
    } else {
      return (
        <TableCell>
          {value?.toString()}
        </TableCell>
      );
    }
  };

  return (
    <Table>
      <TableBody className="flex">
        {Object.entries(obj).map(([key, value], index) =>
          key !== undefined ? (
              <TableRow key={index} className="flex flex-col items-center p-2">
                <TableHead>{key}</TableHead>
                {renderValue(value)}
              </TableRow>
          ) : null,
        )}
      </TableBody>
    </Table>
  );
};
