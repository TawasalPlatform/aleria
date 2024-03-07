export const CustomData = ({ data }: { data: any }) => {
  const renderData = (data: any) => {
    if (Array.isArray(data)) {
      return (
        <ul>
          {data.map((item, index) => (
            <li key={index}>{renderData(item)}</li>
          ))}
        </ul>
      );
    } else if (typeof data === 'object' && data !== null) {
      return (
        <div>
          {Object.entries(data).map(([key, value]) => (
            <div key={key}>
              <strong>{key}:</strong> {renderData(value)}
            </div>
          ))}
        </div>
      );
    } else {
      return <span>{String(data)}</span>;
    }
  };

  return <div>{renderData(data)}</div>;
};
