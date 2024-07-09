export function Instructions({ instructions }: { instructions: string }) {
  return (
    <div className="w-full py-4 text-center">
      <h4 className="text-primary min-w-full px-3 text-lg">
        <span className="text-base">{instructions}</span>
      </h4>
    </div>
  );
}
