import { createFileRoute } from "@tanstack/react-router";
import { GameHouse } from "@/components/GameHouse";

const title = "歡樂遊戲屋｜哥哥和央央的家庭小遊戲";
const description = "10 種親子小遊戲，抽題、計時、唸題目，完成就能集星星。";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return <GameHouse />;
}
