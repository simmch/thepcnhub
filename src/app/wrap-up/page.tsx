import { RecapDeck } from "@/components/recap-deck";
import { recap2026 } from "@/content/recap-2026";

export const metadata = {
  title: "PCN 2026 Wrap-up",
  description: "Party Chat Network's 2026, month by month: the conversations, debates, quotes, and people that defined the year.",
};

export default function WrapUpPage() {
  return <RecapDeck recap={recap2026} />;
}
