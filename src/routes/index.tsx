import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/happy-house.html");
  }, []);

  return (
    <div>
      <a href="/happy-house.html">進入歡樂遊戲屋</a>
    </div>
  );
}
