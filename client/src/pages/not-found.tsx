import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="app-shell min-h-full">
      <div className="mx-auto flex max-w-md flex-col px-5 pt-10 pb-24">
        <Card className="glass rounded-3xl p-5">
          <div className="font-serif text-2xl" data-testid="text-404-title">
            Page not found
          </div>
          <div className="mt-2 text-sm text-muted-foreground" data-testid="text-404-body">
            Lets take one breath and return.
          </div>
          <Link href="/" data-testid="link-home">
            <Button className="soft-ring mt-5 rounded-2xl" data-testid="button-go-home">
              Go home
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
