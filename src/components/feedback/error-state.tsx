import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ErrorState({
  title = "Unable to load data",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="border-rose-200 bg-rose-50/70">
      <h3 className="text-lg font-semibold text-rose-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-rose-900/80">{description}</p>
      {onRetry ? (
        <Button className="mt-4" variant="danger" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </Card>
  );
}
